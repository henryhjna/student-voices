// The schedule and searchable record summaries are loaded once. Full records stay in school files.
globalThis.VoiceData=(()=>{
 const manifest=JSON.parse(document.getElementById('voiceFiles').textContent);
 const core={},data=[],details=new Map(),wanted=new Map(),loading=new Map(),ready=new Set();
 function add(packet){
  const [kind,rows]=packet;
  if(kind==='base')Object.assign(core,rows);
  else if(kind==='free'||kind==='floor')(core[kind]??=[]).push(...rows);
  else if(kind==='detail')for(const [k,d] of rows)details.set(k,d);
 }
 const key=r=>r.s+'-'+r.id;
 function start(){
  const {events,rules,schedule,free,floor}=core;
  if(!free||!floor||free.length!==manifest.free||floor.length!==manifest.floor)throw Error('발언 목록 파일 확인 필요');
  rules.floor=floor;
  if(!rules.floorFrames){
   rules.floorFrames={};
   for(const r of floor)if(r._frame){rules.floorFrames[key(r)]=r._frame;delete r._frame}
  }
  return [events,free,rules,schedule]
 }
 function attach(rows){
  for(const r of rows)wanted.set(key(r),r)
 }
 let status,active=0;
 function notice(text,again){
  if(!status){status=document.createElement('div');status.id='recordStatus';status.setAttribute('role','status')}
  (document.querySelector('dialog[open]')||document.body).append(status);
  status.textContent=text;status.hidden=!text;
  if(again){
   const retry=document.createElement('button');retry.textContent='다시 시도';retry.onclick=again;status.append(retry)
  }
 }
 function fetchScript(path){
  if(ready.has(path))return Promise.resolve();
  if(loading.has(path))return loading.get(path);
  const task=new Promise((resolve,reject)=>{
   const s=document.createElement('script');
   const timer=setTimeout(()=>{s.remove();reject(Error(path))},25000);
   s.onload=()=>{clearTimeout(timer);s.remove();resolve()};
   s.onerror=()=>{clearTimeout(timer);s.remove();reject(Error(path))};
   s.src=path;document.head.append(s)
  }).then(()=>{ready.add(path)}).finally(()=>loading.delete(path));
  loading.set(path,task);return task
 }
 function ensure(rows,run,isCurrent=()=>true){
  const missing=new Set(rows.filter(r=>!r._complete).map(r=>r.s));
  if(!missing.size)return false;
  const task=++active;
  const delay=setTimeout(()=>{if(task===active&&isCurrent())notice('발언 원문을 불러오고 있습니다.')},180);
  const paths=[...missing].flatMap(s=>manifest.details[s]);
  Promise.all(paths.map(fetchScript)).then(()=>{
   for(const r of wanted.values()){
    if(!missing.has(r.s)||r._complete)continue;
    const k=key(r),v=details.get(k);
    if(!v){paths.forEach(path=>ready.delete(path));throw Error('누락된 기록 '+k)}
    Object.assign(r,v);r._complete=true;details.delete(k)
   }
  }).then(()=>{
   clearTimeout(delay);if(task===active)notice('');
   if(isCurrent())run()
  },()=>{
   clearTimeout(delay);
   if(task===active)notice('원문을 불러오지 못했습니다. ',()=>{notice('');if(isCurrent())ensure(rows,run,isCurrent)})
  });
  return true
 }
 return {add,start,attach,ensure}
})();
