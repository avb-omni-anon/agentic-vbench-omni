#!/usr/bin/env python3
"""Faster alternative to fetch_videos.py: pull one zip member's compressed bytes over
several parallel HTTP range requests, then inflate locally and check the zip CRC32."""

import hashlib
import io
import struct
import subprocess
import sys
import zipfile
import zlib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from remote_zip import APPSPEC_FILE_ID, HTTPRangeFile, presigned

OUT = Path(__file__).parent / "cache" / "videos"
PARTS = 12


def main():
    url = presigned(APPSPEC_FILE_ID)
    raw = HTTPRangeFile(url)
    z = zipfile.ZipFile(io.BufferedReader(raw, buffer_size=1 << 20))
    for name in sys.argv[1:]:
        info = z.getinfo(f"ApplicationSpecific/Videos/{name}.mp4")
        dst = OUT / f"{name}.mp4"
        if dst.exists() and dst.stat().st_size == info.file_size:
            print("have", name, flush=True)
            continue
        raw.seek(info.header_offset)
        hdr = raw.read(30)
        fn_len, extra_len = struct.unpack("<HH", hdr[26:30])
        start = info.header_offset + 30 + fn_len + extra_len
        size = info.compress_size
        work = OUT / f"{name}.chunks"
        work.mkdir(parents=True, exist_ok=True)
        bounds = [(i, start + size * i // PARTS, start + size * (i + 1) // PARTS - 1) for i in range(PARTS)]

        def get(b):
            i, lo, hi = b
            part = work / f"{i:02d}"
            want = hi - lo + 1
            for _ in range(20):
                have = part.stat().st_size if part.exists() else 0
                if have >= want:
                    return
                subprocess.run(["curl", "-sS", "--retry", "5", "-m", "3600", "-r", f"{lo + have}-{hi}", url],
                               stdout=part.open("ab"), check=False)
            raise RuntimeError(f"part {i} incomplete")

        with ThreadPoolExecutor(PARTS) as ex:
            list(ex.map(get, bounds))
        d = zlib.decompressobj(-15) if info.compress_type == zipfile.ZIP_DEFLATED else None
        h, crc, tmp = hashlib.sha256(), 0, dst.with_suffix(".inflating")
        with tmp.open("wb") as out:
            for i, _, _ in bounds:
                data = (work / f"{i:02d}").read_bytes()
                data = d.decompress(data) if d else data
                out.write(data)
                h.update(data)
                crc = zlib.crc32(data, crc)
            if d:
                tail = d.flush()
                out.write(tail)
                h.update(tail)
                crc = zlib.crc32(tail, crc)
        assert crc == info.CRC and tmp.stat().st_size == info.file_size, (name, crc, info.CRC)
        tmp.rename(dst)
        for p in work.iterdir():
            p.unlink()
        work.rmdir()
        print(name, info.file_size, h.hexdigest(), flush=True)


if __name__ == "__main__":
    main()
