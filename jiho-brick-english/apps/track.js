/* 지호 브릭 영어 — 하루 기록·누적 기록 (모든 앱이 같이 씀) */
(function(){
 const K='jb';
 const load=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return {}}};
 const save=d=>{try{localStorage.setItem(K,JSON.stringify(d))}catch(e){}};
 const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 function day(d,t){d.days=d.days||{};return d.days[t]=d.days[t]||{ok:0,ng:0,apps:{},mission:{}}}
 window.JB={
  today,load,
  log(app,ok,word){const d=load(),x=day(d,today());x[ok?'ok':'ng']++;const a=x.apps[app]=x.apps[app]||{ok:0,ng:0};a[ok?'ok':'ng']++;
   if(word){const w=String(word).toLowerCase();d.miss=d.miss||{};d.hit=d.hit||{};if(ok)d.hit[w]=(d.hit[w]||0)+1;else d.miss[w]=(d.miss[w]||0)+1}
   save(d)},
  flag(name){const d=load(),x=day(d,today());x.mission[name]=true;save(d)}
 };
})();
