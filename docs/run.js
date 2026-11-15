
(function(){
  var box=document.getElementById('traj'); if(!box) return;
  var more=document.getElementById('more'), verdict=document.getElementById('verdict'), only=document.getElementById('onlytext'), count=document.getElementById('count');
  var shown=0, all=[], steps=[], PAGE=40;
  function el(tag,cls,text){var e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e;}
  function render(){
    var end=Math.min(shown+PAGE,steps.length);
    for(var i=shown;i<end;i++){var s=steps[i], row=el('div','step '+s.who+(s.text?' say':''));
      var head=el('div','shead'); head.appendChild(el('span','who',s.who==='user'?'task':s.who)); head.appendChild(el('span','idx','step '+s.i)); row.appendChild(head);
      if(s.text) row.appendChild(el('div','stext',s.text));
      if(!only.checked){
        (s.calls||[]).forEach(function(c){var d=el('div','call'); d.appendChild(el('span','tool',c.tool)); d.appendChild(el('pre',null,c.input)); row.appendChild(d);});
        if(s.obs){var det=el('details','obs'); det.appendChild(el('summary',null,'result')); det.appendChild(el('pre',null,s.obs)); row.appendChild(det);}
      }
      box.appendChild(row);}
    shown=end; more.hidden=shown>=steps.length; if(!more.hidden) more.textContent='Show more steps ('+(steps.length-shown)+' left)';
    count.textContent='Showing '+shown+' of '+steps.length+(only.checked?' steps with a message ('+all.length+' in all)':' steps');
  }
  function reset(){steps=only.checked?all.filter(function(s){return s.text;}):all; shown=0; box.textContent=''; render();}
  function load(src){
  box.textContent=''; verdict.textContent=''; verdict.hidden=true; count.textContent=''; more.hidden=true; all=[]; steps=[]; shown=0;
  fetch(src).then(function(r){return r.json()}).then(function(d){
    all=d.steps||[];
    var keys=Object.keys(d.verifier||{});
    if(keys.length){var kv=el('div','kv'); keys.forEach(function(k){var row=el('div'), v=d.verifier[k]; row.appendChild(el('span',null,k.replace(/([_.])/g,'$1\u200b'))); row.appendChild(el('b',null,typeof v==='number'?String(Math.round(v*10000)/10000):String(v))); kv.appendChild(row);});
      verdict.appendChild(el('p','kvh','Verifier output for this run')); verdict.appendChild(kv); verdict.hidden=false;}
    reset();
  }).catch(function(){box.textContent='The run could not be loaded.';});}
  load(box.dataset.src);
  more.addEventListener('click',render); only.addEventListener('change',reset);
  var picks=[].slice.call(document.querySelectorAll('.runpick button'));
  picks.forEach(function(b){b.addEventListener('click',function(){
    picks.forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false');});
    [['rf-agent','agent'],['rf-score','score'],['rf-min','min'],['rf-steps','steps']].forEach(function(p){var e=document.getElementById(p[0]); if(e) e.textContent=b.dataset[p[1]];});
    load(b.dataset.src);});});
})();
