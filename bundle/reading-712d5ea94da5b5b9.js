const el=id=>document.getElementById(id),esc=s=>{const x=document.createElement('span');x.textContent=s;return x.innerHTML.replaceAll('"','&quot;')};
// The only credentials used here are public browser settings.
const hearts=(()=>{
 const api='https://mnjjenzcsuloadvmliyj.supabase.co/rest/v1/';
 const publishable='sb_publishable_6rlhaI6FfIdAirE6Ol4hSw_0k_9Ydq4';
 const prefix='student-voices:heart:1:';
 const busy=new Set();
 let ranking=new Map(),status='idle',request=null,epoch=0,loadedAt=0;
 const read=k=>{try{return JSON.parse(localStorage.getItem(prefix+k)||'null')}catch{return null}};
 const on=k=>read(k)?.on===true;
 function button(k,label){
  const liked=on(k);
  return '<button class="heartToggle" type="button" data-heart="'+esc(k)+'" aria-label="'+esc(label)+' 좋아요" title="'+(liked?'좋아요 취소':'좋아요')+'" aria-pressed="'+liked+'" aria-busy="'+busy.has(k)+'"><svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.6 3.8 12.5C-1.6 6.6 6.5-.2 12 5.8 17.5-.2 25.6 6.6 20.2 12.5Z"/></svg></button>'
 }
 function repaint(k){
  for(const b of document.querySelectorAll('button[data-heart]')){
   if(k&&b.dataset.heart!==k)continue;
   const id=b.dataset.heart,liked=on(id);
   b.setAttribute('aria-pressed',String(liked));
   b.setAttribute('aria-busy',String(busy.has(id)));
   b.title=liked?'좋아요 취소':'좋아요';
  }
 }
 async function requestApi(path,data){
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),8500);
  try{
   const res=await fetch(api+path,{method:data?'POST':'GET',headers:{apikey:publishable,...(data?{'Content-Type':'application/json'}:{})},body:data?JSON.stringify(data):undefined,referrerPolicy:'no-referrer',credentials:'omit',cache:'no-store',signal:abort.signal});
   if(!res.ok)throw Error('request failed');
   return await res.json()
  }finally{clearTimeout(timer)}
 }
 function message(b,text){
  const host=b.closest('dialog')||document.body;
  let note=host.querySelector('.heartNote');
  if(!note){note=document.createElement('div');note.className='heartNote';note.setAttribute('role','status');host.append(note)}
  clearTimeout(note.timer);note.textContent=text;
  note.timer=setTimeout(()=>note.remove(),3500);
 }
 function change(b){
  const k=b.dataset.heart;
  if(busy.has(k))return;
  const prior=on(k),desired=!prior;
  busy.add(k);repaint(k);
  async function send(){
   const saved=read(k);
   if(on(k)===desired)return;
   const receipt=saved?.receipt||crypto.randomUUID();
   const write=state=>localStorage.setItem(prefix+k,JSON.stringify({receipt,on:state}));
   // Store the same receipt before the request so a lost response can be retried safely.
   write(prior);
   const result=await requestApi('rpc/voices_toggle',{speech_id:k,receipt_id:receipt,selected:desired});
   if(result!==desired)throw Error('unexpected response');
   if(desired)write(true);else localStorage.removeItem(prefix+k);
   epoch++;
   status='changed';
   if(el('recordOrder')?.value==='likes')explanation();
  }
  const run=navigator.locks?navigator.locks.request(prefix+k,send):send();
  run.catch(()=>message(b,'좋아요를 저장하지 못했습니다. 브라우저 저장 설정과 연결을 확인한 뒤 다시 눌러 주세요.'))
     .finally(()=>{busy.delete(k);repaint(k)})
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-heart]');
  if(!b)return;
  e.preventDefault();e.stopPropagation();change(b)
 },true);
 window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith(prefix)){repaint();epoch++}});
 window.addEventListener('pageshow',()=>repaint());
 function description(rally=false){
  if(status==='changed')return '새로고침을 누르면 바뀐 순서를 볼 수 있습니다.';
  if(status==='loading')return '좋아요 순서를 불러오고 있습니다.';
  if(status==='error')return rally?'좋아요 순위를 불러오지 못해 진행순으로 보여드립니다.':'좋아요 순위를 불러오지 못해 ‘발언 먼저’ 순으로 보여드립니다.';
  if(rally)return '장소별로 좋아요가 많은 발언을 먼저, 나머지는 진행순으로 보여드립니다.';
  return '좋아요가 없는 기록은 ‘발언 먼저’ 순으로 이어집니다.';
 }
 function explanation(){
  const target=el('orderExplanation');
  if(target&&el('recordOrder')?.value==='likes')target.textContent=description()
 }
 async function refresh(force=true){
  if(!force&&status==='done'&&Date.now()-loadedAt<60000)return;
  if(request)return request;
  status='loading';explanation();
  const generation=epoch;
  request=requestApi('rpc/voices_order',{}).then(ids=>{
   if(!Array.isArray(ids)||!ids.every(x=>typeof x==='string'))throw Error('invalid result');
   ranking=new Map(ids.map((id,i)=>[id,i]));loadedAt=Date.now();status='done'
  }).catch(()=>{ranking.clear();status='error'}).finally(()=>{
   request=null;
   if(epoch!==generation){refresh();return}
   const order=el('recordOrder');
   if(order?.value==='likes')order.dispatchEvent(new Event('voices-ranked'));
   document.dispatchEvent(new Event('voices-ranked'))
  });
  return request
 }
 function order(rows,key){
  // Input already follows the selected fallback order. Preserve it for every unranked record.
  const liked=[],rest=[];
  for(const row of rows){
   const rank=ranking.get(key(row));
   if(rank===undefined)rest.push(row);
   else liked.push({rank,row})
  }
  liked.sort((a,b)=>a.rank-b.rank);
  return liked.map(x=>x.row).concat(rest)
 }
 return {button,refresh,order,description,requestApi}
})();

const copy=document.getElementById('copy'),text=copy.querySelector('span');
copy.hidden=false;
copy.onclick=async()=>{
 const url=document.querySelector('link[rel=canonical]').href;
 try{await navigator.clipboard.writeText(url);text.textContent='복사 완료';setTimeout(()=>text.textContent='링크 복사',1800)}
 catch{window.prompt('이 주소를 복사하세요.',url)}
};
const like=document.getElementById('like');
if(like)like.innerHTML=hearts.button(like.dataset.key,'발언');
document.querySelectorAll('[data-player]').forEach(a=>a.addEventListener('click',e=>{
 if(e.button||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
 e.preventDefault();
 const f=document.createElement('iframe');
 f.src=a.dataset.player;f.title='학생총회 발언 영상';f.allow='autoplay; encrypted-media; picture-in-picture';f.allowFullscreen=true;
 f.referrerPolicy='strict-origin-when-cross-origin';
 a.replaceWith(f);f.focus({preventScroll:true})
}));
