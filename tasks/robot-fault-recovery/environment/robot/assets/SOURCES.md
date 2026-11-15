# Asset provenance

Vendored from [LIBERO](https://github.com/Lifelong-Robot-Learning/LIBERO) (MIT license, see
`LICENSE-LIBERO` in this directory), commit at the time of vendoring (2026-09-15), path
`libero/libero/assets/`. Only the plain MJCF object/fixture files actually used by
`builders/robot-kitchen-checklist/scene.py` were copied (each is a self-contained
`robosuite.models.objects.MujocoXMLObject`-compatible XML plus its own meshes/textures);
unreferenced source `.obj`/`.mtl` files that ship alongside them were deleted to save space
(the compiled `.msh`/`.stl` files are what MuJoCo actually loads).

| local path | LIBERO source path |
|---|---|
| `articulated_objects/white_cabinet.xml` (+ `white_cabinet/`) | `assets/articulated_objects/white_cabinet.xml` |
| `articulated_objects/flat_stove.xml` (+ `flat_stove/`) | `assets/articulated_objects/flat_stove.xml` |
| `turbosquid_objects/porcelain_mug/` | `assets/turbosquid_objects/porcelain_mug/` |
| `stable_hope_objects/tomato_sauce/` | `assets/stable_hope_objects/tomato_sauce/` |
| `stable_scanned_objects/white_bowl/` | `assets/stable_scanned_objects/white_bowl/` |
| `stable_scanned_objects/red_bowl/` | `assets/stable_scanned_objects/red_bowl/` |
| `stable_scanned_objects/plate/` | `assets/stable_scanned_objects/plate/` |
| `stable_scanned_objects/basket/` | `assets/stable_scanned_objects/basket/` |

Not vendored from LIBERO: the hinged-door cabinet (`builders/robot-kitchen-checklist/scene.py:
_cabinet_xml`) and the block (`robosuite.models.objects.BoxObject`) are both generated from
MuJoCo primitives at build time, no external mesh. LIBERO's own "cabinet" assets are all
slide-drawer chests (same family as `white_cabinet`); RU-1 needed a hinged door distinct from
the drawer chest, so this one is hand-built.

`porcelain_mug`, `tomato_sauce` and `basket` are all rescaled at load time in `scene.py`
(`MujocoXMLObject(..., scale=...)`) -- at the raw asset's native scale the mug and basket
exceed the Panda gripper's 8cm stroke and cannot be picked up by a top-down encompassing grasp.
