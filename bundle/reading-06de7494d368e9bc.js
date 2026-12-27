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

// Temporary public broadcast supplement. The dated archive remains usable offline.
;(()=>{
 const root=document.querySelector('main[data-reading]'),home=!!document.getElementById('calendar');
 if(!home&&!root?.querySelector('nav[data-broadcast]'))return;
 const from=Date.parse('2026-12-28T11:30:00+09:00'),until=Date.parse('2026-12-30T05:00:00+09:00');
 if(location.protocol!=='https:'||Date.now()>=until)return;
 const endpoint='https://raw.githubusercontent.com/henryhjna/student-voices/live-202612/live.json';
 const phases=['개회','정회','속개','폐회','개회 무산','소집 취소','성원 대기','1호 가결','1호 부결'];
 const label={scheduled:'중계 예정',live:'생중계',waiting:'중계 대기',replay:'다시보기'};
 const key=c=>[c.name,c.campus,c.date].join('|');
 const create=(name,text,cls)=>{const e=document.createElement(name);if(text)e.textContent=text;if(cls)e.className=cls;return e};
 const external=(href,text)=>{const a=create('a',text+' ↗');a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a};
 function fresh(date,min){const elapsed=Date.now()-Date.parse(date);return elapsed>=-120000&&elapsed<min*60000}
 function facts(rows){
  const out=new Map();
  for(const r of rows){
   if(!r||typeof r.name!=='string'||typeof r.campus!=='string'||!/^2026-12-2[89] \d\d:\d\d$/.test(r.date))continue;
   const n=r.notice;
   const video=typeof r.video==='string'&&/^[\w-]{11}$/.test(r.video)&&Object.hasOwn(label,r.state)&&fresh(r.checked,r.state==='replay'?125:16)&&typeof r.channel==='string'&&Number.isFinite(Date.parse(r.start));
   const news=n&&phases.includes(n.phase)&&fresh(n.at,180)&&typeof n.source==='string'&&/^https:\/\/[a-z0-9.-]+\/[^\s<>\\]+$/i.test(n.source);
   if(!video&&!news)continue;
   const v=video?{id:r.video,desc:r.channel,embed:r.embed===true,text:r.state==='scheduled'?r.start.slice(11,16)+' 중계 예정':label[r.state],state:r.state}:null;
   out.set(key(r),{v,n:news?n:null,checked:r.checked})
  }
  return out
 }
 function links(box,f){
  if(f.n)box.append(external(f.n.source,f.n.at.slice(11,16)+' '+f.n.phase));
  if(f.v)box.append(external('https://www.youtube.com/watch?v='+f.v.id,f.v.text+' · '+f.v.desc))
 }
 let cache=[],signature='',panel,latest=new Map(),pending=false;
 function detail(c,box){
  box.querySelector('.rapidNote')?.remove();
  const f=latest.get(key(c));if(!f)return;
  const note=create('div','','rapidNote');links(note,f);
  box.querySelector('.siteInfo')?.after(note);
  if(f.v?.embed&&!c.e&&!box.querySelector('.rapidVideo')){
   const player=create('div','','rapidVideo');
   player.innerHTML=frame(f.v.id,null,locationName(c)+' 학생총회',false);
   note.after(player)
  }
 }
 if(home)document.addEventListener('assembly-open',()=>detail(currentSite,el('detail')));
 function reflect(){
  const live=[];
  for(const b of document.querySelectorAll('#calendarRows [data-site]')){
   const i=+b.dataset.site,c=sites[i],f=latest.get(key(c)),v=f?.v;
   const node=b.querySelector('.air,.listedPhase');
   const active=v?v.state==='live':liveNow(c.e);
   if(active)live.push(i);
   c.rapidLive=v?active:undefined;
   if(!node)continue;
   if(node.dataset.prior!==undefined){
    node.textContent=node.dataset.prior;
    node.className=node.dataset.priorClass;
    b.classList.toggle('broadcasting',node.dataset.priorLive==='true');
    delete node.dataset.prior
   }
   if(!f)continue;
   node.dataset.prior=node.textContent;node.dataset.priorClass=node.className;
   node.dataset.priorLive=String(b.classList.contains('broadcasting'));
   node.className='air pulseLabel';node.textContent=active?'생중계':(f.n?.phase||v?.text);
   b.classList.toggle('broadcasting',active)
  }
  for(const [parent,sel,attr] of [['.calendarTools [role=group]','[data-day="live"]','data-day'],['.foldedDates','[data-jump-day="live"]','data-jump-day']]){
   const host=document.querySelector(parent);if(!host)continue;
   let b=host.querySelector(sel);
   if(!b&&live.length){
    b=create('button');b.type='button';b.setAttribute(attr,'live');
    if(attr==='data-day'){host.firstElementChild.after(b);b.onclick=()=>pickDay(selectedDay==='live'?'all':'live')}
    else{b.className='nowLive';host.prepend(b)}
   }
   if(b){b.hidden=!live.length&&selectedDay!=='live';b.textContent='생중계 '+live.length}
  }
  const bar=document.querySelector('.liveDirectory');
  if(bar){
   bar.hidden=!live.length;
   const holder=bar.querySelector('div');holder.replaceChildren();
   for(const i of live.slice(0,5)){const b=create('button',locationName(sites[i]));b.type='button';b.dataset.watchSite=i;holder.append(b)}
   if(live.length>5){const b=create('button','외 '+(live.length-5)+'곳');b.type='button';b.dataset.moreLive='';holder.append(b)}
  }
  if(selectedDay==='live'){
   const expanded=el('moreDates').getAttribute('aria-expanded')==='true';
   refreshListing();if(expanded)limitCalendar(true)
  }
 }
 function paint(){
  latest=facts(cache);
  if(root){
   const f=latest.get(root.querySelector('nav[data-broadcast]').dataset.broadcast);
   root.querySelector('.rapidNote')?.remove();
   if(f){const note=create('div','','rapidNote');links(note,f);root.querySelector('nav')?.after(note)}
   return
  }
  const list=sites.flatMap((c,i)=>latest.has(key(c))?[{c,i,...latest.get(key(c))}]:[]);
  if(!list.length&&!panel)return;
  const sig=JSON.stringify(list.map(x=>[x.i,x.v,x.n,x.checked]));if(signature===sig)return;
  signature=sig;reflect();
  if(!panel){
   panel=create('details','','rapidBoard');
   el('calendar').querySelector('.scheduleHead').after(panel)
  }
  const keep=panel.open;
  panel.replaceChildren();panel.hidden=!list.length;
  if(!list.length){if(siteDialog.open)el('detail').querySelector('.rapidNote')?.remove();return}
  const recent=list.map(x=>x.n?.at||x.checked).sort().at(-1);
  const head=create('summary','현장 소식 '+list.length+'건'+' · '+recent.slice(11,16)+' 확인');
  panel.append(head);
  list.sort((x,y)=>Number(y.v?.state==='live')-Number(x.v?.state==='live')||(y.n?.at||'').localeCompare(x.n?.at||'')||x.c.date.localeCompare(y.c.date)||x.c.name.localeCompare(y.c.name,'ko'));
  const group=create('div','','rapidEntries');
  for(const {i,c,v,n} of list){
   const line=create('div'),b=create('button',locationName(c));b.type='button';b.className='tag';b.insertAdjacentHTML('afterbegin',schoolMark(c.name,'byline'));b.onclick=()=>showSite(i);
   line.append(b);
   if(n)line.append(external(n.source,n.at.slice(11,16)+' '+n.phase));
   if(v){const a=external('https://www.youtube.com/watch?v='+v.id,v.text);a.title=v.desc;line.append(a)}
   group.append(line)
  }
  panel.append(group);panel.open=keep;
  if(siteDialog.open&&currentSite)detail(currentSite,el('detail'))
 }
 let last=0;
 async function load(){
  const t=Date.now();
  if(document.hidden||pending||t<from||t-last<45000)return;
  if(t>=until){cache=[];paint();clearInterval(timer);return}
  last=t;pending=true;
  try{
   const res=await fetch(endpoint+'?m='+Math.floor(t/60000),{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8500)});
   if(res.ok){const v=await res.json();if(v.version===1&&Array.isArray(v.items)&&v.items.length<180)cache=v.items}
  }catch{}finally{pending=false;paint()}
 }
 const timer=setInterval(load,60000);
 document.addEventListener('visibilitychange',load);
 setTimeout(load,0)
})();
