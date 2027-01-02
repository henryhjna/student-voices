const [events,all,rules,schedule]=VoiceData.start();
const el=id=>document.getElementById(id),esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const byId=Object.fromEntries(events.map(e=>[e.key,e])),label=e=>e.name+' · '+e.campus,labels=[...new Set(events.map(label))];
const group=k=>label(byId[k.s]), sets=labels.map(l=>all.filter(r=>group(r)===l)),freeReady=sets.map((a,i)=>a.length?i:-1).filter(i=>i>=0);
// All-record search and the free-speech analysis have different denominators.
const floorRows=rules.floor.map(r=>{
 const e=byId[r.s],film=[e,...(e.additional||[])].find(v=>v.video===r.video);
 return {...r,film,marks:{},hits:{},other:{},fixes:[],speaker:'',note:r.title||r._preview||r.lines.map(p=>p[1]).join(' ').slice(0,110)}
});
const recordSets=labels.map((l,i)=>{
 const e=events[i];
 const rank=r=>{
  if(!r.kind)return r.start;
  if(r.video===e.video)return r.start;
  const offsets=Object.values(e.clips||{}).filter(v=>v.video===r.video).map(v=>v.offset);
  return (offsets.length?Math.max(...offsets):100000)+r.start
 };
 return [...sets[i],...floorRows.filter(r=>r.s===e.key)].sort((a,b)=>rank(a)-rank(b))
});
const archiveRows=recordSets.flat(),recordReady=recordSets.map((a,i)=>a.length?i:-1).filter(i=>i>=0);
// Reports have no verified cue or caption. Keep them out of transcript rows, CSV, and likes.
const pressNotes=[{"s":"sejong-seoul-20261228","publisher":"뉴시스","url":"https://www.newsis.com/view/NISX20261228_0003926142","items":[{"stage":"자유발언","person":"임서준","dept":"영화예술학과","note":"학생들이 어려서 선동에 휩쓸렸다는 시각을 비판하고 기성세대가 학생들의 문제 제기에 응답해 달라고 했다."},{"stage":"자유발언","person":"","dept":"자율전공학부","note":"청년들이 중시하는 공정성의 기준을 대통령의 선거법 사건에도 적용해야 한다고 말했다."}]},{"s":"gnue-20261228","publisher":"뉴스1","url":"https://www.news1.kr/local/gwangju-jeonnam/6400729","items":[{"stage":"자유발언","person":"마동은","dept":"국어교육과","note":"탄핵소추에 반대하면서도 광주교대 전체의 이름으로 규탄하는 데는 동의하지 않았다. 개별 서명과 총회 결의의 차이를 짚었다."}]},{"s":"knu-daegu-20261228","publisher":"연합뉴스","url":"https://www.yna.co.kr/view/AKR20261228159351053","items":[{"stage":"자유발언","person":"","dept":"","note":"이번 탄핵안에서 국회가 국민의 자유를 지킬 책임을 다하지 않았다고 보고 규탄에 나서자고 말했다."}]},{"s":"pknu-daeyeon-20261228","publisher":"부산일보","url":"https://www.busan.com/view/election/view.php?code=2026122818202982027","items":[{"stage":"대표발언","person":"김성언","dept":"총학생회장","note":"개회를 기다리며 총학생회 구호를 소개하고 학생들이 모여 함께 결정하는 자리에 참여해 달라고 했다."}]},{"s":"inje-gimhae-20261228","publisher":"뉴스1","url":"https://www.news1.kr/local/busan-gyeongnam/6400936","items":[{"stage":"자유발언","person":"김동규","dept":"의학과","note":"대법원장도 위법 행위에는 책임을 져야 하지만 재판을 이례적으로 빨리 진행했다는 사실만으로 위법하다고 볼 수는 없다고 말했다."}]},{"s":"inje-gimhae-20261228","publisher":"뉴스1","url":"https://www.news1.kr/local/busan-gyeongnam/6400878","items":[{"stage":"의사진행","person":"오지윤","dept":"총학생회장","note":"개회에 필요한 인원이 모일 수 있도록 주변 학생들에게 연락해 달라고 요청했다."}]}];
function pressResults(query='',stage='',school=null){
 const terms=query.split(/\s+/).map(foldedText).filter(Boolean);
 const blocks=[],seen=new Set();
 let total=0;
 for(const g of pressNotes){
  const e=byId[g.s];
  if(school?school.key!==g.s:chosen.length!==ready.length&&!chosen.includes(labels.indexOf(label(e))))continue;
  const heading=[e.name,e.campus,e.date].filter(Boolean).join(' · ');
  const items=g.items.filter(r=>{
   if(stage&&stage!==r.stage)return false;
   const hay=foldedText([heading,r.stage,r.person,r.dept,r.note,g.publisher].join(' '));
   return terms.every(t=>hay.includes(t))
  });
  if(!items.length)continue;
  total+=items.length;seen.add(e.key);
  const title=school?'':'<b>'+esc(heading)+'</b>';
  const video=e.defaultVideo||e.video;
  const links='<a href="'+esc(g.url)+'" target="_blank" rel="noopener">'+esc(g.publisher)+' 기사 ↗</a>'+
   (school?'':'<a href="https://www.youtube.com/watch?v='+esc(video)+'" target="_blank" rel="noopener">총회 영상 ↗</a>');
  const rel=r=>r.person==='이우솔'&&e.key==='jbnu-jeonju-20261228'?'<a class="pressRelated" href="#sogang-20261222-F32">서강대 학생의 인사 듣기 →</a>':'';
  blocks.push('<div class="pressGroup"><div class="pressHeading">'+title+links+'</div>'+items.map(r=>
   '<div class="pressItem"><div><strong>'+esc([r.dept,r.person].filter(Boolean).join(' · ')||'이름 미공개')+'</strong> <small>'+esc(r.stage)+'</small></div><p>'+esc(r.note)+rel(r)+'</p></div>'
  ).join('')+'</div>');
 }
 let recordings='';
 if(!school&&!stage&&terms.length&&chosen.length===ready.length){
  const other=events.filter(e=>!seen.has(e.key)&&!recordSets[labels.indexOf(label(e))]?.length&&
   ['live','replay'].includes(e.stream)&&terms.every(t=>foldedText([e.name,e.campus,e.date].join(' ')).includes(t)));
  if(other.length)recordings='<div class="pressGroup"><b>아직 발언 원문이 없는 총회</b>'+other.map(e=>
    '<div class="pressHeading"><b>'+esc([e.name,e.campus,e.date].filter(Boolean).join(' · '))+'</b><a href="https://www.youtube.com/watch?v='+esc(e.defaultVideo||e.video)+'" target="_blank" rel="noopener">'+esc(e.stream==='live'?'생중계':'총회 영상')+' ↗</a></div>').join('')+'</div>';
 }
 if(!total)return recordings;
 return '<details class="pressDigest"'+(terms.length?' open':'')+'><summary>보도로 확인한 발언 요약 '+total+'건'+(school?'':' · 총회 '+seen.size+'곳')+'</summary>'+
 '<p>현장 기사를 바탕으로 정리했습니다. 발언 시각과 원문을 확인하기 전까지 영상 기록 수와 단어·주제 분석에서 제외합니다.</p>'+blocks.join('')+'</details>'+recordings;
}

VoiceData.attach(archiveRows);
const floorTitle=r=>(r.agenda?r.agenda+'호 안건 · ':'')+r.tag;
const rowInfo=r=>[r.tag||'자유발언',r.agenda||'',!r.kind?'자유발언':r.kind==='phase'?'화자 구분 중':r.kind==='link'?'영상':'중계 구간',r.captionName||''];
function stageMatches(r,k){
 if(!k)return true;
 if(k==='다른 발언')return !!r.kind;
 if(k==='영상만')return r.kind==='link';
 return k===(r.tag||'자유발언')
}
function recordCount(rows){
 const speech=rows.filter(x=>!x.kind).length;
 if(!rows.length)return '검색 결과 0건';
 if(speech===rows.length)return '자유발언 '+speech+'건';
 return '기록 '+rows.length.toLocaleString('ko-KR')+'건'
}
function recordFilters(source){
 const tags=['자유발언','찬반토론','의사진행','규칙발언','질의','답변','질의응답','발제','마무리발언','안건심의','표결','대표발언','일반발언','진행안내','현장인터뷰','현장보도'];
 const present=new Set(source.map(r=>r.tag||'자유발언'));
 const opts=['',...[...new Set([...tags,...present])].filter(k=>present.has(k))];
 if(source.some(r=>r.kind==='link'))opts.push('영상만');
 const buttons=['','자유발언','찬반토론','의사진행'].filter(x=>opts.includes(x));
 return '<div class="floorFilters"><div id="stageTabs" role="group" aria-label="발언 종류">'+buttons.map(x=>'<button type="button" data-stage="'+x+'">'+(x||'전체')+'</button>').join('')+'</div><select id="stagePick" aria-label="모든 발언 종류">'+opts.map(k=>'<option value="'+esc(k)+'">'+esc(k||'종류 선택')+(k?' '+source.filter(r=>stageMatches(r,k)).length:'')+'</option>').join('')+'</select></div>'+
 '<div class="floorHelp">한 기록에 여러 사람의 발언이 담길 수 있습니다. 단어와 주제는 화자를 구분한 자유발언만 분석했습니다.</div>'+sourceGaps(source)
}
function relatedSplit(r){
 if(r.partOf){
  const pieces=floorRows.filter(x=>x.s===r.s&&x.partOf===r.partOf).sort((x,y)=>x.start-y.start);
  const i=pieces.findIndex(x=>x.id===r.id);
  const nearby=(x,dir)=>x?'<a href="#'+esc(rowKey(x))+'">'+dir+' 기록 · '+esc([x.tag,x.person].filter(Boolean).join(' '))+'</a>':'';
  if(i>=0)return '<p class="splitLink adjacentRecords">'+nearby(pieces[i-1],'이전')+nearby(pieces[i+1],'다음')+'</p>'
 }

 if(r.s==='khu-20261222'&&['F12','MurVGhA2AOnM5358'].includes(r.id)){
  const pre=!!r.kind;
  return '<p class="splitLink">같은 발언의 '+(pre?'이어서 나오는 부분':'자기소개와 도입부')+'입니다. <a href="#khu-20261222-'+(pre?'F12':'MurVGhA2AOnM5358')+'">'+(pre?'이어서 보기':'처음부터 보기')+'</a></p>'
 }
 if(r.s!=='sogang-20261222'||!['F37','F42'].includes(r.id))return '';
 const next=r.id==='F37';
 return '<p class="splitLink">연단에서 화자가 바뀌어 두 발언을 나눴습니다. <a href="#sogang-20261222-'+(next?'F42':'F37')+'">'+(next?'다음 발언 보기':'앞 발언 보기')+'</a></p>'
}
function floorArticle(r,query,bucket){
 const e=byId[r.s],videoOnly=r.kind==='link';
 const q=foldedText(bucket?.query||query||'');
 const text=r.lines.map(([t,x])=>'<p data-block="'+t+'">'+transcriptLink(e,r,t)+'<span>'+(q&&foldedText(x).includes(q)?'<mark>'+esc(x)+'</mark>':esc(x))+'</span></p>').join('');
 const caption=videoOnly?'아직 이 구간의 자막은 없습니다. 영상에서 해당 시각을 확인할 수 있습니다.':(r.kind==='phase'?(r.person?'표시된 발언자의 말과 진행자의 안내나 답변이 함께 나올 수 있습니다. ':'한 구간에 여러 사람의 발언이 포함될 수 있습니다. '):'')+(r.person?(r.basis==='현장 보도 대조'?'발언 내용과 현장 기사를 대조했습니다. 이름은 기사 표기를 따랐습니다. ':r.basis==='호명·자기소개'?'이름은 호명과 자기소개로 확인했습니다. ':r.basis==='앞선 자유발언'?'이름과 소속은 본인이 언급한 앞선 자유발언과 대조했습니다. ':r.basis==='다른 구간의 화면'?'이름은 같은 중계에서 본인이 밝힌 직책과 이름 자막을 대조했습니다. ':'이름은 중계 화면에서 확인했습니다. '):'')+(r.captionName?(r.nameSource==='auto'?'이름은 자기소개 구간의 자동 자막 표기입니다. 정확한 철자는 확인 중입니다. ':'이름은 자기소개를 듣고 옮겼으며 정확한 철자는 확인하지 못했습니다. '):'')+(r.corrections?.length?'이름이나 용어가 잘못 인식된 부분을 일부 바로잡았습니다. ':'')+'자동 자막에 이름이나 단어가 잘못 옮겨졌을 수 있습니다.';
 const ref=r.basis==='현장 보도 대조'&&r.personSource&&r.personSource.startsWith('https://')?'<a class="pressRelated" href="'+esc(r.personSource)+'" target="_blank" rel="noopener">발언자 확인에 참고한 기사 ↗</a>':'';
 const related=r.s==='jbnu-jeonju-20261228'&&r.person==='이우솔'?'<a href="#sogang-20261222-F32" class="pressRelated">서강대 학생의 인사 듣기 →</a>':'';
 return recordDetail(r,bucket,caption,text,'',ref+related)
}

function sourceGaps(source){
 const group=new Set(source.map(r=>r.s));
 if(group.size!==1)return '';
 const e=byId[source[0].s];
 const parts=[e,...(e.additional||[])].filter(v=>rules.coverage[v.video]);
 const content=parts.map(v=>{
  const {gaps,stop,last}=rules.coverage[v.video];
  if(!gaps.length&&stop)return '';
  const spans=stop?gaps:[...gaps,[last,null]];
  return '<div><b>'+esc(v.source)+'</b>'+spans.map(([t,u])=>'<a href="https://www.youtube.com/watch?v='+v.video+'&amp;t='+t+'s" target="_blank" rel="noopener noreferrer">'+stamp(t)+' – '+(u?stamp(u):'종료 시각 미확인')+' ↗</a>').join('')+'</div>'
 }).join('');
 if(!content)return '';
 return '<details class="coverageNote"><summary>자막 사이가 1분 이상 비는 구간</summary><p>영상 처음과 끝도 확인합니다. 자막이 뜨는 시각을 기준으로 나눠 대기나 정회 시간도 포함됩니다. 시간을 누르면 유튜브에서 해당 대목이 열립니다.</p><div class="gapScroll">'+content+'</div></details>'
}

// Preserve the source order within each campus. Interleave only after filtering.
const firstTags=new Set(['자유발언','안건자유발언','찬반토론']);
const floorSupport=new Set(['진행안내','의사진행','표결','현장보도','현장인터뷰','안건심의']);
function arrangeRecords(rows,order,query){
 if(order==='meeting')return rows;
 const focus=foldedText(query), schools=new Map(),out=[];
 for(const r of rows){
  const code=byId[r.s].name;
  if(!schools.has(code))schools.set(code,[[],[],[],[],[]]);
  const exact=focus&&[r.person,r.captionName,r.dept].some(x=>x&&foldedText(x)===focus);
  const level=exact?0:r.kind==='link'?4:firstTags.has(r.tag||'자유발언')?1:floorSupport.has(r.tag)?3:2;
  schools.get(code)[level].push(r)
 }
 for(let level=0;level<5;level++){
  const groups=Array.from(schools.values(),g=>g[level]);
  const size=Math.max(0,...groups.map(g=>g.length));
  for(let i=0;i<size;i++)for(const g of groups)if(g[i])out.push(g[i])
 }
 return order==='likes'?hearts.order(out,rowKey):out
}
function orderControls(){
 return '<div class="recordSorting"><label for="recordOrder">정렬</label><select id="recordOrder"><option value="likes" selected>좋아요 많은 순</option><option value="speech">발언 먼저</option><option value="meeting">'+(chosen.length>1?'학교별 진행순':'총회 진행순')+'</option></select><button type="button" class="heartRefresh" hidden>새로고침</button><span id="orderExplanation" role="status"></span></div>'
}
function explainOrder(order,query){
 const many=chosen.length>1;
 if(order==='likes')return hearts.description();
 if(order==='meeting')return many?'학교별로 발언과 진행 안내를 중계 순서대로 보여줍니다.':'진행 안내와 표결을 포함해 중계 순서대로 보여줍니다.';
 if(query)return '이름이나 소속이 검색어와 정확히 일치하는 발언부터 보여줍니다.';
 return many?'자유발언과 찬반토론부터 대학별로 한 건씩 번갈아 보여줍니다.':'자유발언과 찬반토론을 먼저 보여줍니다. 진행 안내와 표결은 뒤에 모았습니다.'
}

let ready=recordReady;
const {pools,groups}=rules, words=pools.flat(),topics=rules.axes.flatMap(a=>Object.keys(a));
let axis=0;
const tagged=(r,w)=>Object.hasOwn(r.marks,w);
const alias=new Map(Object.entries({...groups,헌법재판소:['헌재'],계엄:['비상계엄']}).flatMap(([key,forms])=>forms.map(f=>[f,key])));
const combined={...groups,헌법재판소:['헌법재판소','헌재'],계엄:['계엄','비상계엄']};
let mergeVerbs=true;
const verbGroups=rules.verbGroups;
const verbRep=new Map(Object.entries(verbGroups).flatMap(([rep,ws])=>ws.map(w=>[w,rep])));
const groupOnly=new Set(rules.senseGroups.filter(w=>!pools[3].includes(w)));
const bySense=new WeakMap();
for(const r of all){
 const split=new Map();bySense.set(r,split);
 for(const [w,other] of Object.entries(r.other)){
  const times=r.hits[w],excluded=new Set(Object.values(other).flat());
  split.set(w,times.filter((t,i)=>!excluded.has(i)));
  for(const [name,ids] of Object.entries(other)){
   groupOnly.add(name);split.set(name,ids.map(i=>times[i]))
  }
 }
}
for(const w of groupOnly){pools[3].push(w);words.push(w)}
const inGroup=(r,w)=>bySense.get(r).get(w)??r.hits[w]??[];
const visibleForm=w=>mergeVerbs?(!verbRep.has(w)||verbRep.get(w)===w):!groupOnly.has(w);
const mergedTimes=new WeakMap();
function hit(r,w){
 if(!mergeVerbs)return r.hits[w]||[];
 if(!Object.hasOwn(verbGroups,w))return inGroup(r,w);
 if(!mergedTimes.has(r))mergedTimes.set(r,new Map());
 const index=mergedTimes.get(r);
 if(!index.has(w))index.set(w,verbGroups[w].flatMap(x=>inGroup(r,x)).sort((a,b)=>a-b));
 return index.get(w)
}
const family=w=>Object.hasOwn(combined,w)?combined[w]:mergeVerbs&&Object.hasOwn(verbGroups,w)?verbGroups[w]:null;
const formsOf=w=>family(w)?.join(' · ')||'';
const senseNotes={
 '현장에 오다':'총회·집회에 오거나 발언하러 앞으로 나오는 맥락이다. 참석을 권하거나 못 왔다고 한 말과 과거 집회도 포함한다. 실제 참석 인원을 뜻하지 않는다.',
 '질문하다':'‘묻다’는 질문하는 경우만 합쳤다. 책임을 묻는 경우는 따로 셌다.',
 '듣다':'‘들어주다’ 중 말을 듣는 경우만 합쳤다. 손이나 피켓을 드는 경우는 제외했다.',
 '행사가 열리다':'총회·집회나 토론의 장이 열리는 경우만 합쳤다. 문이 열리는 경우는 따로 셌다.',
 '책임을 묻다':'‘묻다’ 중 책임을 추궁하는 경우만 셌다.'
};
const senseNote=w=>senseNotes[w]||(w.endsWith(' (그 외)')?'해당 묶음과 뜻이 다르거나 문맥이 불분명한 경우다.':'');
const countsFor=(w,rows)=>verbGroups[w].map(x=>x+' '+rows.reduce((n,r)=>n+inGroup(r,x).length,0)+'회').join(' · ');
const familyLine=(w,rows)=>(mergeVerbs&&senseNote(w)?'<p class="hint">'+esc(senseNote(w))+'</p>':'')+(mergeVerbs&&Object.hasOwn(verbGroups,w)?'<p class="hint">'+esc(countsFor(w,rows))+'</p>':formsOf(w)?'<p class="hint">'+esc(formsOf(w))+' 합산</p>':'');
function verbInfo(){
 const rows=base();
 const entries=Object.keys(verbGroups).map(w=>[w,verbGroups[w].reduce((n,x)=>n+rows.reduce((m,r)=>m+inGroup(r,x).length,0),0)]).filter(([,n])=>n).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'ko'));
 return '<details class="wordInfo"><summary>묶은 표현과 각각의 횟수 보기</summary><p>‘현장에 오다’, ‘질문하다’, ‘듣다’, ‘행사가 열리다’는 일부 단어의 쓰임을 자막에서 확인해 나눴다. 뜻이 다르거나 불분명하면 ‘그 외’로 표시했다. 같은 발언에 여러 표현이 나오면 횟수는 더하고 발언 수는 한 건으로 센다. 비슷한 말을 묶는 데는 해석이 들어간다. 예를 들어 ‘자리를 지키다’와 ‘헌법을 수호하다’는 대상이 달라도 한 묶음에 들어간다.</p><dl>'+entries.map(([w,n])=>'<dt>'+esc(w)+' '+n+'회</dt><dd>'+esc(countsFor(w,rows))+(senseNote(w)?'<br>'+esc(senseNote(w)):'')+'</dd>').join('')+'</dl><p>단독 순위에서 뺀 말　'+esc(rules.verbExcluded)+'</p></details>'
}
const labelWord=w=>esc(w)+(formsOf(w)?'<small class="familySize">'+family(w).length+'개 표현</small>'+'<small class="groupParts">'+esc(w==='현장에 오다'?'오다 · 나오다 등':family(w).filter(x=>x!==w).join(' · '))+' 포함</small>':'');
const groupInfo=()=>kind===3?verbInfo():kind!==0?'':'<details class="wordInfo"><summary>함께 센 단어와 표기 보정</summary><dl>'+Object.entries(groups).map(([key,ws])=>'<dt>'+key+'</dt><dd>'+ws.join(' · ')+'</dd>').join('')+'</dl><p>같은 대상을 가리키거나 관련된 말을 묶었다. ‘조희대 대법원장’과 ‘탄핵 소추안’은 각각 한 번으로 센다. 한 발언에 ‘얘기’와 ‘이야기’가 한 번씩 나오면 발언 1건, 횟수 2회다.</p><p>삼권 분립과 삼권분립은 한 단어로 셌다. 헌재는 헌법재판소, 비상계엄은 계엄에 포함했다. <a href="#ledger">표기별 보정 내역과 영상</a></p></details>';
el('correction').textContent='동사·형용사 집계 정정 · '+rules.predicateUpdate+' (한국 시간)　일부 활용형과 접미사가 붙은 말이 누락돼 다시 집계했다. 명사와 구절 순위에는 영향이 없다.';
el('correction').insertAdjacentElement('afterend',Object.assign(document.createElement('p'),{className:'correction',textContent:'부산대·연세대 추가 · 2026. 12. 22. 08:02 (한국 시간)　집계 정정 · 2026. 12. 22. 01:11　처음에는 일부 단어만 골라 셌고, 이후에도 띄어쓰기와 자동 전사 오류로 삼권분립 등이 빠졌다. 주요 용어를 영상과 대조해 다시 세고 기본 순서를 총횟수 순으로 바꿨다. 한 발언에서 여러 주제를 다루면 각각 세도록 바꿨다.'}));
el('exclusions').textContent=rules.excluded;
el('verbExclusions').textContent=rules.verbExcluded;
el('footerGroups').innerHTML=Object.values(groups).map(ws=>'<li>'+ws.join(' · ')+'</li>').join('');
let limit=30;

const stamp=t=>[Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(x=>('0'+x).slice(-2)).join(':');
const link=(s,t,title)=>'<a class="jump" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v='+s.video+(t?'&amp;t='+t+'s':'')+'">'+esc(title||stamp(t))+'</a>';
const tag=s=>'<span class="tag" style="--tag:'+s.color+'">'+schoolMark(s.name,'byline')+esc(label(s))+'</span>';
const pct=x=>(100*x).toFixed(1)+'%',opt=(items,v)=>items.map(x=>'<option '+(x===v?'selected':'')+'>'+esc(x)+'</option>').join('');
let chosen=ready.slice(),tab=2,kind=0,order=1,exportRows=[],custom=[];
const view=el('view'), scope=el('scope');
function base(){return all.filter(x=>chosen.includes(labels.indexOf(group(x))))}
function stat(rows,w){
 const marked=rows.filter(r=>topics.includes(w)?tagged(r,w):hit(r,w).length);
 const N=rows.length,n=marked.length,c=topics.includes(w)?n:marked.reduce((t,r)=>t+hit(r,w).length,0);
 return {n,c,N,p:N?n/N:0};
}
function makeList(rows,mode){
 const pool=mode===2?Object.keys(rules.axes[axis]):pools[mode];
 return (mode===3?pool.filter(visibleForm):pool).map(w=>({w,...stat(rows,w)})).filter(x=>mode===2||x.n).sort((a,b)=>(order===1?b.c-a.c||b.n-a.n:b.n-a.n||b.c-a.c)||a.w.localeCompare(b.w,'ko'))
}
function visible(data){
 const top=data.slice(0,limit);
 if(tab===0)for(const d of data.slice(limit))if(d.w===focusWord)top.push(d);
 return top
}
function moreRows(data){
 if(data.length<=limit)return '';
 return '<button class="more" id="moreWords">30개씩 더 보기　('+limit+' / '+data.length+')</button>'
}
function kindBar(){
 const labels=['명사','구절·표현','주제·방식','동사·형용사'];
 const ids=tab===1?[2,0,1,3]:[0,1,3];
 return '<div id="kind" role="group" aria-label="분석 항목">'+ids.map(i=>'<button type="button" data-kind="'+i+'" aria-pressed="'+(kind===i)+'">'+labels[i]+'</button>').join('')+'</div>'
}
function tools(){
 const sort=['발언 수가 많은 순','총횟수가 많은 순'];
 return '<div class="tools">'+(kind===3?'<label class="verbSwitch"><input type="checkbox" id="mergeVerbs" '+(mergeVerbs?'checked':'')+'>비슷한 말 묶기</label>':'')+(kind!==2?'<select aria-label="정렬" id="order">'+opt(sort,sort[order])+'</select>':'')+'<button id="save">CSV 저장</button></div>'
}
function control(){
 view.insertAdjacentHTML('afterbegin',kindBar());
 if(el('mergeVerbs'))el('mergeVerbs').onchange=e=>{
  const top=e.target.getBoundingClientRect().top;mergeVerbs=e.target.checked;
  focusWord='';limit=30;render();keepControl(el('mergeVerbs'),top)
 };
 if(el('moreWords'))el('moreWords').onclick=()=>{limit+=30;render()};
 if(kind===0)el('add').innerHTML='<form class="custom"><input aria-label="추가 단어" maxlength="30" placeholder="단어 또는 구절 찾기" required><button>찾기</button><span id="hint" role="status"></span></form>';
 if(kind===0)view.querySelector('form').onsubmit=e=>{
   e.preventDefault();const typed=e.target.querySelector('input').value.trim();
   const compact=typed.replaceAll(' ','');const w=(mergeVerbs&&verbRep.get(typed))||alias.get(typed)||alias.get(compact)||(['삼권분립','사권분립','권력분립','헌법재판소','헌정질서','헌정사'].includes(compact)?compact:typed);
   if(!w||topics.includes(w)||!/^[가-힣a-zA-Z0-9]/.test(w)||Object.hasOwn(Object.prototype,w)){el('hint').textContent='한글, 영문, 숫자로 시작하는 단어나 구절을 입력하세요.';return}
   if(!words.includes(w)){
    const form=e.target;
    if(VoiceData.ensure(all,()=>form.requestSubmit(),()=>form.isConnected))return;
    for(const r of all){
     const text=r.lines.map(x=>x[1]).join(' ');let off=0;const offsets=r.lines.map(([t,x])=>{const z=off;off+=x.length+1;return z});
     let i=0,j=0;r.hits[w]=[];
     while((i=text.indexOf(w,i))!==-1){while(j+1<offsets.length&&offsets[j+1]<=i)j++;r.hits[w].push(r.lines[j][0]);i+=w.length}
    }
    words.push(w);custom.push(w)
   }
   const n=stat(base(),w).n;
   el('hint').textContent='‘'+w+'’ '+n+'건'+(custom.includes(w)?' · 원문 그대로 검색':'');
   if(n)drill(w)
 };
 for(const b of view.querySelectorAll('[data-kind]'))b.onclick=()=>{
  const next=Number(b.dataset.kind);if(next===kind)return;
  const top=b.getBoundingClientRect().top;
  if(tab===1)compareKind=next;else wordKind=next;
  focusWord='';limit=30;render();
  keepControl(view.querySelector('[data-kind="'+next+'"]'),top)
 };
 if(el('order'))el('order').onchange=e=>{order=e.target.selectedIndex;focusWord='';limit=30;render()};
 el('save').onclick=save
}

function save(){downloadCSV(exportRows,tab)}
function downloadCSV(rows,section,school=chosen.length===1?labels[chosen[0]]:''){
 const data=rows.map(r=>r.map(x=>'"'+String(x).replace(/^(?=\s*[=+@-])/,"'").replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',data],{type:'text/csv;charset=utf-8'}));
 a.download=['단어와맥락','학교별비교','발언요약','주제별집계','발언원문','학생총회'][section]+'_'+(school||'선택학교').replace(' · ','_')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function button(w,txt,l=''){return '<button data-pick="'+esc(w)+'" data-label="'+esc(l)+'">'+txt+'</button>'}
function isKorea(rows){return rows.length===88&&rows.every(r=>r.s==='ku-seoul-20261217')}
const field=()=>['명사','구절·표현','주제','동사·형용사'][kind];
const tableHead=head=>'<thead><tr>'+head.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead>';
const cauKey='cau-seoul-20261221';
function recording(s,r,t){
 if(r.kind)return [r.film,t,''];
 if(s.clips?.[r.id]){const v=s.clips[r.id];return [v,t-v.offset,v.source+' ']}
 if(s.overrides?.[t]!=null)return [s.additional.find(v=>v.video===s.overrideVideo),s.overrides[t],'보완 중계 '];
 const a=s.supplement;
 return a?.id===r.id&&a.lines.some(x=>x[0]===t)?[a,t,a.source+' ']:[s,t,'']
}
function archivedCue(s,r,t){
 const a=s.archivedRanges?.[r.id];
 if(!a)return false;
 const [v,u]=recording(s,r,t);
 return a.video===v.video && u>=a.replayEnd && u>=a.originalStart && u<=a.originalEnd
}
function frame(video,t,title,play=false,credit=true){
 const sec=Math.max(0,Math.floor(t||0));
 const src='https://www.youtube-nocookie.com/embed/'+video+'?playsinline=1&rel=0'+(t==null?'':'&start='+sec)+(play?'&autoplay=1':'');
 const origin=events.flatMap(s=>[s,...(s.additional||[])]).find(v=>v.video===video)?.source;
 return '<iframe class="ytFrame" title="'+esc(title)+'" src="'+esc(src)+'" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>'+(credit&&origin?'<small class="streamCredit">출처　'+esc(origin)+'</small>':'')
}
const watchLink=(v,t,text,role='time')=>'<a class="jump '+role+'" data-watch="'+esc(v.video)+'" data-sec="'+Math.floor(t)+'" href="https://www.youtube.com/watch?v='+esc(v.video)+'&amp;t='+Math.floor(t)+'s" target="_blank" rel="noopener">'+esc(text)+'</a>';
const transcriptLink=(s,r,t)=>{
 const [v,u,n]=recording(s,r,t);
 if(archivedCue(s,r,t))return '<time class="originalTime">'+stamp(u)+'</time>';
 return watchLink(v,u,n+stamp(u))
};
function detailHeading(r){
 return group(r)+' · '+(r.kind?floorTitle(r):'자유발언 · '+ordinal(r))
}
function recordDetail(r,bucket,caption,transcript,before='',after=''){
 const s=byId[r.s],cue=bucket.at??r.start,[v,t]=recording(s,r,cue);
 const who=attribution(r),note=r.kind?r.title:r.note;
 const title=detailHeading(r),src=v.source||s.source;
 const link='https://www.youtube.com/watch?v='+v.video+'&t='+Math.floor(t)+'s';
 const callout=cue!==r.start&&r.lines.some(([sec])=>sec===cue)?'<button type="button" class="toCue" data-cue="'+cue+'">해당 자막으로 이동 ↓</button>':'';
 const archived=archivedCue(s,r,cue);
 const preserved='<aside class="sourceGap"><b>생중계 당시 '+stamp(t)+'</b><p>다시보기는 '+stamp(s.archivedRanges?.[r.id]?.replayEnd||0)+'에 끝나 이 구간을 재생할 수 없습니다.'+(r.lines.length?' 아래 시각은 생중계 기준입니다.':'')+'</p></aside>';
 const kind=r.kind==='link'?'영상 안내':r.correction?'교정한 원문':'발언 원문';
 return '<article class="singleRecord"><div class="recordDetail">'+
   '<div class="meta"><small>'+esc(s.date)+'</small>'+schoolMark(s.name,'mobile')+shareSpeech(r)+'</div>'+
   (who?'<b class="person">'+esc(who)+'</b>':'')+
   (note?'<p class="detailNote">'+esc(note)+'</p>':'')+
   (archived?preserved:'<div class="speechPlayer" data-title="'+esc(title)+'">'+frame(v.video,t,title+' '+stamp(t),false,false)+
   '<div class="playerFoot"><span class="filmCredit">'+esc(src)+' · <time>'+stamp(t)+'</time></span>'+
   '<a href="'+esc(link)+'" target="_blank" rel="noopener">YouTube에서 보기 ↗</a></div></div>')+
   companionSource(s,r)+relatedSplit(r)+before+callout+
   (archived&&!r.lines.length?'':'<details class="original" open><summary>'+kind+'</summary><div class="caption">'+
   '<small class="captionNote">'+esc(caption)+'</small>'+transcript+'</div></details>')+after+'</div></article>'
}
function seekDetail(a,panel){
 const video=a.dataset.watch,t=Number(a.dataset.sec);
 const owner=panel.closest('.singleRecord');
 for(const old of owner.querySelectorAll('a.listening')){old.classList.remove('listening');old.removeAttribute('aria-current')}
 a.classList.add('listening');a.setAttribute('aria-current','true');
 const frameEl=panel.querySelector('iframe');
 const src=new URL(frameEl.src);
 const changed=!src.pathname.endsWith('/'+video);
 src.pathname='/embed/'+video;
 src.searchParams.set('start',t);src.searchParams.set('autoplay','1');
 frameEl.src=src.href;frameEl.title=panel.dataset.title+' '+stamp(t);
 const credit=panel.querySelector('.filmCredit');
 if(changed){
  const v=events.flatMap(s=>[s,...(s.additional||[]),...Object.values(s.clips||{}),s.supplement]).find(v=>v?.video===video);
  credit.replaceChildren((v?.source||'YouTube')+' · ',document.createElement('time'))
 }
 credit.querySelector('time').textContent=stamp(t);
 panel.querySelector('.playerFoot a').href=a.href;
 const dialog=panel.closest('dialog'),rect=panel.getBoundingClientRect(),top=dialog.querySelector('.readerHead').getBoundingClientRect().bottom;
 if(rect.top<top||rect.bottom>dialog.getBoundingClientRect().bottom)dialog.scrollBy({top:rect.top-top-8,behavior:'instant'})
}
function playerStop(){
 const a=document.querySelector('.listening');
 if(a){a.classList.remove('listening');a.removeAttribute('aria-current')}
 document.querySelectorAll('.speechPlayer').forEach(p=>p.remove())
}
function listen(a,play=true){
 const host=a.closest('article,.piece,.ledgerRow')||a.parentElement;
 const player=host.querySelector('.recordDetail>.speechPlayer');
 if(player){seekDetail(a,player);return}
 const point=a.closest('.caption p,.piece,.fix,.proof>div')||a.parentElement;
 const before=a.getBoundingClientRect().top;
 const scroll=a.closest('dialog')||window;
 playerStop();
 const vid=a.dataset.watch,t=+a.dataset.sec;
 const title=(host.querySelector('.tag')?.textContent||'')+' '+(host.querySelector('.meta small')?.textContent||'자유발언')+' '+stamp(t);
 const panel=document.createElement('div');panel.className='speechPlayer';
 panel.innerHTML=frame(vid,t,title,play)+'<div class="playerFoot"><a href="'+esc(a.href)+'" target="_blank" rel="noopener">YouTube에서 보기 ↗</a><button type="button" class="plain" data-stop>영상 닫기 ×</button></div>';
 if(point.matches('.piece,.fix,.proof>div'))point.append(panel);else point.after(panel);
 a.classList.add('listening');a.setAttribute('aria-current','true');
 panel.querySelector('[data-stop]').onclick=()=>{playerStop();a.focus({preventScroll:true})};
 if(!play)return;
 const diff=a.getBoundingClientRect().top-before;
 if(Math.abs(diff)>1)scroll.scrollBy({top:diff,behavior:'instant'});
 const rect=panel.getBoundingClientRect(),end=scroll===window?innerHeight:scroll.getBoundingClientRect().bottom;
 if(rect.bottom>end-6)scroll.scrollBy({top:Math.min(rect.bottom-end+10,Math.max(0,rect.top-(scroll===window?54:scroll.getBoundingClientRect().top+105))),behavior:'instant'})
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[data-watch]');
 if(!a||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button!==0)return;
 e.preventDefault();
 if(a.closest('#detail')){playMeeting(a.dataset.watch,+a.dataset.sec,true);return}
 listen(a)
});
document.addEventListener('toggle',e=>{
 if(!e.target.matches?.('details')||e.target.open)return;
 if(e.target.querySelector('.speechPlayer'))playerStop()
},true);

const clipURL=(s,r,t)=>{if(archivedCue(s,r,t))return '';const [v,u]=recording(s,r,t);return 'https://www.youtube.com/watch?v='+v.video+'&t='+u+'s'};
const clipTime=(s,r,t)=>{const [,u,n]=recording(s,r,t);return n+stamp(u)};
const kuKey='ku-seoul-20261217';
const eventRows=s=>all.filter(r=>r.s===s.key);
const sites=schedule.map(c=>({...c,e:c.videoKey?byId[c.videoKey]:null}));
for(const e of events)if(!sites.some(c=>c.e===e))sites.push({...e,date:e.date.slice(0,10).replaceAll('.','-'),e});
sites.sort((a,b)=>(a.date||'z').localeCompare(b.date||'z'));
const ordered=sites.filter(c=>c.e&&eventRows(c.e).length);
const locationName=c=>c.name==='단국대'?'단국대 죽전':c.name==='전남대'?'전남대 '+c.campus:c.name+(sites.some(x=>x.name===c.name&&x.campus!==c.campus)?' '+c.campus:'');
function stage(c){
 return ({'개최 확정 보도':'일시 미확인','연서명':'소집 추진','연합 총회 추진':'소집 추진','내부 검토':'검토 중','개최 논의':'검토 중','의견 수렴':'검토 중','소집 계획 미확인':'계획 미확인','개최 무산':'개최 무산'})[c.status]||c.status
}
const youthEvent={"title": "청소년 교복행진", "date": "2026-12-27", "time": "13:00", "label": "여의도 국회의사당역", "status": "행진 종료", "html": "\u003cp class=\"jointWhen\">2026년 12월 27일 (일) 13:00 · 서울 여의도 국회의사당역 2번 출구 앞\u003c/p>\u003cp>중·고교생들이 서울 여의도에서 조희대 대법원장 탄핵소추에 반대하는 집회를 열고 삼권분립과 사법부 독립에 관한 의견을 밝혔습니다.\u003c/p>\u003csection class=\"result\">\u003ch3>행진 종료\u003c/h3>\u003cp>\u003cb>12:30경\u003c/b>　국회의사당역 2번 출구 앞에 참가자들이 모이기 시작했습니다.\u003c/p>\u003cp>\u003cb>13:20경\u003c/b>　운영위원회가 공식 개회를 선언하고 중·고교생들의 자유발언이 이어졌습니다.\u003c/p>\u003cp>\u003cb>14:35경\u003c/b>　국회의사당역 2번 출구 앞에서 출발해 국민의힘 당사 쪽으로 행진을 시작했습니다.\u003c/p>\u003cp>\u003cb>15:30경\u003c/b>　국민의힘 당사를 거쳐 더불어민주당 당사 앞에 도착했습니다.\u003c/p>\u003cp>\u003cb>15:50경\u003c/b>　참가자들이 해산했습니다. 운영위원회에 따르면 현장 혼잡과 마이크 문제로 행진 뒤 예정된 자유발언과 연사 발언은 진행되지 않았습니다.\u003c/p>\u003c/section>\u003csection class=\"result\">\u003ch3>현장 영상\u003c/h3>\u003cp>\u003ca href=\"https://www.youtube.com/watch?v=pksrGRd3RI0\" target=\"_blank\" rel=\"noopener\">뉴스1TV · 집회와 행진 영상 ↗\u003c/a>\u003c/p>\u003cp>\u003ca href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI\" target=\"_blank\" rel=\"noopener\">KBS · 교복행진 현장 편집본 영상 ↗\u003c/a>\u003c/p>\u003cdetails>\u003csummary>뉴스1TV · 집회와 행진 · 발언과 행진 장면 바로 보기\u003c/summary>\u003cdiv class=\"refs jointRefs\">\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=0s\">00:00:00 중계 첫 장면 · 무대 진행에 대한 양해 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=43s\">00:00:43 현장 응답 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=53s\">00:00:53 개회 전 인사 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=68s\">00:01:08 국민의례 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=101s\">00:01:41 국기에 대한 맹세 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=124s\">00:02:04 애국가 제창 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=212s\">00:03:32 묵념 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=332s\">00:05:32 대열 공간 확보와 착석 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=452s\">00:07:32 뒷줄 착석 대기 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=519s\">00:08:39 개회사 소개 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=545s\">00:09:05 공동운영위원 개회사 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=753s\">00:12:33 행사 취지와 발언 기준 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=889s\">00:14:49 현장 질서와 안전 수칙 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=1020s\">00:17:00 공동성명문 낭독 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=1405s\">00:23:25 기각을 요구하는 구호에 대한 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=1486s\">00:24:46 진행 지연에 대한 사과 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=1497s\">00:24:57 사회자의 부름에 대한 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=1500s\">00:25:00 시간이 길어졌다는 진행자의 말 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=1503s\">00:25:03 구호 제창 제안 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=1523s\">00:25:23 구호를 따라 외치는 참가자들 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=1527s\">00:25:27 구호 안내와 제창 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=1596s\">00:26:36 현장 음향 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=1761s\">00:29:21 입학식 퍼포먼스 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=1809s\">00:30:09 입학식 퍼포먼스 시작 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=2040s\">00:34:00 현장 발언 1 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=2357s\">00:39:17 현장 발언 2 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=2704s\">00:45:04 두 번째 현장 발언 뒤 구호 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=2726s\">00:45:26 기각 요구 구호 선창 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=2729s\">00:45:29 참가자들의 구호 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=2732s\">00:45:32 구호를 마치고 전한 감사 인사 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=2737s\">00:45:37 다음 발언자 소개 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=2744s\">00:45:44 다음 현장 발언자 소개 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=2747s\">00:45:47 자유발언 신청 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=2756s\">00:45:56 무대에서 마이크를 찾는 말 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=2761s\">00:46:01 자유발언 신청을 잠시 미룬다는 정정 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=2767s\">00:46:07 괜찮다고 답하는 참가자들 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=2772s\">00:46:12 현장 발언 3 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3136s\">00:52:16 학생 대열 안전 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3157s\">00:52:37 자유발언 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3174s\">00:52:54 뛰지 말아 달라는 안전 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3182s\">00:53:02 참가자 착석 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3236s\">00:53:56 자유발언 신청자 한 줄 정렬 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3250s\">00:54:10 행진 전 발언 기회와 3분 제한 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3277s\">00:54:37 자유발언은 개인 의견이라는 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3285s\">00:54:45 첫 번째 자유발언자 소개와 박수 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3304s\">00:55:04 뒤쪽으로 이동해 달라는 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3308s\">00:55:08 자리에서 일어나 달라는 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3319s\">00:55:19 자유발언 1 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3606s\">01:00:06 첫 발언 뒤 현장 응원 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3609s\">01:00:09 첫 번째 발언자에게 박수 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3616s\">01:00:16 두 번째 발언자 소개 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3624s\">01:00:24 자유발언 2 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3728s\">01:02:08 두 번째 발언자에게 박수 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3734s\">01:02:14 자유발언 종료 시각과 1인당 3분 제한 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3751s\">01:02:31 다음 발언 신청 때 질서를 지켜 달라는 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3763s\">01:02:43 질서 유지 요청에 대한 참가자 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3765s\">01:02:45 세 번째 발언자 소개 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3781s\">01:03:01 자유발언 3 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3878s\">01:04:38 세 번째 발언자에게 박수 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3881s\">01:04:41 현장 응원 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3885s\">01:04:45 네 번째 발언자 등단 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=3897s\">01:04:57 자유발언 4 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=4153s\">01:09:13 국회와 행정부에 관한 마지막 질문 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=4170s\">01:09:30 네 번째 발언에 대한 현장 반응 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=4174s\">01:09:34 감사 인사와 환호 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=4186s\">01:09:46 발언 청취와 행진 지연 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=4231s\">01:10:31 자유발언 5 · 도입 질문 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=4246s\">01:10:46 자유발언 5 · 자기소개 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=4714s\">01:18:34 자유발언 6 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=5208s\">01:26:48 행진 준비 인사 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=5212s\">01:26:52 행진 출발 준비 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=5217s\">01:26:57 학생 행진 대열 양옆으로 이동해 달라는 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=5230s\">01:27:10 이동 요청에 대한 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=5232s\">01:27:12 행진 안전 수칙 설명 예고 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=5237s\">01:27:17 행진 중 안전거리와 이동 수칙 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=5243s\">01:27:23 뛰거나 앞사람을 밀지 말고 간격을 유지해 달라는 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=5256s\">01:27:36 몸이 불편할 때 운영 스태프에게 알리는 방법 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=5265s\">01:27:45 행진 대열의 이동 방향 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=5271s\">01:27:51 대열 안내에 대한 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=5272s\">01:27:52 경찰과 스태프의 안내를 따라 달라는 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=5281s\">01:28:01 출발해도 되는지 묻는 말 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=5289s\">01:28:09 출발 신호까지 대기 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=5304s\">01:28:24 출발을 기다리며 외친 응원 구호 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=5335s\">01:28:55 출발 시각 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=5634s\">01:33:54 선두 차량 이동 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=5640s\">01:34:00 행진 대열 정리 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=5651s\">01:34:11 질서를 지켜 천천히 걸어 달라는 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=5655s\">01:34:15 앞쪽으로 이동해 달라는 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=6092s\">01:41:32 행진 중 선창을 따라 외치는 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=6095s\">01:41:35 목 상태를 묻고 피켓을 높이 들어 달라는 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=6103s\">01:41:43 피켓을 높이 들어 달라는 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=6122s\">01:42:02 기각 촉구 구호 선창 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=6125s\">01:42:05 기각 구호에 대한 참가자 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=6148s\">01:42:28 행진 중 속도를 조절해 달라는 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=6269s\">01:44:29 중계를 보는 부모님에게 인사하자는 제안 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=6278s\">01:44:38 부모님에게 사랑을 전하는 선창 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=6282s\">01:44:42 부모님을 향한 인사에 참가자들이 화답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=6286s\">01:44:46 어머니에게 전하는 인사 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=6292s\">01:44:52 행진 속도를 늦춰 달라는 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=6436s\">01:47:16 행진 일시 정지 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=6464s\">01:47:44 행진 재개 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=6516s\">01:48:36 천천히 따라와 달라는 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=6524s\">01:48:44 방학이 시작됐는지 묻는 말 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=6530s\">01:48:50 함께 구호를 외치자는 제안 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=6565s\">01:49:25 행진 속도가 빨라졌다는 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=6638s\">01:50:38 참가자 간격과 안전한 이동 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=6653s\">01:50:53 대열이 정돈될 때까지 대기 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=6669s\">01:51:09 신호에 맞춰 이동해 달라는 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=6844s\">01:54:04 행진 속도를 늦춰 달라는 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7019s\">01:56:59 천천히 걸으라는 외침 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7025s\">01:57:05 이동 일시 중지 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7032s\">01:57:12 아침부터 행진을 준비한 소감 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7042s\">01:57:22 행진 재개 전 응원 구호 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7043s\">01:57:23 구호에 대한 응답과 이동 신호 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7094s\">01:58:14 빨라진 걸음을 늦추자는 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7341s\">02:02:21 천천히 움직이라는 외침 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7371s\">02:02:51 대열 속도 조절과 휴식 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7391s\">02:03:11 현장에 함께한 사람들에게 감사 인사 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7416s\">02:03:36 감사 인사에 대한 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7517s\">02:05:17 행진 속도를 늦추자는 외침 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7527s\">02:05:27 안전하게 행진하자는 당부 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7535s\">02:05:35 행진 재출발 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7606s\">02:06:46 안전하게 이동하라는 당부 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7613s\">02:06:53 행진 속도를 늦춰 달라는 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7616s\">02:06:56 천천히 이동해 달라는 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7679s\">02:07:59 구호를 외치기 전 함께 박자 맞추기 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7762s\">02:09:22 “지켜내자” 구호 반복 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7772s\">02:09:32 행진 대열에서 주고받는 “파이팅” ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7839s\">02:10:39 대열에서 천천히 가자는 말이 이어짐 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7853s\">02:10:53 뛰지 말고 걸어 달라는 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7874s\">02:11:14 다시 출발하기 전 셋부터 거꾸로 세기 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7887s\">02:11:27 참가자들의 “지켜내자” 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7908s\">02:11:48 국민의힘 당사 앞에 거의 도착했다는 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7916s\">02:11:56 취재진에게 옆으로 이동 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7923s\">02:12:03 취재진에게 다시 옆으로 비켜 달라는 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7948s\">02:12:28 대열에서 반복한 “지켜내자” 구호 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=7975s\">02:12:55 대열을 지키며 천천히 이동하라는 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8117s\">02:15:17 이동 속도를 묻는 진행자와 참가자들의 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8130s\">02:15:30 왼쪽으로 돌 때 안전에 유의하라는 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8153s\">02:15:53 “천천히” 선창과 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8268s\">02:17:48 시민 합류 순서 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8302s\">02:18:22 참가자들에게 감사 인사 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8309s\">02:18:29 국민의힘 당사를 지났다는 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8362s\">02:19:22 대열이 빨라져 천천히 이동해 달라는 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8368s\">02:19:28 “천천히” 참가자 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8371s\">02:19:31 피켓과 태극기를 높이 들어 달라는 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8389s\">02:19:49 걸음 속도를 늦추라는 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8393s\">02:19:53 출발 구령 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8470s\">02:21:10 태극기를 다시 들어 달라는 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8480s\">02:21:20 민주당사 방향 이동 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8487s\">02:21:27 삼권분립 수호 구호 선창 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8492s\">02:21:32 “지켜내자” 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8494s\">02:21:34 탄핵 기각을 요구하는 구호 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8498s\">02:21:38 “기각하라” 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8542s\">02:22:22 안전을 위한 정지 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8549s\">02:22:29 멈춘 대열에 피켓과 태극기를 들도록 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8555s\">02:22:35 다시 걷기 위한 출발 구령 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8595s\">02:23:15 안전한 마무리를 위해 속도 조절 당부 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8759s\">02:25:59 통행로 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8896s\">02:28:16 준비 여부를 묻는 진행자 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8900s\">02:28:20 참가자 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=8938s\">02:28:58 펜스 주변 안전 주의 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9032s\">02:30:32 마이크 교체와 구호 재개 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9045s\">02:30:45 현장 응답과 환호 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9058s\">02:30:58 구호가 들리는지 확인 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9066s\">02:31:06 구호를 더 크게 외쳐 달라는 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9104s\">02:31:44 애국가 제창 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9116s\">02:31:56 애국가 제창 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9165s\">02:32:45 제창 뒤 현장 구호 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9197s\">02:33:17 구호에 대한 참가자 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9203s\">02:33:23 탄핵 기각 구호 선창 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9204s\">02:33:24 참가자의 구호 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9207s\">02:33:27 진행자의 부름과 참가자 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9210s\">02:33:30 참가자 상태를 묻는 말과 현장 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9224s\">02:33:44 구호 재개 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9228s\">02:33:48 참가자의 구호 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9234s\">02:33:54 구호 선창 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9235s\">02:33:55 참가자의 구호 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9238s\">02:33:58 발언 장소에 대한 질문 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9248s\">02:34:08 행진 뒤 발언 취소 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9252s\">02:34:12 집회 신고 종료 시각과 발언 취소 사유 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9259s\">02:34:19 안전한 귀가와 양해 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9270s\">02:34:30 마지막 구호와 귀가 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9283s\">02:34:43 마지막 구호 안내 뒤 현장 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9287s\">02:34:47 현장 대기 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9321s\">02:35:21 참가자 구호 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9325s\">02:35:25 대한민국 구호와 참가자 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9344s\">02:35:44 삼권분립을 지키자는 발언 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9360s\">02:36:00 행진에 함께한 참가자들에게 감사 인사 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9368s\">02:36:08 삼권분립 구호 선창 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9372s\">02:36:12 구호를 이어 외치는 참가자들 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9376s\">02:36:16 탄핵 기각 구호 선창 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9380s\">02:36:20 기각을 외치는 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9383s\">02:36:23 삼권분립 구호 반복 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9386s\">02:36:26 참가자 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9389s\">02:36:29 탄핵 기각 구호 반복 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9393s\">02:36:33 참가자 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9395s\">02:36:35 민주당사 앞 도착과 구호 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9411s\">02:36:51 탄핵 기각 구호 선창 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9414s\">02:36:54 참가자 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9417s\">02:36:57 삼권분립 구호 선창 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9420s\">02:37:00 참가자 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9423s\">02:37:03 탄핵 기각 구호 선창 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9426s\">02:37:06 참가자 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9429s\">02:37:09 태극기와 피켓을 높이 들고 흔들어 달라는 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9439s\">02:37:19 청소년의 목소리를 다시 들려주자는 제안 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9456s\">02:37:36 15시 50분 종료 시각과 남은 구호 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9469s\">02:37:49 종료 전 구호 제안에 대한 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9471s\">02:37:51 삼권분립 구호 선창 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9475s\">02:37:55 참가자 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9478s\">02:37:58 탄핵 기각 구호 선창 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9481s\">02:38:01 참가자 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9485s\">02:38:05 삼권분립 구호 선창 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9488s\">02:38:08 참가자 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9491s\">02:38:11 탄핵 기각 구호 선창 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9494s\">02:38:14 참가자 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9496s\">02:38:16 일정 변경과 마무리 구호 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9504s\">02:38:24 예정했던 연사 발언과 자유발언 취소에 대해 양해 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9514s\">02:38:34 신고한 시각에 맞춘 안전한 종료 제안 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9522s\">02:38:42 참가자의 동의 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9524s\">02:38:44 동의 여부 재확인 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9525s\">02:38:45 참가자의 재응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9528s\">02:38:48 현장에 함께한 시민과 취재진 소개 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9540s\">02:39:00 경찰과 기동대에 감사 인사 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9547s\">02:39:07 감사 인사에 대한 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9551s\">02:39:11 민주당사 앞 현장 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9570s\">02:39:30 감사 인사와 박수 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9575s\">02:39:35 현장의 감사 인사 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9577s\">02:39:37 종료까지 10분 남았다는 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9586s\">02:39:46 구호 재개 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9591s\">02:39:51 참가자 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9594s\">02:39:54 탄핵 기각 구호 선창 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9597s\">02:39:57 참가자 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9600s\">02:40:00 다음 구호 선창 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9603s\">02:40:03 참가자 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9606s\">02:40:06 탄핵 기각 구호 선창 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9613s\">02:40:13 피켓과 태극기를 높이 들어 달라는 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9622s\">02:40:22 앞줄부터 파도타기 제안 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9651s\">02:40:51 남은 시간과 마지막까지 목소리를 내 달라는 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9661s\">02:41:01 거리로 나온 이유에 대한 질문 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9672s\">02:41:12 참가자의 동의 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9673s\">02:41:13 동의 여부 재확인 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9675s\">02:41:15 참가자의 재응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9705s\">02:41:45 기각 구호에 대한 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9712s\">02:41:52 구호를 이어 외치는 참가자들 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=9722s\">02:42:02 피켓과 태극기를 들어 달라는 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=10043s\">02:47:23 제창 종료 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=10051s\">02:47:31 만세 선창과 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=10054s\">02:47:34 참가자들의 첫 만세 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=10055s\">02:47:35 두 번째 만세 선창 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=10057s\">02:47:37 참가자들의 두 번째 만세 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=10062s\">02:47:42 참가자와 현장 관계자에게 감사 인사 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=10066s\">02:47:46 해산 시각과 안전한 이동 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=10073s\">02:47:53 참가자와 취재진에게 전하는 감사 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=10085s\">02:48:05 기동대와 경찰에게 함께 감사하자는 제안 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=10094s\">02:48:14 고맙다는 현장 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=10095s\">02:48:15 이어지는 감사 인사 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=10096s\">02:48:16 이어지는 현장 감사 인사 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=10101s\">02:48:21 해산 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=10106s\">02:48:26 해산 직후 마무리 인사 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=10107s\">02:48:27 해산 인사에 대한 현장 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=10108s\">02:48:28 감사 인사 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pksrGRd3RI0&amp;t=10138s\">02:48:58 해산 뒤 현장 대화 · 언론 보도에 대한 언급 ↗\u003c/a>\u003c/div>\u003c/details>\u003cdetails>\u003csummary>KBS · 교복행진 현장 편집본 · 발언과 행진 장면 바로 보기\u003c/summary>\u003cdiv class=\"refs jointRefs\">\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=0s\">00:00:00 개회사 뒷부분 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=28s\">00:00:28 공식 개회 선언 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=41s\">00:00:41 공동성명문 낭독 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=309s\">00:05:09 국회와 헌법재판소 등에 대한 요구 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=398s\">00:06:38 구호 제창과 현장 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=419s\">00:06:59 입학식 풍자 공연 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=441s\">00:07:21 교칙을 묻고 답하는 장면 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=445s\">00:07:25 교칙 안내에 대한 청중의 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=446s\">00:07:26 교칙을 어겨도 되는지 묻는 말 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=450s\">00:07:30 교칙을 어기면 안 된다는 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=452s\">00:07:32 풍자 공연 · 교칙 소개 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=518s\">00:08:38 학생 발언 소개 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=525s\">00:08:45 현장 발언 · 입학식 풍자의 취지와 학생 의견 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=570s\">00:09:30 역사를 배우는 이유에 관한 질문 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=576s\">00:09:36 시험이 목적이냐는 질문에 대한 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=579s\">00:09:39 발언 재개 · 민주주의와 삼권분립을 기억하는 이유 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=593s\">00:09:53 민주주의의 가치에 대한 공감 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=594s\">00:09:54 교과서에서 배운 원칙이 지켜지는지 묻는 말 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=604s\">00:10:04 청중의 답변 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=605s\">00:10:05 발언 재개 · 의문을 제기하는 이유 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=797s\">00:13:17 현장 발언 · 탄핵 사유와 사법부 독립 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=978s\">00:16:18 재판 지연에 대한 질문에 청중이 답하는 장면 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=982s\">00:16:22 발언 재개 · 대학가의 반응 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=1007s\">00:16:47 성장통이라는 표현에 관한 질문과 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=1008s\">00:16:48 발언 재개 · 학생들의 문제 제기에 대한 시선 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=1025s\">00:17:05 선배 세대에 대한 질문에 청중이 답하는 장면 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=1027s\">00:17:07 발언 재개 · 다수의 권한에 관한 우려 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=1049s\">00:17:29 국회와 헌법재판소에 대한 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=1119s\">00:18:39 현장 발언 · 교과서에서 배운 삼권분립 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=1241s\">00:20:41 재판의 독립에 관한 발언 직후의 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=1242s\">00:20:42 발언 재개 · 대법관 제청과 국회 출석 문제 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=1259s\">00:20:59 권한 행사에 관한 질문에 대한 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=1261s\">00:21:01 발언 재개 · 업무추진비 관련 주장 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=1290s\">00:21:30 탄핵 요건에 관한 질문에 대한 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=1291s\">00:21:31 현장 문답 · 심판 판정과 권력의 한계 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=1303s\">00:21:43 심판 판정에 빗댄 질문에 대한 답변 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=1305s\">00:21:45 삼권분립을 배우는 이유에 관한 질문 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=1309s\">00:21:49 삼권분립에 관한 청중의 답변 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=1311s\">00:21:51 의석수와 결정 권한에 관한 질문 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=1314s\">00:21:54 의석수에 관한 청중의 답변 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=1316s\">00:21:56 권력과 헌법의 관계에 관한 질문 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=1320s\">00:22:00 헌법에 관한 청중의 답변 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=1321s\">00:22:01 발언 재개 · 권력의 한계 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=1355s\">00:22:35 행진에 대한 입장과 마무리 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=1372s\">00:22:52 행진에 나선 이유에 공감하는 응답 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=1373s\">00:22:53 근거 없는 억측을 멈춰 달라는 요청 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.youtube.com/watch?v=pQZGkTSHrwI&amp;t=1382s\">00:23:02 연설 종료와 감사 인사 ↗\u003c/a>\u003c/div>\u003c/details>\u003c/section>\u003csection class=\"result\">\u003ch3>참여 현황\u003c/h3>\u003cp>인사이트는 주최 측 추산으로 오후 2시 현장에 약 2,100명이 모였다고 보도했습니다. 경찰에 사전 신고한 인원은 약 1,000명이며, 12월 26일 오후 11시 20분까지 운영위원회 설문에서 참석 의사를 밝힌 사람은 2,401명입니다.\u003c/p>\u003c/section>\u003cdiv class=\"refs jointRefs\">\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://files.newsis.com/view/NISX20261227_0003924926\">뉴시스 · 행진 종료와 운영위원회 공지 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://ichannela.com/news/detail/000000566330.do\">채널A · 공식 개회와 자유발언 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://web.insight.co.kr/news/587602\">인사이트 · 오후 2시 주최 측 현장 추산 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.instagram.com/student_fightforlaw/\">행사 운영팀 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.khan.co.kr/article/202612261715001\">경향신문 · 일정과 설문 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.news1.kr/society/incident-accident/6399206\">뉴스1 · 집결 안내 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.edupress.kr/news/articleView.html?idxno=30792\">에듀프레스 · 26일 밤 참가 의향 조사 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.daily25news.com/news/articleView.html?idxno=10855\">데일리25 · 운영위원회 설문과 행진 일정 ↗\u003c/a>\u003ca target=\"_blank\" rel=\"noopener\" href=\"https://www.yna.co.kr/view/AKR20261227029752004\">연합뉴스 · 오후 2시 현장 추산과 2시 35분 행진 출발 ↗\u003c/a>\u003c/div>\u003cp class=\"sub jointFoot\">2027. 01. 01. 오후 11시 47분 기준 · 대학별 학생총회 집계에서 제외합니다.\u003c/p>"};
// Joint events are separate from campus assemblies, CSV totals and the height of each bar.
const rally={
 date:'2026-12-23',time:'17:00',title:'전국 대학생 총궐기',
 host:'민주헌정질서 수호를 위한 전국 대학 총학생회 공동행동',
 reports:[
  {name:'이데일리',date:'12.20',url:'https://www.edaily.co.kr/News/Read?mediaCodeNo=257&newsId=02017206645680488'},
  {name:'CBS 노컷뉴스',date:'12.21',url:'https://www.nocutnews.co.kr/news/6624558'}
 ],
 conditional:{name:'서울대',source:{name:'CBS 노컷뉴스',date:'12.21',url:'https://www.nocutnews.co.kr/news/6624605'}},
};
const rallyFlag='<svg class="jointFlag" aria-hidden="true" width="16" height="18" viewBox="0 0 16 18" fill="currentColor"><path d="M2 1h1.6v16H2zM4 2h11l-3.5 4.2L15 10H4z"/></svg>';
function rallyButton(place){
 const date=Number(rally.date.slice(5,7))+'.'+rally.date.slice(8);
 return '<button type="button" class="jointEvent joint-'+place+'" data-joint aria-haspopup="dialog" aria-controls="siteDialog" aria-label="'+dayName(rally.date)+' '+rally.time+' '+rally.title+' 일정과 참가 대학 보기">'+
 '<time datetime="'+rally.date+'T'+rally.time+':00+09:00"><span>'+date+' </span>'+rally.time+'</time>'+
 '<strong>'+rallyFlag+rally.title+'</strong><span class="jointRoute">신촌 → 국회</span>'+
 '<span class="jointMore">발언·참가 대학<span aria-hidden="true"> ›</span></span></button>'
}
function youthButton(place){
 const e=youthEvent;
 return '<button type="button" class="jointEvent youthNotice '+place+'" aria-haspopup="dialog" aria-controls="siteDialog"><time datetime="'+e.date+'T'+e.time+':00+09:00">'+Number(e.date.slice(5,7))+'.'+e.date.slice(8)+' '+e.time+'</time>'+
  '<strong>'+rallyFlag+esc(e.title)+'</strong><span class="jointRoute">'+esc(e.label)+'</span><span class="jointMore">'+esc(e.status)+' ›</span></button>'
}
function showYouth(){
 playerStop();currentSite=null;
 el('siteTitle').textContent=youthEvent.title;
 el('detail').innerHTML='<div class="jointDetail youthDetail">'+youthEvent.html+'</div>';
 if(!siteDialog.open)siteDialog.showModal();
 siteDialog.scrollTop=0;shareSiteDialog()
}
function mountRally(){
 el('dateRail').insertAdjacentHTML('afterend',youthButton('youthRail'));
 el('calendar').querySelector('.scheduleHead').insertAdjacentHTML('beforebegin',youthButton('joint-folded'));
 el('calendar').querySelectorAll('.youthNotice').forEach(b=>b.addEventListener('click',showYouth));
 el('dateRail').insertAdjacentHTML('afterend',rallyButton('notice'));
 // Keep a short link available when the campus timetable is folded.
 el('calendar').querySelector('.scheduleHead').insertAdjacentHTML('beforebegin',rallyButton('folded'));
 el('calendar').querySelectorAll('[data-joint]').forEach(b=>b.addEventListener('click',showRally))
}
function syncRally(key){
 el('calendar').querySelector('.youthRail').hidden=isArea(key)||!['all',youthEvent.date].includes(key);
 el('calendar').querySelector('.joint-notice').hidden=!['all',rally.date].includes(key)
}
const igPost=code=>'https://www.instagram.com/p/'+code+'/';
const rallySources={
 response:'https://www.news1.kr/society/incident-accident/6404703',
 followUp:'https://ichannela.com/news/detail/000000566991.do',
 program:igPost('DhNt4Rpk0l0'),
 total:'https://www.newsis.com/view/NISX20261222_0003918999',
 local:'https://www.imaeil.com/page/view/2026122210203266948',
 later:'https://www.news1.kr/society/incident-accident/6394240',
 poll:igPost('DhO-vImIHnc'),
 dongguk:igPost('DhNzU3ISDTJ')
};
function showRally(active=''){
 playerStop();currentSite=null;
 const linkTo=(url,title)=>'<a target="_blank" rel="noopener" href="'+esc(url)+'">'+esc(title)+'<span aria-hidden="true">↗</span></a>';
 const refs=(...pairs)=>'<div class="jointRefs">'+pairs.map(([url,name])=>linkTo(url,name)).join('')+'</div>';
 const schools=items=>'<ul class="jointSchools">'+items.map(([name,url])=>'<li>'+linkTo(url,name)+'</li>').join('')+'</ul>';
 const s=rallySources;
 const reports=rally.reports;
 // Only direct reports of rally participation go in this group. Votes and cross-posts stay separate.
 const planned=[['경희대',s.local],['고려대',reports[0].url],['서강대',reports[0].url],['서울시립대',s.local],
  ...['성균관대','연세대','중앙대','포스텍','KAIST'].map(name=>[name,reports[1].url])];
 const notices=[['단국대','DhODAT-GHXZ'],['한동대','DhNu1JNE41m'],['홍익대','DhNvonUGU59'],['UNIST','DhN033ykzP8']].map(([name,code])=>[name,igPost(code)]);
 el('siteTitle').textContent=rally.title;
 el('detail').innerHTML='<div class="jointDetail">'+
 '<div class="jointWhen">'+rallyFlag+dayName(rally.date)+'('+weekday(rally.date)+') '+rally.time+' · 서울 신촌 연세로</div>'+
 '<p>신촌역 2·3번 출구 사이에 모여 대법원장 탄핵소추를 규탄하고 여의도 국회 앞까지 행진했다.</p>'+
 '<details class="jointProgram"><summary>출정식과 행진 시간표</summary><dl>'+
 [['17:00','신촌 집결과 식전 행사'],['19:00','개회와 출정식 · 참여 대학 소개'],['20:00','서강대교를 거쳐 여의도로 행진'],['21:30','여의도 국회 앞 본집회'],['23:00','마무리']].map(([time,what])=>'<dt>'+time+'</dt><dd>'+what+'</dd>').join('')+'</dl>'+refs([s.program,'공동행동 집회 공지'])+'</details>'+
 '<section><h3>2차 총궐기 예고</h3>'+
 '<p>공동행동은 12월 31일 대표자회의 뒤 정치권이 탄핵소추 철회 요구에 실효적인 답변을 내놓지 않으면 2027년 1월 8일 오후 5시 서울 여의도 국회 앞에서 2차 총궐기를 열겠다고 밝혔다.</p>'+
 refs([s.response,'뉴스1 · 대표자회의 결과'],[s.followUp,'채널A · 개최 조건과 일시·장소'])+'</section>'+
 '<section><h3>12월 23일 집회 참여 의사</h3>'+
 '<p>21일 오후 4시까지 <b>31개 대학</b>이 참가 의사를 밝혔다. 주최 측은 공지에 전체 명단을 싣지 않았고, 23일 출정식에서 참여 대학을 소개하겠다고 예고했다.</p>'+
 refs([s.total,'뉴시스 집계'],[s.program,'주최 측 공지'])+
 '<p class="jointHint">학교 이름을 누르면 출처가 열립니다.</p>'+
 '<h4>동참 결정</h4>'+
 '<p>'+linkTo(s.dongguk,'동국대')+' 총학생회 비대위가 공동 집회 참여를 결정했다.</p>'+
 '<p>'+linkTo(igPost('DhQOcsYo61Y'),'부산대')+' 총학생회는 신촌 집회에 참가할 학생을 모집하고 전세버스 지원을 안내했다.</p>'+
 '<h4>참가 예정 보도</h4>'+schools(planned)+
 '<p>경희대·서울시립대·한국외대의 연합 행진은 연기됐다. 한국외대는 신촌 집회 장소로 바로 이동할 계획이라고 밝혔다.</p>'+refs(['https://www.youtube.com/watch?v='+rallyVideos.hufs.video+'&t='+rallyVideos.hufs.notice+'s','한국외대 총회 안내'])+'<p class="jointHint">당초 행진 계획 보도</p>'+
 refs([s.local,'매일신문'],[reports[0].url,'이데일리'],[reports[1].url,'CBS 노컷뉴스'])+'</section>'+
 '<section><h3>총회 표결에 따라 참여</h3>'+
 '<p>'+linkTo(rally.conditional.source.url,'서울대')+'는 22일 총회에서 탄핵소추 규탄 결의안과 후속 행동 위임안이 모두 통과되면 참여하기로 했다.</p>'+
 '<p>'+linkTo(s.poll,'한국외대 서울캠퍼스')+'는 총궐기 참여 결의안을 재석 904명 중 찬성 894표, 반대 4표, 기권 6표로 가결했다. '+linkTo('https://www.youtube.com/watch?v='+rallyVideos.hufs.video+'&t='+rallyVideos.hufs.result+'s','표결 결과')+'</p></section>'+
 '<section><h3>그 밖의 대학별 소식</h3>'+
 '<p>'+linkTo(s.later,'뉴스1')+'은 23일 서울시립대·성균관대·한양대 총회 소식을 전하며, 총회를 마친 학생들도 집회에 합류할 예정이라고 보도했다. 한양대 총학생회는 '+linkTo('https://www.instagram.com/p/DhSoK1VmNGA/','집회 일정과 신청 방법')+'을 공지했다. '+linkTo('https://www.youtube.com/watch?v='+rallyVideos.hanyang.video+'&t='+rallyVideos.hanyang.notice+'s','학생총회 현장')+'에서는 늦은 시각을 고려해 국회 쪽으로 합류하는 방법을 안내했다. 실제 합류 인원은 확인되지 않았다.</p>'+
 '<p>다음 대학의 학생회는 총궐기 안내문을 게시했다. 안내문만으로는 학생회 차원의 참여 여부를 알 수 없다.</p>'+
 schools(notices)+'<p>'+linkTo(igPost('DhMtAElE1rv'),'충북대')+' 총학생회는 집회 현장 운영진 모집 공고를 게시했다.</p></section>'+
 '<div class="jointFoot"><b>주최</b> '+rally.host+'<br>2026년 12월 23일 기준 · 총궐기는 대학별 학생총회 건수에서 제외했다.</div></div>';
 if(!siteDialog.open)siteDialog.showModal();
 siteDialog.scrollTop=0;rallySpeeches(active)
}

// Natural Earth 1:10m Admin 1 · simplified and dissolved by region
const regionShapes={
 "seoul": {
  "label": "서울",
  "shape": "M112.3,89.3 115.7,91.4 116.2,100.0 121.3,100.5 118.1,107.4 103.7,109.6 98.7,105.8 95.6,99.9 96.6,97.8 101.9,98.7Z"
 },
 "gyeonggi": {
  "label": "경기·인천",
  "shape": "M84.2,113.6 85.7,110.9 82.9,106.2 86.0,103.6 83.3,103.5 79.0,82.5 87.2,83.4 87.1,90.2 93.1,93.0 88.2,89.1 89.6,77.6 87.5,77.8 87.4,69.0 93.6,65.7 106.6,47.0 120.1,58.1 121.6,52.9 123.7,55.6 127.9,52.8 128.8,58.2 137.7,59.1 139.4,66.9 144.0,68.1 148.9,73.5 147.8,77.9 143.2,80.7 143.8,87.2 142.0,89.3 144.4,89.8 143.3,95.6 162.0,103.3 158.0,108.2 151.1,127.1 141.9,142.9 138.7,143.2 133.2,150.8 125.4,153.7 117.2,149.9 106.3,151.6 111.5,144.5 107.7,145.6 106.8,149.4 100.7,148.2 97.6,143.8 103.1,142.9 101.8,136.3 99.1,141.0 92.9,138.4 94.6,133.4 100.1,132.0 100.5,130.0 97.9,131.3 96.1,129.2 89.1,134.0 90.0,130.8 87.4,130.0 90.8,127.0 86.9,123.7 93.9,123.7 94.8,126.4 97.2,122.0 100.2,121.9 88.9,117.4 90.7,113.3ZM115.7,91.4 110.3,89.8 106.6,94.9 103.8,95.2 103.3,97.8 96.6,97.8 95.6,99.9 98.7,105.8 103.7,109.6 116.4,108.4 121.3,100.5 116.2,100.0ZM81.7,103.8 73.2,110.3 67.6,106.7 77.7,101.3ZM77.3,96.3 71.1,95.8 68.5,93.5 71.5,91.9 68.3,85.8 68.7,80.3 70.9,78.3 77.8,82.6 79.5,93.5Z"
 },
 "gangwon": {
  "label": "강원",
  "shape": "M160.0,40.5 179.7,38.1 187.2,32.0 190.8,25.3 190.8,17.2 196.2,14.1 213.9,53.7 240.9,89.7 241.5,95.0 258.0,121.4 261.1,133.6 264.6,139.1 263.2,142.6 267.1,165.6 263.8,174.7 254.6,173.4 255.1,158.4 247.6,156.7 243.1,150.5 243.3,145.9 248.9,144.3 246.3,141.2 233.0,139.7 229.2,141.9 229.2,139.1 224.2,136.6 221.3,138.8 221.2,144.3 219.5,144.2 205.3,138.1 199.7,138.9 197.5,134.7 190.4,135.4 193.4,130.0 185.0,127.8 175.2,131.9 172.0,126.5 167.5,129.1 167.9,133.0 165.7,134.8 160.7,134.6 161.2,130.7 147.6,133.5 158.0,108.2 162.0,103.3 143.3,95.6 144.4,89.8 142.0,89.3 143.8,87.2 143.2,80.7 147.8,77.9 148.9,73.5 144.0,68.1 139.4,66.9 137.3,58.8 127.8,57.3 128.5,53.0 123.7,55.6 121.6,52.9 120.1,58.1 106.6,47.0 118.9,39.4 132.9,38.5 139.0,40.3 157.0,38.0Z"
 },
 "chung": {
  "label": "대전·세종·충청",
  "shape": "M72.1,190.1 68.1,191.1 69.0,188.3 66.7,188.9 68.1,186.1 65.8,186.3 64.9,177.5 66.6,175.7 68.7,176.6 70.7,184.5 69.4,185.0ZM99.7,216.6 89.1,224.0 82.5,213.5 78.7,211.7 76.4,213.5 78.8,210.1 83.4,210.3 79.0,206.4 82.1,200.4 77.7,198.2 82.1,195.8 78.1,194.1 76.7,190.4 84.3,186.1 76.6,188.1 75.7,184.2 77.7,181.7 74.9,180.8 74.1,176.4 78.1,173.9 75.8,172.0 77.3,170.4 75.2,169.0 76.8,166.4 75.5,164.2 72.8,166.7 72.0,175.5 68.3,173.7 69.0,167.8 66.8,164.8 64.1,168.1 66.8,175.2 63.7,177.4 62.3,166.4 56.2,170.1 54.8,167.8 58.5,165.9 54.9,163.1 53.1,167.0 55.4,158.7 56.7,161.5 58.5,161.5 57.1,159.3 60.2,158.7 57.5,158.1 57.1,153.1 59.8,151.7 59.5,154.2 62.4,154.0 63.1,147.1 64.6,146.7 65.5,153.3 63.1,160.4 67.6,160.9 65.8,156.2 70.7,155.4 68.9,153.8 71.6,150.2 67.4,147.6 68.9,146.0 66.3,145.1 67.4,144.0 73.3,143.7 72.5,147.0 75.4,149.1 75.8,156.7 78.0,148.2 82.1,152.2 76.4,144.2 81.4,145.8 76.8,139.6 84.9,144.3 85.2,151.1 87.4,144.9 93.3,145.4 95.8,147.5 94.8,152.7 97.9,151.2 99.3,163.7 100.1,157.7 102.7,158.2 99.9,154.4 117.2,149.9 122.4,153.3 128.3,152.8 133.2,150.8 138.7,143.2 141.9,142.9 147.6,133.5 161.2,130.7 160.7,134.6 165.7,134.8 167.9,133.0 167.5,129.1 172.0,126.5 175.2,131.9 185.0,127.8 193.4,130.0 190.4,135.4 197.5,134.7 199.7,138.9 205.3,138.1 214.4,142.2 202.6,151.2 199.7,156.2 200.0,160.9 194.7,163.1 188.0,157.4 185.8,161.9 180.9,160.4 176.5,161.9 174.5,166.6 176.6,170.0 169.6,168.2 159.3,178.8 165.6,185.6 163.8,188.6 164.3,197.5 162.0,200.6 162.4,204.4 174.3,206.7 175.0,210.9 170.5,211.9 170.8,216.4 168.1,222.1 157.0,226.0 148.4,221.6 145.3,224.6 136.5,225.0 128.4,214.3 126.5,216.8 116.1,219.5 115.3,213.9 112.9,213.4Z"
 },
 "honam": {
  "label": "광주·전라",
  "shape": "M66.9,351.3 64.6,350.1 54.8,355.8 54.6,352.9 51.4,351.8 59.3,341.8 62.0,342.2 60.2,338.7 61.7,337.9 65.4,341.3 67.2,340.3 69.1,344.1ZM45.3,323.2 39.6,326.5 37.9,325.1 39.2,321.8 44.8,320.8ZM48.7,299.1 49.2,295.8 55.4,292.5 53.0,294.4 54.1,297.4 51.9,299.9ZM93.3,360.7 86.5,357.6 86.6,352.4 91.0,353.5ZM94.0,351.1 98.3,349.0 99.9,352.6 94.4,355.6ZM124.3,348.4 118.6,350.4 115.9,346.8 122.9,345.1ZM161.2,334.7 159.1,337.7 156.2,334.9 157.6,327.0 159.8,326.9 158.9,329.2ZM66.4,317.5 64.4,315.5 59.6,315.6 64.9,310.9 66.9,312.3 65.3,314.7 67.8,315.3ZM160.3,307.4 154.8,304.8 154.2,308.8 149.8,312.1 147.7,308.7 146.0,309.3 146.3,313.7 150.1,318.7 158.4,316.1 156.3,326.0 150.8,325.5 148.8,328.1 149.8,334.6 144.7,331.0 146.2,324.3 143.1,319.4 142.2,312.8 139.8,316.8 132.2,318.1 136.0,319.9 131.7,323.2 134.1,323.5 134.8,328.0 138.6,331.0 140.0,333.1 137.7,333.1 141.0,336.7 131.2,337.1 131.7,339.7 136.9,340.7 129.8,346.1 130.8,348.4 123.1,340.3 120.3,342.9 116.8,340.7 122.5,333.1 121.1,338.0 124.6,337.3 124.2,330.3 126.4,327.6 128.9,331.8 131.7,328.1 130.0,324.7 127.4,326.3 124.7,322.7 121.6,328.7 117.5,329.0 109.5,335.0 108.4,340.7 104.9,344.3 105.0,347.6 102.1,348.0 102.3,350.6 96.6,347.9 96.4,338.5 94.6,337.1 93.8,342.1 91.8,342.8 93.5,345.7 90.2,348.0 91.3,349.4 85.4,352.3 83.4,360.0 78.2,360.5 78.6,356.7 75.5,356.1 77.9,350.9 74.6,346.2 76.2,343.3 79.5,342.9 77.7,341.3 79.3,339.0 69.8,341.3 66.9,337.2 63.7,336.9 65.5,335.3 62.1,332.6 63.4,324.0 67.6,328.1 68.5,335.3 74.5,337.2 71.4,331.8 69.5,333.1 69.0,327.1 73.5,327.5 73.8,330.3 79.1,334.1 78.0,332.0 83.4,334.0 84.7,333.6 77.3,326.5 68.1,324.1 74.2,321.7 79.0,324.3 79.6,320.3 87.4,319.4 81.6,318.3 82.5,313.3 81.1,311.9 77.6,321.4 76.0,318.9 68.7,320.7 72.0,312.7 70.3,307.9 72.7,305.5 68.5,306.5 68.1,309.8 65.0,309.0 64.1,306.2 67.1,306.2 68.7,302.7 65.3,297.3 63.3,299.8 61.1,294.1 63.3,292.8 65.0,294.7 66.8,291.4 66.9,296.3 71.1,299.1 72.0,302.4 73.8,296.0 68.6,290.1 68.1,284.8 64.6,285.3 68.9,283.8 67.6,283.2 71.1,274.4 74.1,276.4 71.6,272.5 76.3,262.0 85.9,258.2 89.1,261.3 87.7,256.9 77.6,257.8 74.5,255.8 74.7,252.8 83.0,246.9 87.2,240.6 94.8,243.2 95.4,240.7 89.8,236.1 98.4,232.5 84.0,232.8 83.8,229.5 78.4,228.8 78.2,226.4 92.4,224.8 100.4,220.2 96.8,220.2 99.7,216.6 112.9,213.4 115.3,213.9 116.1,219.5 126.5,216.8 128.4,214.3 136.5,225.0 145.3,224.6 148.4,221.6 157.0,226.0 165.0,223.4 167.6,227.9 167.3,233.0 154.0,245.2 149.1,260.2 153.2,270.9 148.0,283.6 150.2,291.5Z"
 },
 "daegu": {
  "label": "대구·경북",
  "shape": "M263.8,174.7 265.0,191.4 261.9,196.6 261.3,207.9 264.4,216.2 261.2,220.7 265.8,224.5 272.3,217.4 274.4,222.6 271.1,228.9 268.6,244.2 265.2,253.1 266.2,255.1 254.0,254.7 252.5,250.9 248.0,249.4 243.1,250.7 241.0,252.4 241.5,255.4 235.6,258.2 231.2,256.7 223.3,261.6 212.2,260.5 208.5,257.2 208.0,252.8 199.8,257.7 186.9,255.0 186.7,247.6 180.8,240.5 171.1,238.1 167.8,234.8 167.6,227.9 165.0,223.4 169.1,220.1 170.5,211.9 175.0,210.9 172.8,205.7 162.4,204.4 162.0,200.6 164.3,197.5 163.8,188.6 165.6,185.6 159.3,178.8 169.6,168.2 176.6,170.0 174.5,166.6 176.5,161.9 180.9,160.4 185.8,161.9 188.0,157.4 194.7,163.1 200.0,160.9 199.7,156.2 205.1,148.7 214.4,142.2 221.2,144.3 221.3,138.8 226.0,136.7 229.2,139.1 229.2,141.9 233.0,139.7 248.3,142.4 247.4,145.4 243.3,145.9 243.1,150.5 247.6,156.7 255.1,158.4 254.6,173.4ZM359.6,103.2 357.0,107.6 352.4,103.4 358.6,100.3Z"
 },
 "busan": {
  "label": "부산·울산·경남",
  "shape": "M177.3,318.8 176.4,328.1 171.2,328.0 168.8,322.6 166.8,327.0 164.9,326.6 161.9,314.5 167.5,309.1 168.8,310.9 166.8,314.5 167.7,317.2 170.4,319.4ZM218.9,316.6 220.3,320.7 216.7,319.4 214.9,323.4 217.2,325.1 210.2,327.6 212.4,326.0 211.5,322.7 209.5,323.7 208.7,321.5 211.5,317.2 206.6,319.4 204.1,314.5 209.5,311.2 214.1,312.7 211.9,307.6 217.2,305.1 217.8,301.4 219.8,309.2 218.5,313.9 220.6,313.1ZM177.4,317.3 172.0,317.0 170.5,315.2 173.9,310.7 173.7,314.5 175.7,312.5ZM251.4,288.0 244.5,292.0 244.7,295.9 240.9,294.3 238.2,299.2 236.6,297.9 236.8,300.3 234.6,300.5 234.1,293.0 231.6,297.4 230.3,294.3 229.3,297.5 223.5,297.4 222.8,295.1 221.6,297.6 217.6,296.3 217.4,292.5 216.3,294.7 212.3,292.5 211.3,286.9 209.8,289.7 212.8,298.5 214.5,299.1 211.4,299.5 205.5,295.7 197.7,300.1 196.6,303.5 204.0,299.9 204.8,303.3 199.7,305.4 200.5,312.7 203.2,312.7 199.2,317.0 197.3,315.6 199.4,315.0 193.7,312.9 195.7,311.2 194.2,308.2 192.1,311.4 187.1,309.0 186.1,312.7 176.4,309.5 177.2,297.4 172.9,301.3 174.0,304.1 169.8,305.7 168.1,302.4 167.2,307.0 161.9,308.4 151.1,293.1 148.0,283.6 153.2,270.9 149.1,260.2 154.0,245.2 167.3,233.0 170.6,237.8 182.0,241.9 186.7,247.6 186.9,255.0 199.8,257.7 208.0,252.8 208.5,257.2 212.2,260.5 223.3,261.6 231.2,256.7 237.3,257.6 241.5,255.4 241.0,252.4 243.1,250.7 248.0,249.4 252.5,250.9 254.0,254.7 266.2,255.1 264.2,265.7 261.6,261.6 260.2,262.9 261.9,265.9 259.7,267.9 259.9,275.7 254.0,278.7Z"
 },
 "jeju": {
  "label": "제주",
  "shape": "M105.3,425.8 104.9,429.5 98.6,439.2 83.6,444.8 66.1,444.9 62.1,448.2 55.1,439.9 64.7,426.8 75.8,422.3 95.5,418.9Z"
 },
 "joint": {
  "label": "여러 권역",
  "shape": ""
 }
};

// Use the announced venue for joint events. Without one, list multi-region events once.
function regionFor(c){return c.region||'unlisted'}
const areaLabels=Object.fromEntries(Object.entries(regionShapes).map(([k,v])=>[k,v.label]));
if(sites.some(c=>regionFor(c)==='unlisted'))areaLabels.unlisted='지역 확인 중';
const isArea=k=>k==='area-all'||(k?.startsWith('area-')&&Object.hasOwn(areaLabels,k.slice(5)));
const areaMatch=(k,c)=>k==='area-all'||k==='area-'+regionFor(c);
const sectionSwitch=(attr,labels,title)=>'<div class="sectionSwitch" role="group" aria-label="'+title+'">'+Object.entries(labels).map(([k,label])=>'<button type="button" data-'+attr+'="'+k+'" aria-pressed="false">'+label+'</button>').join('')+'</div>';
const resultData=new Map();
function areaResults(items,k){
 const key=k.slice(5),param=key==='all'?'':'&area='+key;
 const links=[['attendance','출석','need'],['ballot','표결','sum']].map(([mode,label,field])=>{
  const n=items.filter(c=>resultData.get(c)?.[field]!=null).length;
  return n?'<a href="#votes?view='+mode+param+'">'+label+' '+n+'건 ↘</a>':''
 }).join('');
 return links?'<div class="areaLinks">'+links+'</div>':''
}
let lastCalendarDay='',lastArea='area-all';
function installAreas(){
 const counts=Object.fromEntries(Object.keys(areaLabels).map(k=>[k,sites.filter(c=>regionFor(c)===k).length]));
 const peak=Math.max(...Object.values(counts));
 const xy={seoul:[105,102],gyeonggi:[132,148],gangwon:[198,99],chung:[124,207],honam:[95,297],daegu:[230,216],busan:[198,290],jeju:[132,431]};
 const names=Object.keys(counts).filter(k=>counts[k]);
 const drawing=[false,true].map(labels=>names.filter(k=>xy[k]).map(k=>{
  const [x,y]=xy[k];
  return '<g data-area="'+k+'"><title>'+areaLabels[k]+' '+counts[k]+'건</title>'+(labels?'<circle cx="'+x+'" cy="'+y+'" r="19"/><text x="'+x+'" y="'+(y+1)+'">'+counts[k]+'</text>':'<path d="'+regionShapes[k].shape+'" fill="hsl(225 64% '+(93-counts[k]/peak*32)+'%)"/>')+'</g>'
 }).join('')).join('');
 const list=names.map(k=>'<button data-area="'+k+'"><span>'+areaLabels[k]+'</span><b>'+counts[k]+'건</b></button>').join('');
 el('dateRail').insertAdjacentHTML('beforebegin','<div class="switchTop">'+sectionSwitch('browse',{date:'일정',area:'지역',attendance:'출석',ballot:'표결'},'총회 찾기')+'<div id="scheduleCounts"><span>'+new Set(sites.map(c=>c.name)).size+'개 대학 · '+sites.length+'건</span><small id="browseNote"></small></div></div>'+
 '<div id="areaPanel" hidden><div class="areaChart"><div><svg aria-hidden="true" viewBox="0 0 345 463" xmlns="http://www.w3.org/2000/svg">'+drawing+'</svg><a target="_blank" rel="noopener" href="https://www.naturalearthdata.com/">지도 자료 · Natural Earth</a></div>'+
 '<div class="areaList"><button data-area="all">전국<b>'+sites.length+'건</b></button>'+list+'</div></div><p>추진 중인 곳도 포함합니다. 공동 총회는 개최지에 한 번만 셌고, 개최지가 여러 곳이거나 미정이면 ‘여러 권역’에 넣었습니다.</p></div>');
 el('dates').querySelectorAll('[data-browse]').forEach(b=>b.onclick=()=>browseMode(b.dataset.browse));
 el('areaPanel').querySelectorAll('[data-area]').forEach(b=>b.onclick=()=>pickDay('area-'+b.dataset.area));
 el('calendarRows').insertAdjacentHTML('beforebegin','<div id="areaResult" hidden></div>')
}
function updateArea(k){
 const active=!!isArea(k);
 if(active)lastArea=k;else lastCalendarDay=k;
 el('dates').dataset.area=String(active);
 el('dateRail').hidden=active;
 el('areaPanel').hidden=el('areaResult').hidden=!active;
 setOverview(active?'area':'date');
 el('browseNote').textContent=active?'추진·무산 포함':([...new Set(dayKeys.map(k=>+k.slice(5,7)))].join('·')+'월 일정 '+sites.filter(c=>dated(c)).length+'건');
 el('areaPanel').querySelectorAll('[data-area]').forEach(b=>b.setAttribute('aria-pressed','area-'+b.dataset.area===k));
 if(active){
  const items=sites.filter(c=>areaMatch(k,c)),qty=items.filter(c=>dated(c)).length;
  el('areaResult').innerHTML='<strong>'+(areaLabels[k.slice(5)]||'전국')+' '+items.length+'건</strong><span>날짜 확인 '+qty+'건 · 날짜 미정 '+(items.length-qty)+'건</span>'+areaResults(items,k)
 }
 el('calendarRows').scrollTop=0
}

function statsView(){
 const v=el('votes'),attendance=[],ballots=[];
 sites.forEach((c,i)=>{
  if(!c.attendance)return;
  const motion=c.motions?.find(m=>m.primary),counts=motion?.votes;
  const sum=counts?counts.yes+counts.no+counts.pass+(counts.bad??0):null;
  const result=motion?.description.match(/가결|부결/)?.[0]||'';
  const r={c,i,...c.attendance,...counts,sum,result,ratio:sum?counts.yes/sum*100:null,main:motion?.name||''};
  resultData.set(c,r);attendance.push(r);if(sum)ballots.push(r)
 });
 v.innerHTML='<div id="voteShare">'+shareButton('votes','출석과 표결')+'</div><div class="resultNav"><span id="resultCount"></span><div id="resultFilters"><select id="resultArea" aria-label="비교할 지역"></select><select id="resultOrder" aria-label="정렬 순서"></select></div></div><div id="comparison"></div>';
 const area=el('resultArea'),sort=el('resultOrder'),body=el('comparison');
 const ceiling=Math.max(1.2,Math.ceil(Math.max(...attendance.map(r=>r.att/r.need||0))*10)/10);
 function row(r,a){
  const {c,need,att,when,ratio,sum,yes,no,pass,bad,memo,source}=r;
  const title='<strong>'+esc(locationName(c))+'<small>'+esc(!a&&c.name==='서울과학기술대'?'입장문 채택':!a&&c.name==='제주대'?'24일 새 총회':dated(c)?dayName(dated(c)):'일정 미정')+'</small></strong>';
  const h=att/need;
  const meter=a?'<i class="threshold" style="--threshold:'+100/ceiling+'%"><i style="width:'+100*h/ceiling+'%"></i></i>':'<i class="distribution">'+[yes,no,pass,bad].map(n=>'<i style="width:'+100*(n||0)/sum+'%"></i>').join('')+'</i>';
  const col=a?'<span>'+fmtNum(need)+'</span><span>'+fmtNum(att)+'</span><span class="metric">'+(att==null?'—':meter+'<b>'+(100*h).toFixed(1)+'%</b>')+'</span><span class="whenStat">'+esc(when||'—')+'</span>':
     '<span class="metric">'+meter+'<b>'+ratio.toFixed(1)+'%</b></span>'+[yes,no,pass,bad].map((n,i)=>'<span class="votePart"><small>'+['찬성','반대','기권','무효'][i]+' </small>'+fmtNum(n)+'</span>').join('')+'<span class="decision">'+esc(r.result||'확인 중')+'</span>';
  const note=a?(att==null?'출석 인원 미확인':att===need?'정족수 충족':fmtNum(Math.abs(att-need))+'명 '+(att>need?'초과':'부족')):esc(r.main)+' · 전체 '+fmtNum(sum)+'표';
  return '<details class="voteRow"><summary>'+title+col+'</summary><div><b>'+note+'</b>'+(memo?'<p>'+esc(memo)+'</p>':'')+'<button data-stats-site="'+r.i+'">총회 상세 보기 →</button>'+(source?'<a href="'+esc(source)+'" target="_blank" rel="noopener">집계 근거 ↗</a>':'')+'</div></details>'
 }
 function paint(){
  const a=v.dataset.mode==='attendance';
  const items=(a?attendance:ballots).filter(r=>!area.value||regionFor(r.c)===area.value);
  items.sort((x,y)=>({count:(y.att??-1)-(x.att??-1),quota:y.need-x.need,share:y.ratio-x.ratio,total:y.sum-x.sum,rate:y.att/y.need-x.att/x.need,name:locationName(x.c).localeCompare(locationName(y.c),'ko')})[sort.value]||x.i-y.i);
  const measured=items.filter(r=>!a||r.att!=null),pending=items.filter(r=>a&&r.att==null);
  el('resultCount').textContent=a?'출석 확인 '+measured.length+'건 · 정족수만 확인 '+pending.length+'건':'표결 확인 '+measured.length+'건';
  const labels=a?['학교','정족수','출석','정족수 충족률','집계 시점']:['학교','찬성률','찬성','반대','기권','무효','결과'];
  const note=a?'출석 인원을 개회 정족수로 나눈 비율입니다. 막대의 세로선이 100%입니다.':'기권·무효를 포함한 전체 표 기준입니다. 무효표를 따로 밝히지 않은 곳은 —로 표시했습니다. 서울과기대는 입장문 채택 안건입니다.';
  const header='<div class="resultLabels">'+labels.map(l=>'<span>'+l+'</span>').join('')+'</div>';
  body.innerHTML='<p>'+note+'</p>'+(a?'':'<div class="keyColors"><span>찬성</span><span>반대</span><span>기권</span><span>무효</span></div>')+(measured.length?header:'')+measured.map(r=>row(r,a)).join('')+(pending.length?'<details class="quotaOnly" '+(!measured.length?'open':'')+'><summary>정족수만 확인된 총회 '+pending.length+'건</summary>'+header+pending.map(r=>row(r,true)).join('')+'</details>':'');
  const rows=[...body.querySelectorAll(':scope > .voteRow')];
  if(rows.length>6){
   const more=document.createElement('button');more.className='voteMore';rows.at(-1).after(more);
   const toggle=open=>{
    rows.forEach((r,i)=>r.hidden=!open&&i>=6);more.setAttribute('aria-expanded',String(open));
    more.textContent=open?'목록 접기 ↑':(rows.length-6)+'건 더 보기 ↓'
   };
   toggle(false);
   more.onclick=()=>{const open=more.getAttribute('aria-expanded')!=='true';toggle(open);if(!open)el('calendar').scrollIntoView({block:'start'})}
  }
 }
 v.setMode=(mode,region='',order='date')=>{
  if(mode!=='ballot')mode='attendance';
  v.dataset.mode=mode;setOverview(mode);
  const a=mode==='attendance',keys=new Set((a?attendance:ballots).map(r=>regionFor(r.c)));
  area.innerHTML='<option value="">전국</option>'+Object.entries(areaLabels).filter(([k])=>keys.has(k)).map(([k,n])=>'<option value="'+k+'">'+n+'</option>').join('');
  area.value=keys.has(region)?region:'';
  sort.innerHTML='<option value="date">날짜순</option><option value="name">학교명순</option>'+(a?'<option value="count">출석 많은 순</option><option value="rate">충족률 높은 순</option><option value="quota">정족수 큰 순</option>':'<option value="share">찬성률 높은 순</option><option value="total">투표 많은 순</option>');
  if([...sort.options].some(o=>o.value===order))sort.value=order;
  paint()
 };
 area.onchange=sort.onchange=paint;
 v.addEventListener('click',e=>{const b=e.target.closest('[data-stats-site]');if(b)showSite(+b.dataset.statsSite)})
}

// Measure the visible wrapper, never the width of the full set of columns.
let compareResize;
function sizeComparison(table){
 compareResize?.disconnect();
 const box=table.parentElement,total=table.rows[0].cells.length-1;
 if(!total)return;
 const nav=document.createElement('div');
 nav.className='matrixNav';
 nav.innerHTML='<span></span><button type="button" aria-label="이전 학교">← 이전</button><button type="button" aria-label="다음 학교">다음 →</button>';
 box.before(nav);
 const [back,next]=nav.querySelectorAll('button');
 const note=nav.querySelector('span');
 let width=0,step=0,count=0;
 const display=()=>{
  const start=Math.min(total-count,Math.max(0,Math.round(box.scrollLeft/step)||0));
  back.disabled=start===0;next.disabled=start+count>=total;
  note.textContent='전체 '+total+'곳 중 '+(start+1)+'–'+(start+count)+'번째'
 };
 function resize(){
  const w=box.clientWidth;
  if(!w||width===w)return;
  width=w;
  const begin=step?Math.round(box.scrollLeft/step):0;
  const compact=matchMedia('(max-width:740px)').matches;
  const first=Math.round(compact?Math.min(148,w*.31):Math.min(187,w*.25));
  count=Math.max(1,Math.min(total,Math.floor((w-first)/(compact?68:141))));
  step=(w-first)/count;
  table.style.setProperty('--first-column',first+'px');
  table.style.setProperty('--matrix-width',(first+step*total)+'px');
  nav.hidden=total<=count;
  box.scrollLeft=Math.min(begin,total-count)*step;
  display()
 }
 box.addEventListener('scroll',display,{passive:true});
 back.onclick=()=>{box.scrollLeft-=step*count};
 next.onclick=()=>{box.scrollLeft+=step*count};
 resize();
 compareResize=new ResizeObserver(resize);
 compareResize.observe(box)
}

function setOverview(mode){
 const result=mode==='attendance'||mode==='ballot';
 el('calendar').dataset.mode=mode;
 el('votes').hidden=!result;
 el('dates').hidden=result;
 document.querySelectorAll('[data-browse]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.browse===mode));
 if(el('dateShare'))el('dateShare').hidden=result;
 if(el('voteShare'))el('voteShare').hidden=!result;
 const save=el('scheduleSave');
 if(save)save.hidden=false
}
function browseMode(mode){
 const current=el('calendar').dataset.mode;
 if(current===mode)return;
 if(mode==='date'||mode==='area')return pickDay(mode==='area'?lastArea:lastCalendarDay);
 const region=current==='area'?selectedDay.slice(5):current==='date'?'':el('resultArea').value;
 el('votes').setMode(mode,region)
}
// Calendar state describes the meeting. A live camera alone cannot confirm quorum.
function phaseOf(c){
 const status=c.status||'';
 if(/무산|취소|개회 불발/.test(status.replace(/^.*재소집 공고/,'')))return 'off';
 if(/폐회|개최 완료|총회 종료/.test(status))return 'done';
 if(/개회 미확인|여부 미확인|개회 확인 중/.test(status))return 'unconfirmed';
 if(/정회|속개 예정/.test(status))return 'paused';
 if(/성원 대기|개회 대기|진행 중|출석 집계|^개회(?:$| ·)|심의 중/.test(status))return 'active';
 if(/가결|부결/.test(status))return 'done';
 if(!dated(c)||/조건부|연서|의견|논의|검토|추진|공고 원문 확인 중/.test(status))return 'pending';
 const cutoff=el('dates').dataset.asof+' '+rules.updated.slice(-5);
 return c.date<=cutoff?'unconfirmed':'planned'
}
const phaseNames={active:'진행 중',paused:'정회',planned:'개최 예정',done:'종료',pending:'추진 중',off:'무산·취소',unconfirmed:'개회 미확인'};
function scheduleScope(key,c){
 return key==='all'||areaMatch(key,c)||(key==='live'&&(c.rapidLive??liveNow(c.e)))||(key==='films'&&!!c.e)||(key==='pending'&&!dated(c))||dated(c)===key
}
function scheduleGroup(c){
 const day=dated(c),phase=phaseOf(c);
 if(phase==='active')return 0;
 if(!day)return 4;
 const asof=el('dates').dataset.asof;
 if(day<asof)return 3;
 if(day>asof||phase==='planned'||(phase==='pending'&&c.date>asof+' '+rules.updated.slice(-5)))return 2;
 return 1
}
function scheduleHeading(group,rows){
 if(group!==1)return ['진행 중','','개최 예정','지난 총회','일정 미정'][group];
 const today=new Date(Date.now()+9*3600000).toISOString().slice(0,10),asof=el('dates').dataset.asof;
 const statuses=new Set(rows.map(b=>{
  const c=sites[+b.dataset.site],phase=phaseOf(c);
  if(phase==='off')return /취소/.test(c.status)?'취소':'무산';
  return phase==='unconfirmed'?'미확인':phaseNames[phase]
 }));
 const labels=['종료','무산','취소','정회','미확인','추진 중'].filter(label=>statuses.has(label));
 return (asof===today?'오늘':dayName(asof))+' '+labels.join('·')
}
function refreshListing(){
 if(!el('listHeading')){limitCalendar();return}
 const k=selectedDay,stage=el('stageFilter').value,area=isArea(k);
 const list=el('calendarRows'),order=k==='all'?'grouped':'date';
 list.querySelectorAll('.scheduleGroup').forEach(h=>h.remove());
 const rows=Array.from(list.querySelectorAll('[data-site]'));
 if(list.dataset.order!==order){
  rows.sort((x,y)=>order==='grouped'?+x.dataset.rank- +y.dataset.rank:+x.dataset.chrono- +y.dataset.chrono);
  list.append(...rows);list.dataset.order=order
 }
 let n=0;
 const groups=new Map();
 for(const row of rows){
  const c=sites[+row.dataset.site];
  row.hidden=!scheduleScope(k,c)||!!stage&&phaseOf(c)!==stage;
  if(row.hidden)continue;
  n++;
  if(order==='grouped'){
   const group=+row.dataset.group;
   if(!groups.has(group))groups.set(group,[]);
   groups.get(group).push(row)
  }
 }
 for(const [group,members] of groups){
  const heading=document.createElement('h4');
  heading.className='scheduleGroup';
  heading.dataset.group=group;
  heading.innerHTML=esc(scheduleHeading(group,members))+'<span>'+members.length+'건</span>';
  members[0].before(heading)
 }
 const title=area?(areaLabels[k.slice(5)]||'전국'):dayKeys.includes(k)?dayName(k)+' '+weekday(k)+'요일':({all:'전체 현황',films:'중계 영상',pending:'날짜 미정',live:'생중계'})[k]||'전체';
 el('listHeading').innerHTML='<strong>'+esc(title)+'</strong><span>'+n+'건</span>';
 el('noSchedules').hidden=!!n;
 limitCalendar()
}
function briefStatus(c){
 const phase=phaseOf(c),r=resultData.get(c),parts=[];
 if(phase==='off')return /취소/.test(c.status)?'소집 취소':'개회 무산';
 if(phase==='paused')return '정회';
 if(phase==='unconfirmed')return '개회 미확인';
 if(phase==='planned')return '개최 예정';
 if(phase==='pending')return /조건부/.test(c.status)?'조건부 소집':'공고 확인 중';
 if(r?.att!=null)parts.push('출석 '+fmtNum(r.att)+'명');
 if(r?.sum&&r.result)parts.push(r.result+' · 찬성 '+r.ratio.toFixed(1)+'%');
 else if(phase==='active')parts.push(/개회 대기|성원 대기|출석 집계/.test(c.status)?'개회 대기':/정회|속개 예정/.test(c.status)?'정회':/^개회/.test(c.status)?'개회':'진행 중');
 else parts.push(/가결/.test(c.status)?'가결':/부결/.test(c.status)?'부결':'종료');
 return parts.join(' · ')
}
function prepareListing(){
 const asof=el('dates').dataset.asof,rows=Array.from(el('calendarRows').querySelectorAll('[data-site]'));
 const item=b=>sites[+b.dataset.site];
 const names=new Intl.Collator('ko',{numeric:true});
 const byTime=(a,b)=>{
  const x=item(a),y=item(b);
  return (x.date||'9999').localeCompare(y.date||'9999')||names.compare(locationName(x),locationName(y))||+a.dataset.site- +b.dataset.site
 };
 // Keep the original site IDs for shared URLs, videos and filters.
 rows.sort(byTime);
 rows.forEach((row,i)=>{row.dataset.chrono=i;row.dataset.group=scheduleGroup(item(row))});
 rows.sort((a,b)=>{
  const group=+a.dataset.group;
  return group- +b.dataset.group||(group===3?dated(item(b)).localeCompare(dated(item(a))):0)||+a.dataset.chrono- +b.dataset.chrono
 });
 for(const [rank,b] of rows.entries()){
  b.dataset.rank=rank;
  const c=item(b),phase=phaseOf(c),online=liveNow(c.e);
  if(dated(c)){
   const v=b.querySelector('.venue');
   const status=briefStatus(c),where=c.venue||'장소 미정';
   const secondary=phase==='paused'||phase==='planned'||phase==='pending'||phase==='unconfirmed'||phase==='off';
   const detail=secondary?where+(c.e?' · '+status:''):status;
   v.textContent=detail;
   if(!c.e)b.insertAdjacentHTML('beforeend','<span class="listedPhase '+phase+'">'+esc(phaseNames[phase])+'</span>');
   if(!secondary&&!c.e)v.textContent=resultData.get(c)?.sum||/가결|부결/.test(c.status)?status:where;
   if(online){
    b.classList.add('broadcasting');
    b.querySelector('.air').textContent='생중계'
   }
  }

 }
 const live=rows.filter(b=>liveNow(item(b).e)).sort(byTime);
 const upcoming=dayKeys.find(d=>d>asof);
 const dates=[asof,upcoming].filter(d=>d&&dayKeys.includes(d));
 const stamp=d=>Number(d.slice(5,7))+'.'+Number(d.slice(8))+' '+weekday(d);
 const choices=dates.map(d=>'<button type="button" data-jump-day="'+d+'">'+stamp(d)+' <b>'+sites.filter(c=>dated(c)===d).length+'건</b></button>');
 if(live.length)choices.unshift('<button type="button" data-jump-day="live" class="nowLive">생중계 <b>'+live.length+'건</b></button>');
 if(!choices.length)choices.push('<button type="button" data-jump-day="all">전체 일정 <b>'+sites.length+'건</b></button>');
 const folded=document.createElement('div');folded.className='foldedDates';
 folded.innerHTML=choices.join('');
 el('calendar').querySelector('.joint-folded').before(folded);
 folded.onclick=e=>{
  const b=e.target.closest('[data-jump-day]');if(!b)return;
  reveal('schedule');pickDay(b.dataset.jumpDay);
  el('stageFilter').focus({preventScroll:true});
  el('calendar').scrollIntoView({block:'start'})
 };
 // Keep both national events discoverable even when their rows fall below the fold.
 const visual=el('dates').querySelector('.scheduleVisual');
 const links=live.slice(0,5).map(b=>'<button type="button" data-watch-site="'+b.dataset.site+'" aria-haspopup="dialog">'+esc(locationName(item(b)))+'</button>');
 if(live.length>5)links.push('<button type="button" data-more-live>외 '+(live.length-5)+'곳</button>');
 if(live.length){
  const line=document.createElement('div');line.className='liveDirectory';
  line.innerHTML='<strong class="nowLive">생중계</strong><div>'+links.join('')+'</div>';
  line.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.hasAttribute('data-more-live'))pickDay('live');else showSite(+b.dataset.watchSite)
  };
  visual.prepend(line)
 }
}
function initExplore(){
 const dates=el('dates'),nav=el('overviewNav');
 nav.append(dates.querySelector('.switchTop'));
 const left=document.createElement('div'),right=document.createElement('div');
 left.className='scheduleVisual';right.className='listing';
 const tools=dates.querySelector('.calendarTools'),rail=el('dateRail'),notice=dates.querySelector('.joint-notice');
 const quick=tools.firstElementChild;
 left.append(rail,el('areaPanel'),quick,dates.querySelector('.youthNotice'),notice,el('areaResult'));
 quick.className='quickDates';
 left.insertAdjacentHTML('beforeend','<p class="dateHint">막대는 날짜별 총회 수입니다. 고려대 서울은 개회 시각, 나머지는 소집 시각을 표시합니다.</p>');
 tools.insertAdjacentHTML('afterbegin','<h3 id="listHeading"></h3><select id="stageFilter" aria-label="총회 진행 상태"><option value="">모든 상태</option>'+Object.entries(phaseNames).map(([k,t])=>'<option value="'+k+'">'+t+'</option>').join('')+'</select>');
 nav.querySelector('.switchTop').append(el('dateShare'),el('voteShare'));
 right.append(tools,el('calendarRows'),el('moreDates'));
 right.insertAdjacentHTML('beforeend','<p id="noSchedules" hidden>이 목록에 해당 상태의 총회가 없습니다. <button id="resetPhase" type="button">모든 상태 보기</button></p>');
 dates.append(left,right);
 el('stageFilter').onchange=refreshListing;
 prepareListing();
 el('resetPhase').onclick=()=>{el('stageFilter').value='';refreshListing();el('stageFilter').focus({preventScroll:true})};
 pickDay(selectedDay);
 el('finishPick').onclick=closePicker;
 document.addEventListener('click',e=>{if(!e.composedPath().some(n=>n===el('schoolPick')||n===el('chosenSchools')))el('schoolPick').open=false});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&el('schoolPick').open)closePicker()});
 document.querySelectorAll('.primaryNav a').forEach(a=>a.onclick=e=>{
  if(location.hash===a.hash){e.preventDefault();openCampus()}
 });
}
function closePicker(){
 const box=el('schoolPick');box.open=false;box.querySelector('summary').focus({preventScroll:true})
}
function updatePicker(){
 const multi=tab===1,allSchools=chosen.length===ready.length;
 const picker=el('schoolPick');
 picker.querySelector('summary').textContent=multi?'비교 학교 선택':allSchools?'전체 학교':labels[chosen[0]];
 picker.querySelector('.pickerTop strong').textContent=multi?'비교할 학교를 선택하세요':'학교 선택';
 el('chosenSchools').innerHTML=allSchools?'':chosen.map(i=>'<button type="button" data-school="'+(multi?i:-1)+'" aria-label="'+esc(labels[i])+' 선택 해제">'+esc(labels[i])+' ×</button>').join('')+(chosen.length>1?'<button data-school="-1">초기화</button>':'');
 el('archive').dataset.tab=tab;
}
function siteContent(c,s,n){
 const r=resultData.get(c),phase=phaseOf(c),live=phase==='active';
 const at=c.date?(c.openTime?'개회 ':'소집 ')+c.date:'일시 미정';
 const info='<p class="siteInfo"><strong>'+esc(c.status)+'</strong><span>'+esc(c.resumeAt?'첫 '+at:at)+'</span><span>'+esc(c.venue||'')+'</span></p>';
 const facts=[];
 if(r){
  facts.push(['개회 정족수',fmtNum(r.need)+'명'],['출석',r.att==null?'미확인':fmtNum(r.att)+'명']);
  if(r.sum)facts.push(['찬성률',r.ratio.toFixed(1)+'%'],['표결 결과',r.result||'확인 중'])
 }
 const basis=[];
 if(r?.when&&r.att!=null)basis.push('출석 집계　'+r.when);
 if(r?.sum)basis.push('찬성률　전체 '+fmtNum(r.sum)+'표 기준');
 const stats=facts.length?'<div class="facts'+(facts.length===2?' pair':'')+'">'+facts.map(([l,v])=>'<div><small>'+esc(l)+'</small><b>'+esc(v)+'</b></div>').join('')+(basis.length?'<p class="factBasis">'+basis.map(l=>'<span>'+esc(l)+'</span>').join('')+'</p>':'')+'</div>':'';
 const motions=(c.results||[]).map(([name,val,t],i)=>{
  const m=c.motions[i];
  const mark=m.label||m.number+'호';
  return '<div class="motion"><strong>'+esc(mark)+'</strong><div>'+esc(name)+'<span class="voteLine">'+esc(val)+(t!=null&&s?watchLink(m.video?{video:m.video}:s,t,'표결 영상','jumpTo'):c.voteUrl?'<a class="jump" target="_blank" rel="noopener" href="'+esc(c.voteUrl)+'">근거 ↗</a>':'')+'</span></div></div>'
 }).join('');
 const agenda=c.agenda&&!motions?'<p>'+esc(c.agenda)+'</p>':'';
 const video=s?meeting(c):'';
 const nr=s?recordSets[labels.indexOf(label(s))].length:0;
 const links=nr?'<div class="flex primaryLinks"><button data-archive="'+esc(s.key)+'" class="cta">전체 기록 '+nr+'건 보기</button>'+(n?'<button data-schoolonly="'+labels.indexOf(label(s))+'" class="cta">자유발언 '+n+'건 분석</button>':'')+'</div>':'';
 const notes=(c.note?'<p>'+esc(c.note)+'</p>':'')+(c.priorProceedings?'<details><summary>첫 총회와 새벽 회의 경과</summary><p>'+esc(c.priorProceedings)+'</p></details>':'')+(s&&c.followup?'<p>'+esc(c.followup[1])+'　'+(c.followup[0]==null?link(s,0,c.followup[2]||'정회 안내'):watchLink(s,c.followup[0],c.followup[2]||'정회 안내'))+'</p>':'')+(s&&s.coverage?'<p>'+esc(s.coverage)+'</p>':'');
 const sources='<div class="flex secondaryLinks">'+(!s&&c.campus==='다빈치'?'<a class="small" target="_blank" rel="noopener" href="https://www.youtube.com/channel/UCp68vyoLh_kDvADmGwX-IuA/streams">UBS 공개 중계 목록 ↗</a>':'')+scheduleLinks(c)+'</div>';
 return info+stats+(live?video+links+motions+agenda:motions+agenda+video+links)+(s?pressResults("","",s):"")+(notes&&(s||motions)?'<details class="proceedings"><summary>의사진행과 집계 경과</summary>'+notes+'</details>':notes)+sources
}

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

const siteDialog=el('siteDialog'),dated=c=>c.date?.slice(0,10)||'',dayKeys=[...new Set(sites.map(dated).filter(Boolean))];
const dayName=d=>Number(d.slice(5,7))+'월 '+Number(d.slice(8))+'일';
const weekday=d=>'일월화수목금토'[new Date(d+'T12:00:00').getDay()];
let selectedDay='',currentSite=null;
function streamLabel(s,full=false){
 if(s.defaultVideo&&s.additional?.some(v=>v.stream==='live'))return '생중계';
 if(s.preview)return '사전 영상';
 if(!s.broadcast)return '중계';
 const when=s.broadcast.slice(11,16);
 if(s.stream==='replay')return '다시보기';
 if(s.stream==='scheduled'&&Date.now()<Date.parse(s.broadcast))return full?when+' 중계 예정':'중계 예정';
 if(s.stream==='live'&&new Date(Date.now()+9*3600000).toISOString().slice(0,10)===s.broadcast.slice(0,10))return full?when+' 중계 시작':'생중계';
 return '중계 영상'
}
const onAir=s=>['scheduled','live'].includes(s.stream);
const liveNow=s=>Boolean(s && [s,...(s.additional||[])].some(v=>v.stream==='live'));
function calendar(){
 el('calendarTitle').textContent='전국 학생총회 현황';
 const dates=el('dates'),asof=rules.updated.split('. ').slice(0,3).join('-');
 dates.dataset.asof=asof;
 const checked=el('calendar').querySelector('.scheduleHead small');
 if(checked)checked.textContent=rules.updated.slice(6)+' 기준';
 if(checked)checked.insertAdjacentHTML('afterend','<small class="foldHint">일정 · 지역 · 출석 · 표결</small>');
 const pending=sites.filter(c=>!dated(c)).length,films=sites.filter(c=>c.e).length,online=sites.filter(c=>liveNow(c.e)).length;
 const peak=Math.max(1,...dayKeys.map(d=>sites.filter(c=>dated(c)===d).length));
 const nav=dayKeys.map((d,j)=>{
  const cs=sites.filter(c=>dated(c)===d);
  const label=Number(d.slice(-2));
  const date=Number(d.slice(5,7))+'.'+label;
  const showMonth=(!j||dayKeys[j-1].slice(0,7)!==d.slice(0,7));
  return '<button data-day="'+d+'"'+(showMonth?' class="monthStart"':'')+(d===asof?' data-asof="true"':'')+' aria-label="'+esc(date+' '+weekday(d)+'요일 학생총회 '+cs.length+'건'+(d===rally.date?' 및 전국 대학생 총궐기':d===youthEvent.date?' 및 '+youthEvent.title:''))+'"><span class="graphCount">'+cs.length+'건'+(d===rally.date?rallyFlag:d===youthEvent.date?rallyFlag.replace('jointFlag','jointFlag youthFlag'):'')+'</span><i style="height:'+((cs.length/peak)*62)+'px"></i><span class="graphDay"><span class="graphMonth">'+Number(d.slice(5,7))+'.</span>'+label+'</span><small>'+weekday(d)+'</small></button>'
 }).join('');
 const index=sites.map((c,i)=>[locationName(c),i]).sort((a,b)=>a[0].localeCompare(b[0],'ko'));
 dates.innerHTML='<div id="dateRail" aria-label="날짜별 총회 건수"  role="group">'+nav+'</div>'+
 '<div class="calendarTools"><div role="group" aria-label="일정 보기"><button data-day="all">전체 보기</button>'+(online?'<button data-day="live">생중계 '+online+'</button>':'')+(films?'<button data-day="films">중계 영상 '+films+'</button>':'')+(pending?'<button data-day="pending">날짜 미정 '+pending+'</button>':'')+'</div>'+
 '<select id="findCampus" aria-label="학교 찾기"><option value="">학교 찾기</option>'+index.map(([n,i])=>'<option value="'+i+'">'+esc(n)+'</option>').join('')+'</select><span id="dateShare"></span></div>'+
 '<div id="calendarRows" aria-live="polite">'+sites.map((c,i)=>{
  const d=dated(c),n=c.e?recordSets[labels.indexOf(label(c.e))].length:0,clock=c.date?.slice(11)||'';
  const film=c.e?'<span class="air">▶ '+(liveNow(c.e)?'생중계':n?'기록 '+n+'건':streamLabel(c.e))+'</span>':'';
  return '<button type="button" data-site="'+i+'" aria-haspopup="dialog" aria-controls="siteDialog" aria-expanded="false">'+
   '<span class="when">'+(d?'<small>'+esc(dayName(d))+' '+weekday(d)+'</small>'+esc(clock):esc(stage(c)))+'</span><span class="campus">'+schoolMark(c.name,'timetable')+esc(locationName(c))+'</span>'+
   '<span class="venue">'+esc(liveNow(c.e)&&/속개|재개|성원 대기/.test(c.status)?c.status:d?((/조건부|연서/.test(c.status)?c.status+' · ':'')+(c.venue||'장소 미정')):c.status==='연서명 소식'?'외부 집계 · 공고 미확인':stage(c)===c.status?'':c.status)+(n&&liveNow(c.e)?' · 기록 '+n+'건':'')+'</span>'+film+'</button>'
 }).join('')+'</div>';
 mountRally();installAreas();installListToggle();
 dates.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>pickDay(b.dataset.day===selectedDay&&['live','films','pending'].includes(selectedDay)?'all':b.dataset.day));
 el('findCampus').onchange=e=>{if(e.target.value!==''){const i=+e.target.value;e.target.value='';showSite(i)}};
 pickDay('all')
}
function pickDay(key){
 if(el('stageFilter'))el('stageFilter').value='';
 selectedDay=key;syncRally(key);updateArea(key);shareCalendar();
 const dates=el('dates');
 dates.querySelectorAll('[data-day]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.day===key));
 const active=dates.querySelector('#dateRail [aria-pressed=true]'),rail=el('dateRail');
 if(active&&rail.scrollWidth>rail.clientWidth){
  const rect=active.getBoundingClientRect(),bounds=rail.getBoundingClientRect();
  if(rect.left<bounds.left||rect.right>bounds.right)rail.scrollLeft+=rect.left-bounds.left-(rail.clientWidth-active.offsetWidth)/2
 }
 if(!el('listHeading'))dates.querySelectorAll('[data-site]').forEach(b=>b.hidden=!scheduleScope(key,sites[+b.dataset.site]));
 el('calendarRows').classList.toggle('oneDay',dayKeys.includes(key));refreshListing();
}
function sourcesFor(s){return [s,...(s.additional||[])]}
function playMeeting(id,t=0,play=false){
 const s=currentSite.e,v=sourcesFor(s).find(v=>v.video===id);
 const holder=el('meetingPlayer'),title=locationName(currentSite)+' 학생총회 · '+v.source;
 const choose=el('pickSource');if(choose){choose.value=id;choose.title=v.source}
 holder.innerHTML=frame(id,onAir(v)&&!t?null:t,title,play);
 el('meetingLink').href='https://www.youtube.com/watch?v='+id+(t?'&t='+Math.floor(t)+'s':'');
 el('detail').querySelectorAll('[data-watch]').forEach(a=>a.classList.toggle('listening',a.dataset.watch===id&&+a.dataset.sec===t));
 if(play)holder.scrollIntoView({block:'center',behavior:'instant'})
}
function meeting(c){
 const s=c.e,rows=eventRows(s),sources=sourcesFor(s);
 const pick=sources.length===1?'<span>'+esc(s.source)+'</span>':'<select id="pickSource" aria-label="중계 영상 선택">'+sources.map(v=>'<option value="'+esc(v.video)+'">'+esc(v.source)+(v.stream==='live'?' · 생중계':v.stream==='scheduled'?' · 방송 대기':v.stream==='unavailable'?' · 재생 불가':' · 다시보기')+'</option>').join('')+'</select>';
 const jump=(t,name)=>t!=null?watchLink(s,t,name,'jumpTo'):'';
 return '<div class="meeting"><div id="meetingPlayer"></div><div class="playerFoot">'+pick+'<a id="meetingLink" target="_blank" rel="noopener">YouTube에서 보기 ↗</a></div>'+
 (onAir(s)&&!c.opening&&!rows.length?'':'<div class="seekRow">'+(onAir(s)?'':jump(0,'처음부터'))+(rows.length?jump(rows[0].start,'첫 자유발언'):'')+jump(c.openTime??c.opening,'개회')+(c.motions||[]).map(m=>m.time==null?'':watchLink(m.video?{video:m.video}:s,m.time,(m.label||m.number+'호')+' 표결','jumpTo')).join('')+jump(c.resume,'속개')+'</div>')+'</div>'
}
function leaveSite(){
 if(siteDialog.open)siteDialog.close();
 el('detail').replaceChildren();
 document.querySelectorAll('[data-site][aria-expanded=true]').forEach(b=>b.setAttribute('aria-expanded','false'))
}
siteDialog.addEventListener('close',()=>{if(!siteDialog.open)leaveSite()});
siteDialog.addEventListener('click',e=>{if(e.target===siteDialog){const r=siteDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)leaveSite()}});
function showSite(i){
 const box=el('detail'),c=sites[i],s=c?.e;
 if(!c){leaveSite();return}
 playerStop();currentSite=c;
 document.querySelectorAll('[data-site]').forEach(b=>b.setAttribute('aria-expanded',+b.dataset.site===i));
 const n=s?eventRows(s).length:0;
 el('siteTitle').textContent=c.heading||c.name+(c.campus?' '+c.campus+'캠퍼스':'');
 el('siteTitle').insertAdjacentHTML('afterbegin',schoolMark(c.name,'school'));
 box.innerHTML=siteContent(c,s,n);
 if(!siteDialog.open)siteDialog.showModal();shareSiteDialog();document.dispatchEvent(new Event('assembly-open'));
 siteDialog.scrollTop=0;
 if(s){playMeeting(s.defaultVideo||s.video);if(el('pickSource'))el('pickSource').onchange=e=>playMeeting(e.target.value)}
}
// Display complete rows in the document flow, including the joint event.
function installListToggle(){
 const list=el('calendarRows');
 list.insertAdjacentHTML('afterend','<button type="button" id="moreDates" aria-controls="calendarRows" hidden></button>');
 el('moreDates').onclick=()=>{
  const wasOpen=el('moreDates').getAttribute('aria-expanded')==='true';
  limitCalendar(!wasOpen);
  if(wasOpen)list.scrollIntoView({block:'start'})
 }
}
function limitCalendar(expanded=false){
 const list=el('calendarRows'),more=el('moreDates');
 const rows=Array.from(list.children).filter(b=>!b.hidden);
 const campusCount=rows.filter(b=>b.hasAttribute('data-site')).length;
 const compact=campusCount>6;
 let n=0;
 for(const b of rows){
  b.classList.toggle('afterFold',compact&&!expanded&&n>=6);
  if(b.hasAttribute('data-site'))n++
 }
 more.hidden=!compact;
 more.setAttribute('aria-expanded',String(expanded&&compact));
 more.textContent=expanded?'목록 접기 ↑':(campusCount-6)+'건 더 보기 ↓';
}

function attendance(){
 const {regional}=rules.campusStatus;
 const save=document.createElement('button');
 save.type='button';save.id='scheduleSave';save.className='plain small';
 save.textContent='전국 현황 CSV 저장';el('calendar').append(save);
 save.onclick=()=>downloadCSV([['학교','캠퍼스','권역','지역거점국립대','일시(한국 시간)','장소','상태','비고','일정 근거','영상','표결 보도','개회 정족수(명)','출석(명)','집계 시점','표결 안건','결과','총투표(표)','찬성','반대','기권','무효','찬성률(%)','집계 근거'],...sites.map(c=>{
 const r=resultData.get(c)||{};
 return [c.name,c.campus,areaLabels[regionFor(c)],regional.includes(c.name)?'해당':'',c.date||'',c.venue||'',c.status,c.note||'',c.sourceUrl,c.e?.defaultVideo?'https://www.youtube.com/watch?v='+c.e.defaultVideo:c.url||'',c.voteUrl||'',r.need??'',r.att??'',r.when||'',r.sum?r.main:'',r.result||'',r.sum??'',r.yes??'',r.no??'',r.pass??'',r.bad??'',r.sum?r.ratio.toFixed(1):'',r.source?r.source:c.voteUrl||c.sourceUrl||'']
 })],5,'전국현황')
}
function mediaLinks(s){
 return [s,...(s.additional||[])].map(video=>link(video,0,video.source+' ↗')).join(' ')
}
function scheduleLinks(c){
 const ref=(url,title)=>'<a class="small" target="_blank" rel="noopener" href="'+esc(url)+'">'+title+' ↗</a>';
 return (c.sourceUrl?ref(c.sourceUrl,c.copy?'소집 공고 사본':c.date?'일정 출처':'출처'):'')+(c.extraUrl?ref(c.extraUrl,esc(c.extraTitle)):'')+(c.orderUrl?ref(c.orderUrl,'진행 안내'):'')+(c.noticeUrl?ref(c.noticeUrl,esc(c.noticeTitle)):'')+(c.quorumUrl?ref(c.quorumUrl,'개회 정족수 안내'):'')+(c.statusUrl?ref(c.statusUrl,'개의 보도'):'')+(c.resumeReport?ref(c.resumeReport.source,esc(c.resumeReport.title)):'')+(c.progressUrl?ref(c.progressUrl,esc(c.progressTitle)):'')+(c.recessUrl?ref(c.recessUrl,'정족수 미달과 정회 안내'):'')+(c.minutesUrl?ref(c.minutesUrl,'회의록 공개 요청'):'')+(c.minutesReplyUrl?ref(c.minutesReplyUrl,'중앙운영위원 답변'):'')+(c.voteUrl?ref(c.voteUrl,'표결 보도'):'')+(c.resolutionUrl?ref(c.resolutionUrl,'총학생회 공개 결의문'):'')
}
let focusTheme='',focusWord='',compareKind=2,wordKind=0;
const rowKey=r=>r.s+'-'+r.id;
const displayNumber=r=>/^F\d+$/.test(r.id)?('F'+String(eventRows(byId[r.s]).findIndex(v=>v.id===r.id)+1).padStart(2,'0')):r.id;
const ordinal=r=>r.kind?floorTitle(r):displayNumber(r)==='F01'?'첫 번째 발언':/^F\d+$/.test(r.id)?Number(displayNumber(r).slice(1))+'번째 발언':esc(r.id);
const axisNames=['무엇을 말했나','어떻게 말했나'];
const byAxis=(r,i)=>Object.keys(rules.axes[i]).filter(w=>tagged(r,w));
const axesBar=rows=>{
 const other=rows.filter(r=>!byAxis(r,axis).length).length;
 return '<div class="axis" role="group" aria-label="발언 분류">'+axisNames.map((v,i)=>'<button data-axis="'+i+'" aria-pressed="'+(axis===i)+'">'+v+'</button>').join('')+'</div>'+
 '<p class="hint">'+(axis?'경험을 들려주거나 참여를 부탁하는 등 말하는 방식에 따라 나눴다. ':'')+'한 발언을 여러 항목에 넣어 비율의 합이 100%를 넘을 수 있다.'+(other?' 미분류 '+other+'건도 전체에 포함했다.':'')+'</p>'+
 '<details class="criteria"><summary>분류 기준 보기</summary><dl>'+Object.entries(rules.axes[axis]).map(([w,d])=>'<dt>'+w+'</dt><dd>'+d+'</dd>').join('')+'</dl></details>'
};
function sample(rows){
 return chosen.slice().sort((a,b)=>a-b).flatMap(i=>rows.filter(r=>group(r)===labels[i]).slice(0,chosen.length===1?3:1))
}
const sampling=()=>chosen.length===1?'발언 순서대로 최대 3건을 소개합니다.':'학교마다 이 이야기가 처음 나온 대목입니다.';
function fixes(r,at=null){
 const rows=r.fixes.filter(([t])=>at===null||t===at);
 const uniq=rows.filter((v,i)=>rows.findIndex(u=>String(u)===String(v))===i);
 return rows.length?'<div class="fix">'+uniq.map(([t,x,y,z])=>{const n=rows.filter(v=>v[0]===t&&v[1]===x).length;return transcriptLink(byId[r.s],r,t)+' ‘'+esc(x)+'’ → ‘'+esc(y)+'’ <small>'+z+(n>1?' · '+n+'회':'')+'</small>'}).join('<br>')+'</div>':''
}
// Only reviewed public images and their layout coordinates enter the app.
const schoolMarks={"DGIST":["school-dgist-b0ef8f9877f8.webp",false],"GIST":["school-gist-88ecc289c907.webp",false],"KAIST":["school-kaist-bc10aef36522.webp",false],"UNIST":["school-unist-38f7f5004c65.webp",true],"가야대":["school-kaya-0ce0e5c048be.webp",true,[16,102,53,51]],"가천대":["school-gachon-2d9ebddd3b28.webp",true,[16,101,70,54]],"가톨릭대":["school-catholic-7745c5bcf150.webp",true,[16,102,71,52]],"감리교신학대":["school-mtu-f52bb1623ffe.webp",true,[16,102,52,51]],"강남대":["school-kangnam-b00c9bc3d0ca.webp",false],"강서대":["school-gangseo-5c223a8db023.webp",false],"강원대":["school-kangwon-01081099aa5a.webp",true,[16,105,89,36]],"건국대":["school-konkuk-9d08144d416c.webp",true],"건양대":["school-konyang-0cadf710ea37.webp",true],"경기대":["school-kyonggi-407fab82adf2.webp",true,[16,94,98,67]],"경남대":["school-kyungnam-55a40fd93ec6.webp",true,[16,97,51,62]],"경북대":["school-knu-4e3d99b4e072.webp",false],"경상국립대":["school-gnu-5ccc3cfff75c.webp",true,[16,101,55,53]],"경성대":["school-ks-5a0264ffb8b9.webp",true,[16,92,71,72]],"경운대":["school-ikw-4d3a456c6006.webp",false],"경인교대":["school-ginue-845d7af95134.webp",true,[16,104,49,48]],"경일대":["school-kiu-c3444bf79d74.webp",false],"경희대":["school-khu-75022b47f139.webp",true,[16,101,83,54]],"계명대":["school-kmu-65228a9efbe5.webp",false],"고려대":["school-korea-4ad77bf2b3d3.webp",false],"고신대":["school-kosin-c92e0fc04d89.webp",true,[16,97,63,62]],"광운대":["school-kw-b9c21385f068.webp",false],"광주교대":["school-gnue-cdfb980f61d0.webp",true,[16,105,46,45]],"광주대":["school-gwangju-307171ae78d7.webp",false],"국립경국대":["school-gknu-d8c58726171f.webp",true,[16,108,75,39]],"국립공주대":["school-kongju-f1e71ccce3cf.webp",false],"국립군산대":["school-kunsan-8f4ff7d87b0c.webp",true,[16,102,53,52]],"국립금오공대":["school-kumoh-186063ada878.webp",true,[16,113,89,30]],"국립목포대":["school-mokpo-ae288e8e0b84.webp",true,[16,112,44,31]],"국립목포해양대":["school-mmu-faf394c2d53c.webp",true,[16,110,36,36]],"국립부경대":["school-pknu-f2b726ac66c0.webp",true,[16,105,58,46]],"국립순천대":["school-scnu-7610e048215b.webp",true,[16,100,48,55]],"국립창원대":["school-changwon-b7cdf0a56fe1.webp",false],"국립한국해양대":["school-kmou-137895eb9305.webp",true,[16,104,49,48]],"국립한밭대":["school-hanbat-402945e76aa6.webp",true,[16,104,48,48]],"국민대":["school-kookmin-6a0554057f9a.webp",true,[16,94,70,67]],"김천대":["school-gimcheon-5933d5c40bc7.webp",false],"남서울대":["school-nsu-982546047c77.webp",true,[16,98,61,60]],"단국대":["school-dankook-ca70438831a2.webp",false],"대구가톨릭대":["school-cu-efd363e4dbb9.webp",true,[16,112,91,31]],"대구교대":["school-dnue-85eb8f898b6e.webp",true,[16,100,61,56]],"대구대":["school-daegu-002d7242349a.webp",true,[16,95,67,65]],"대구보건대":["school-dhc-3e82e1c9c22c.webp",true,[16,107,55,41]],"대구한의대":["school-dhu-101d941864d5.webp",false],"대림대":["school-daelim-37ce73f1d278.webp",true,[16,95,67,66]],"대전대":["school-dju-37d17486c586.webp",true,[16,100,71,55]],"대진대":["school-daejin-67094c052636.webp",true,[16,103,51,50]],"덕성여대":["school-duksung-2c4dd960054b.webp",true,[16,102,52,51]],"동국대":["school-dongguk-2954b4980689.webp",true,[165,93,75,69]],"동덕여대":["school-dongduk-c0898d6ae9d6.webp",false],"동명대":["school-tu-24b56a39b881.webp",false],"동서대":["school-dongseo-9368fdf45245.webp",true,[16,106,99,44]],"동아대":["school-donga-c6095da028fb.webp",false],"동아방송예술대":["school-dima-2c6580f64fef.webp",true,[16,112,101,32]],"동양미래대":["school-dongyang-feb324a7f91a.webp",true,[16,109,62,37]],"동의대":["school-deu-e36891fc0484.webp",false],"두원공대":["school-doowon-a4c0ad1073bb.webp",false],"명지대":["school-mju-3cc58ebcfda6.webp",false],"명지전문대학":["school-mjc-6e2e8924f653.webp",true,[16,102,50,51]],"목원대":["school-mokwon-0f156be97734.webp",true,[16,100,47,55]],"배재대":["school-pcu-7379b518a318.webp",true,[16,98,48,59]],"부산가톨릭대":["school-cup-e2eae84177c2.webp",true],"부산교대":["school-bnue-da3bbd50b311.webp",true],"부산대":["school-pusan-4855d382f4e5.webp",false],"부산외대":["school-bufs-5d58afd13fcc.webp",false],"부산장신대":["school-bpu-b9186eef7f24.webp",true,[16,99,59,57]],"삼육대":["school-syu-d0f990964847.webp",true,[16,101,54,54]],"상명대":["school-smu-f8442d0bf862.webp",true,[16,96,48,64]],"서강대":["school-sogang-8eebdc3a1975.webp",false],"서경대":["school-skuniv-8a0baa107257.webp",false],"서울과학기술대":["school-seoultech-e75cc28be503.webp",false],"서울교대":["school-snue-6e4e43a26abc.webp",false],"서울대":["school-snu-b7fcbf518a95.webp",false],"서울시립대":["school-uos-e7cd06b16dd5.webp",false],"서울신학대":["school-stu-43cc8e5d1c52.webp",true,[16,105,47,46]],"서울여대":["school-swu-5515db207cae.webp",false],"서울예대":["school-seoularts-d4c083983f16.webp",false],"서원대":["school-seowon-d0d0712f0d0c.webp",false],"서일대":["school-seoil-f68d86d46d2a.webp",false],"서정대":["school-seojeong-9d47b04eb30e.webp",true,[16,94,95,67]],"선문대":["school-sunmoon-1d5d3a923a7b.webp",false],"성결대":["school-sungkyul-7ac2ae3758e8.webp",true,[16,101,54,53]],"성공회대":["school-skhu-3df194601b53.webp",false],"성균관대":["school-skku-17d955873095.webp",true,[16,101,46,53]],"성신여대":["school-sungshin-7d8f31d15286.webp",true,[16,104,47,47]],"세명대":["school-semyung-a9c3ce359524.webp",false],"세종대":["school-sejong-3e3561500df8.webp",false],"수원대":["school-suwon-04e08e56ef17.webp",true,[16,80,79,95]],"숙명여대":["school-sookmyung-7dc0424fbff9.webp",false],"순천향대":["school-sch-441d91a2838d.webp",false],"숭실대":["school-ssu-2a4ff13a7ba0.webp",true],"숭의여대":["school-sewu-4ef90e35402d.webp",true,[16,107,44,42]],"신라대":["school-silla-2bf58e31746c.webp",false],"신한대":["school-shinhan-9ea983c527e2.webp",true,[16,101,55,54]],"아주대":["school-ajou-07497e596ddc.webp",true,[16,99,59,58]],"안양대":["school-anyang-bb2c317b0035.webp",true,[16,86,62,84]],"연세대":["school-yonsei-39a1f2e1fe22.webp",false],"영남대":["school-yu-6fcbea1b20c9.webp",true,[16,106,83,43]],"영산대":["school-ysu-f6d11137d029.webp",true,[16,99,124,57]],"용인대":["school-yongin-3bbb14765e0d.webp",true,[16,112,40,31]],"우석대":["school-woosuk-05f067a2c33c.webp",false],"우송대":["school-wsu-6a1897f54707.webp",true,[16,110,78,35]],"울산대":["school-ulsan-0513a2e92482.webp",true,[16,109,66,40]],"원광대":["school-wku-2155c87a043c.webp",false],"을지대":["school-eulji-4630dda3c026.webp",true,[16,102,52,51]],"이화여대":["school-ewha-6397f9d962a6.webp",false],"인제대":["school-inje-281427d0ae73.webp",true,[16,95,67,65]],"인천가톨릭대":["school-iccu-3e7cf9483957.webp",true,[16,109,39,38]],"인천대":["school-inu-4217bd0475f0.webp",false],"인하공업전문대학":["school-inhatc-ae13cdfe74ee.webp",true,[16,109,37,37]],"인하대":["school-inha-39071c7f9caa.webp",false],"장신대":["school-puts-4aa47b15551b.webp",true,[16,110,36,35]],"전남대":["school-jnu-176f51aa0184.webp",true,[16,104,51,48]],"전북대":["school-jbnu-418ca21787fd.webp",true,[16,101,35,54]],"전주대":["school-jj-44ffa84aa02c.webp",true,[195,73,45,86]],"제주대":["school-jejunu-3b8589a766f3.webp",false],"조선대":["school-chosun-de4b2b7b204d.webp",true,[16,100,55,55]],"중앙대":["school-cau-f3ae8c348411.webp",false],"중원대":["school-jwu-27289a417c28.webp",false],"진주교대":["school-cue-c21f43c33b81.webp",true,[16,104,59,47]],"차의과학대":["school-cha-349ed9ac8ce7.webp",true,[16,106,44,44]],"청운대":["school-chungwoon-172a7972db51.webp",true,[16,98,74,60]],"청주교대":["school-cje-41b09c02826e.webp",false],"총신대":["school-csu-bcc25f5475a0.webp",false],"충남대":["school-cnu-dd928bc2048b.webp",true,[16,106,45,43]],"충북대":["school-chungbuk-9d6d1a65698f.webp",false],"평택대":["school-ptu-8ddf2710084b.webp",true,[16,99,60,58]],"포스텍":["school-postech-98bd60d98a4b.webp",true],"한경국립대":["school-hknu-b508793771aa.webp",false],"한국공학대":["school-tukorea-9da082b43995.webp",true,[16,103,44,49]],"한국교원대":["school-knue-38977a4ff664.webp",false],"한국교통대":["school-ut-45b39197379e.webp",true,[16,104,50,48]],"한국기술교육대":["school-koreatech-c87c705a0989.webp",true,[16,112,28,39]],"한국성서대":["school-bible-9eab2a553d49.webp",false],"한국외대":["school-hufs-a9a099977a18.webp",false],"한국전통문화대":["school-knuh-9de919010acb.webp",false],"한국항공대":["school-kau-a1a1005b313f.webp",false],"한남대":["school-hannam-dd8900f6edf3.webp",true,[16,93,52,70]],"한동대":["school-handong-418073b7d23f.webp",false],"한림대":["school-hallym-c3fb514cbf61.webp",false],"한서대":["school-hanseo-62497df8353c.webp",false],"한성대":["school-hansung-381921e0e773.webp",true,[16,108,84,39]],"한세대":["school-hansei-cc2c37096319.webp",true,[16,97,63,62]],"한신대":["school-hs-5cbe034b05b4.webp",true,[16,105,46,45]],"한양대":["school-hanyang-2df8fbc0d743.webp",false],"한예종":["school-karts-7bb701f24133.webp",true],"협성대":["school-uhs-3f7cddedddcc.webp",true,[16,95,65,65]],"호남대":["school-honam-6063ab859396.webp",false],"호서대":["school-hoseo-2de178b302dd.webp",true,[16,102,53,52]],"홍익대":["school-hongik-caea9f4a50a2.webp",true,[16,114,56,28]]};
function schoolMark(name,place){
 const mark=schoolMarks[name];
 if(!mark)return '';
 const [file,wide,box]=mark;
 const lazy=['byline','timetable','column'].includes(place)?' loading="lazy"':'';
 const attrs=' alt="" aria-hidden="true" src="media/'+file+'" decoding="async"'+lazy;
 const cls='schoolMark mark-'+place;
 if(!box)return '<img class="'+cls+(wide?' mark-wide':'')+'"'+attrs+' onerror="this.hidden=true">';
 // Isolate the emblem within a horizontal signature, preserving its proportions.
 const [x,y,w,h]=box,side=Math.max(w,h)/.9;
 const pct=n=>(n*100).toFixed(3)+'%';
 const clip=[y,256-x-w,256-y-h,x].map(n=>pct(n/256)).join(' ');
 const style='width:'+pct(256/side)+';left:'+pct(.5-(x+w/2)/side)+';top:'+pct(.5-(y+h/2)/side)+';clip-path:inset('+clip+')';
 return '<span class="'+cls+' mark-symbol" aria-hidden="true"><span class="mark-window"><img class="schoolMark mark-art"'+attrs+' style="'+style+'" onerror="this.closest(\'.mark-symbol\').hidden=true"></span></span>'
}
function markSpeechTitle(heading,r){
 heading.insertAdjacentHTML('beforeend',schoolMark(byId[r.s].name,'water'))
}

const rallyVideos={
  "main": {
    "video": "5aCQTV3MoW0",
    "source": "KBS"
  },
  "march": {
    "video": "4o5lqGeLAmg",
    "source": "채널A"
  },
  "hufs": {
    "video": "SMg1alPK0gc",
    "event": "hufs-20261223",
    "notice": 21690,
    "result": 24505
  },
  "hanyang": {
    "video": "neR4FUtqXSs",
    "event": "hanyang-20261223",
    "notice": 30734
  }
};
const rallyRecords=[
  {
    "key": "rally-5",
    "school": "",
    "who": "KBS 보도 · 집회와 대학별 총회 예고",
    "start": 5,
    "end": 24,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5,
        "조희대 대법원장 탄핵소추에 반발하는 전국 20여 개 대학의 총학생회가 오늘 오후 서울 신촌에서 대규모 집회를 엽니다."
      ],
      [
        13,
        "저녁에는 여의도 국회의사당 앞으로 옮겨 집회를 이어가기로 했는데"
      ],
      [
        17,
        "이와 별개로 오늘도 전국 주요 대학에선 학생들의 총회가 이어질 예정입니다."
      ],
      [
        22,
        "황현규 기자의 보도입니다."
      ]
    ]
  },
  {
    "key": "rally-26",
    "school": "",
    "who": "KBS 보도 · 신촌 집회와 여의도 행진 계획",
    "start": 26,
    "end": 94,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        26,
        "오늘 오후 5시부터 조희대 대법원장 탄핵소추를 규탄하는 대학생들이 서울"
      ],
      [
        32,
        "신촌 차 없는 거리에 모여 대학생 총궐기 대회를 엽니다."
      ],
      [
        35,
        "총궐기 대회는 서울대와 고려대, 연세대, 부산대 등 전국 24개 대학 총학생회가 참여하기로 했습니다."
      ],
      [
        44,
        "공동 시국선언문엔 이보다 많은 32개 대학 총학생회가 이름을 올렸습니다."
      ],
      [
        48,
        "대학생들은 신촌에서 공동 시국선언문을 낭독한 뒤 저녁 8시부터 1시간 반 동안 서강대교를 건너 여의도 국회 앞까지 행진합니다."
      ],
      [
        60,
        "국회 앞에서도 각 대학 총학생회 대표들이 입장문을 발표하는 등 집회를 이어갈 예정입니다."
      ],
      [
        65,
        "주최 측은 이번 집회와 행진에 일반 시민도 참여할 수 있다고 밝혔습니다."
      ],
      [
        71,
        "경찰은 오후 2시부터 밤 9시까지 신촌 일대 차량 통행을 통제하고 만일의 사태에 대비해 기동대 500명을 투입할 예정입니다."
      ],
      [
        82,
        "대학가에선 밤사이에도 탄핵소추를 규탄하는 결의안이 잇따라 통과됐습니다."
      ],
      [
        88,
        "어젯밤 시작된 서울대 학생총회는 오늘 새벽까지 7시간 넘게 이어졌습니다."
      ]
    ]
  },
  {
    "key": "rally-94",
    "school": "",
    "who": "KBS 보도 · 서울대 총회 찬성 토론 인용",
    "start": 94,
    "end": 106,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        94,
        "이성적 […]도 타협도 없이 사람을"
      ],
      [
        97,
        "권력으로 끌어내린 것은 개혁이"
      ],
      [
        99,
        "아닙니다. 정치적 권력을 협의 없이"
      ],
      [
        102,
        "악용한 직권 남용일 뿐입니다."
      ]
    ]
  },
  {
    "key": "rally-106",
    "school": "",
    "who": "KBS 보도 · 대학별 표결과 신촌 집회 예고",
    "start": 106,
    "end": 138,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        106,
        "서울대에선 표결에 참여한 학생"
      ],
      [
        108,
        "2,410명 가운데 95.9%가"
      ],
      [
        112,
        "규탄 결의안에 찬성했습니다."
      ],
      [
        114,
        "서강대와 경희대, 단국대,"
      ],
      [
        116,
        "이화여대에서도 규탄 결의안이"
      ],
      [
        119,
        "가결됐습니다."
      ],
      [
        120,
        "오늘도 서울시립대와 한국외대,"
      ],
      [
        122,
        "한양대, 성균관대, 전남대 등 전국"
      ],
      [
        125,
        "…개 대학에서 학생총회가 이어집니다."
      ],
      [
        128,
        "학생들이 연합해 신촌에서 총궐기"
      ],
      [
        130,
        "집회를 여는 것은 2024년 비상계엄"
      ],
      [
        133,
        "이후 2년 만입니다. KBS 뉴스"
      ],
      [
        136,
        "황현규입니다."
      ]
    ]
  },
  {
    "key": "rally-138",
    "school": "",
    "who": "KBS 보도 · 서울대 규탄 결의안 가결 소식",
    "start": 138,
    "end": 146,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        138,
        "오늘 새벽 서울대 학생"
      ],
      [
        140,
        "2,400여 명이 모여 조희대 대법원장"
      ],
      [
        142,
        "탄핵소추를 규탄하는 결의안을"
      ],
      [
        144,
        "가결했습니다."
      ]
    ]
  },
  {
    "key": "rally-146",
    "school": "",
    "who": "KBS 보도 · 전국 대학생 집회와 행진 예고",
    "start": 146,
    "end": 160,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        146,
        "탄핵에 대한 대학가의 반발은 전국으로"
      ],
      [
        148,
        "확산하는 모양새인데요. 오늘 오후엔"
      ],
      [
        151,
        "전국 대학생들이 모여 탄핵을 규탄하는"
      ],
      [
        153,
        "대규모 집회와 행진에 나섭니다."
      ],
      [
        156,
        "[…] 기자가 보도합니다."
      ]
    ]
  },
  {
    "key": "rally-165",
    "school": "",
    "who": "KBS 보도 · 서울대 개회와 찬반토론 소개",
    "start": 165,
    "end": 176,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        165,
        "서울대 학생총회는 소집 2시간여 만인"
      ],
      [
        167,
        "어제 저녁 8시쯤 정족수 1,600명을"
      ],
      [
        171,
        "넘겨 시작됐습니다. 학생들은 표결에"
      ],
      [
        173,
        "앞서 치열한 찬반 토론을 벌였습니다."
      ]
    ]
  },
  {
    "key": "rally-188",
    "school": "",
    "who": "KBS 보도 · 서울대 총회 반대 토론 인용",
    "start": 188,
    "end": 199,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        188,
        "그날 사법부의 수장으로서 조희대는"
      ],
      [
        190,
        "아무것도 하지 않았습니다."
      ],
      [
        193,
        "그렇게 어느 때보다 사법부 독립이"
      ],
      [
        195,
        "필요할 때 조희대는 무엇을 했습니까?"
      ]
    ]
  },
  {
    "key": "rally-199",
    "school": "",
    "who": "KBS 보도 · 자정 이후 결의안 가결 소식",
    "start": 199,
    "end": 204,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        199,
        "자정을 넘어 압도적인 찬성으로 탄핵"
      ],
      [
        201,
        "소추 규탄 결의안이 가결됐습니다."
      ]
    ]
  },
  {
    "key": "rally-204",
    "school": "",
    "who": "KBS 보도 · 서울대 총회 표결 결과 발표 인용",
    "start": 204,
    "end": 220,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        204,
        "찬성 2,310표"
      ],
      [
        208,
        "[환호]"
      ],
      [
        209,
        "[박수]"
      ],
      [
        210,
        "반대 31"
      ],
      [
        213,
        "기권 50표 무효 19표로서"
      ],
      [
        216,
        "가결되었음을 선언합니다."
      ]
    ]
  },
  {
    "key": "rally-220",
    "school": "",
    "who": "KBS 보도 · 신속한 심리 촉구와 서울대 정문까지의 행진",
    "start": 220,
    "end": 234,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        220,
        "학생들은 헌법재판소에 신속한 탄핵"
      ],
      [
        223,
        "심리를 촉구하기로도 뜻을 모았습니다."
      ],
      [
        226,
        "새벽 3시 반에야 모든 논의가"
      ],
      [
        227,
        "끝났는데 여전히 학생 천여명이 자리를"
      ],
      [
        230,
        "지킨 가운데 정문까지 행진으로 총회가"
      ],
      [
        233,
        "마무리됐습니다."
      ]
    ]
  },
  {
    "key": "rally-234",
    "school": "",
    "who": "KBS 보도 · 현장 인터뷰 · 삼권분립에 대한 우려",
    "start": 234,
    "end": 243,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        234,
        "초등학교 때 배웠던 삼권 분립이라는"
      ],
      [
        237,
        "개념이 이제 좀 침해되고"
      ],
      [
        240,
        "훼손된다라고 생각이 들어서"
      ]
    ]
  },
  {
    "key": "rally-243",
    "school": "",
    "who": "KBS 보도 · 대학별 결의와 청량리·신촌·여의도 행진 경로",
    "start": 243,
    "end": 279,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        243,
        "역시 학생총회가 열린 서강대와"
      ],
      [
        245,
        "경희대, […] 이화여대에서도 규탄"
      ],
      [
        248,
        "결의안이 가결됐습니다. 대학생들은"
      ],
      [
        251,
        "오늘 대법원장 탄핵소추를 규탄하는"
      ],
      [
        253,
        "대규모 집회와 거리 행진에 나섭니다."
      ],
      [
        256,
        "먼저 경희대와 한국외대, 서울시립대"
      ],
      [
        259,
        "세 개 학교가 청량리에서 신촌까지 사전"
      ],
      [
        262,
        "행진을 진행하고 전국 20여 대학이"
      ],
      [
        265,
        "모인 총학생회 공동행동은 신촌에서"
      ],
      [
        268,
        "여의도 국회 앞까지 행진할 예정입니다."
      ],
      [
        271,
        "이에 따라 낮부터 밤까지 신촌"
      ],
      [
        273,
        "연세로 일대 교통이 통제됩니다."
      ],
      [
        276,
        "KBS 뉴스 […]입니다."
      ]
    ]
  },
  {
    "key": "rally-279",
    "school": "",
    "who": "KBS 보도 · 학생들과의 논의 제안과 당내 반응 소개",
    "start": 279,
    "end": 299,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        279,
        "이렇듯 반발이 커지면서 민주당은"
      ],
      [
        282,
        "학생들과 터놓고 논의하겠다며 자세를"
      ],
      [
        284,
        "낮추고 있습니다. 당내에선 탄핵"
      ],
      [
        287,
        "소추를 철회하자는 주장도 처음으로"
      ],
      [
        289,
        "나왔지만 반면 대학생들을 이해할 수"
      ],
      [
        292,
        "없다는 강경한 반응도 계속됐습니다."
      ],
      [
        294,
        "이수민 기자의 보도입니다."
      ]
    ]
  },
  {
    "key": "rally-299",
    "school": "",
    "who": "KBS 보도 · 학생들과의 만남 제안",
    "start": 299,
    "end": 312,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        299,
        "전국 대학생들의 국회 […]을 하루 앞두고"
      ],
      [
        301,
        "민주당 김민석 대표는 학생들과의"
      ],
      [
        304,
        "만남을 공식 제안했습니다."
      ],
      [
        306,
        "시간, 장소, 방식 등을 제한하지"
      ],
      [
        308,
        "않고 학생들과 소통하겠다고 했습니다."
      ]
    ]
  },
  {
    "key": "rally-312",
    "school": "",
    "who": "KBS 보도 · 대화와 토론에 관한 발언 인용",
    "start": 312,
    "end": 323,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        312,
        "모든 방식을 열어두고"
      ],
      [
        314,
        "학생들의 목소리를 주의깊게 경청하며"
      ],
      [
        319,
        "진지한 자세로 대화와 토론에"
      ],
      [
        322,
        "임하겠습니다."
      ]
    ]
  },
  {
    "key": "rally-323",
    "school": "",
    "who": "KBS 보도 · 탄핵소추 철회 주장이 나온 배경",
    "start": 323,
    "end": 346,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        323,
        "김대표는 또 탄핵 결정 과정에서 소통"
      ],
      [
        326,
        "노력과 공감대 형성이 부족했다고도"
      ],
      [
        329,
        "몸을 낮췄습니다."
      ],
      [
        331,
        "의원총회에선 대법원장 탄핵소추를"
      ],
      [
        333,
        "이제 철회하자는 주장이 처음"
      ],
      [
        335,
        "제기됐습니다."
      ],
      [
        336,
        "시간이 지나면 여론은 더 악화될 수"
      ],
      [
        338,
        "있고 탄핵안이 기각되면 당에 남을"
      ],
      [
        341,
        "상처가 더 크기 때문에 지금이라도"
      ],
      [
        343,
        "바로 잡아야 한다는 겁니다."
      ]
    ]
  },
  {
    "key": "rally-346",
    "school": "",
    "who": "KBS 보도 · 결정 당시 신중했어야 한다는 발언 인용",
    "start": 346,
    "end": 355,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        346,
        "오판했다 이런 걸 떠나서요. 저희가"
      ],
      [
        349,
        "이제 그거를 어 그때 좀 더"
      ],
      [
        351,
        "신중했어야 한다. 이런 생각을 하고"
      ],
      [
        354,
        "있습니다."
      ]
    ]
  },
  {
    "key": "rally-355",
    "school": "",
    "who": "KBS 보도 · 철회 요구와 대학가 여론을 둘러싼 이견",
    "start": 355,
    "end": 371,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        355,
        "다만 탄핵 철회 주장은 곧바로 당론이면"
      ],
      [
        358,
        "혼연일체가 돼야 한다는 다른 의원들의"
      ],
      [
        360,
        "제지에 가로막혔습니다."
      ],
      [
        362,
        "내부의 강경한 목소리는 여전합니다."
      ],
      [
        365,
        "지금의 대학가 여론이 탄핵 반대"
      ],
      [
        367,
        "의견만 부각된 것이고 일시적이라는"
      ],
      [
        370,
        "겁니다."
      ]
    ]
  },
  {
    "key": "rally-371",
    "school": "",
    "who": "KBS 보도 · 드러나지 않은 의견에 관한 발언 인용",
    "start": 371,
    "end": 374,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        371,
        "표출되지 않았을 뿐이지 학생들 속에"
      ],
      [
        373,
        "있을 거라고."
      ]
    ]
  },
  {
    "key": "rally-374",
    "school": "",
    "who": "KBS 보도 · 대학생들에 대한 당내 발언과 후속 반응",
    "start": 374,
    "end": 388,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        374,
        "대학생들이 조희대"
      ],
      [
        375,
        "대법원장을 비판하지 않는 건 이해할"
      ],
      [
        377,
        "수 없다는 지적도 나왔는데 김민석"
      ],
      [
        380,
        "대표는 당 전체가 표현에 더 유념해야"
      ],
      [
        382,
        "한다며 재차 입단속에 나섰습니다."
      ],
      [
        385,
        "KBS뉴스 이수민입니다."
      ]
    ]
  },
  {
    "key": "rally-388",
    "school": "",
    "who": "KBS 보도 · 대학생 규탄 결의 확산 소식",
    "start": 388,
    "end": 393,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        388,
        "조희대 대법원장 탄핵소추를 규탄하는"
      ],
      [
        391,
        "대학생들의 결의가 확산하고 있습니다."
      ]
    ]
  },
  {
    "key": "rally-393",
    "school": "",
    "who": "KBS 보도 · 중앙대·부산대·연세대 총회 결과 소개",
    "start": 393,
    "end": 407,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        393,
        "밤사이 중앙대와 부산대 그리고 조금"
      ],
      [
        396,
        "전 연세대에서도 학생 총회를 통해"
      ],
      [
        399,
        "조 대법원장 탄핵을 규탄하기로 뜻을"
      ],
      [
        401,
        "모았습니다. 김유대 기자가"
      ],
      [
        403,
        "보도합니다."
      ]
    ]
  },
  {
    "key": "rally-407",
    "school": "",
    "who": "KBS 보도 · 연세대 개회와 찬반토론, 중앙대와 부산대의 표결 결과",
    "start": 407,
    "end": 493,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        407,
        "새벽 2시 반쯤 정족수 2,710명을"
      ],
      [
        410,
        "넘어서면서 개의한 연세대학교 학생"
      ],
      [
        412,
        "총회, 밤샘 찬반 토론 끝에 오늘 […]"
      ],
      [
        415,
        "조희대 대법원장 탄핵에 대한 규탄을"
      ],
      [
        418,
        "결의하는 안건을 가결했습니다."
      ],
      [
        420,
        "이에 따라 연세대에서도 국회의"
      ],
      [
        422,
        "대법원장 탄핵소추안 통과에 대한"
      ],
      [
        425,
        "규탄이 학생들의 공식 입장이"
      ],
      [
        427,
        "됐습니다. 연세대에서 정치 현안을"
      ],
      [
        430,
        "두고 학생 총회가 소집된 건"
      ],
      [
        432,
        "2024년 비상계엄 관련 논의 이후"
      ],
      [
        435,
        "2년만입니다."
      ],
      [
        436,
        "이번 결의안 채택에 찬성한 학생들은"
      ],
      [
        439,
        "탄핵 사유가 충분히 입증됐는지"
      ],
      [
        441,
        "의구심이 든다고 밝혔습니다. 결의안에"
      ],
      [
        444,
        "반대한 학생들은 조 대법원장이 비상계엄"
      ],
      [
        447,
        "당시 국민을 보호할 책무를 다하지"
      ],
      [
        449,
        "않았다며 탄핵 필요성을 주장했습니다."
      ],
      [
        452,
        "이재명 대통령 모교인 중앙대에서도"
      ],
      [
        454,
        "어젯밤 대법원장 탄핵소추를 규탄하는"
      ],
      [
        457,
        "결의안이 가결됐습니다."
      ],
      [
        460,
        "중앙대 총학생회장은 폐회에 앞서 재판의"
      ],
      [
        463,
        "과정이 탄핵 사유가 된다면 어느"
      ],
      [
        465,
        "법관이 독립적으로 판결할 수"
      ],
      [
        466,
        "있겠냐라는 취지의 성명문을"
      ],
      [
        468,
        "낭독했습니다. 중앙대에서 학생총회가 열린"
      ],
      [
        471,
        "건 2013년 이후 약"
      ],
      [
        473,
        "13년만입니다."
      ],
      [
        474,
        "부산 지역에선 최초로 부산대에서도"
      ],
      [
        477,
        "오늘 새벽 98%의 찬성률로 대법원장"
      ],
      [
        480,
        "탄핵소추를 규탄하는 결의 안건을"
      ],
      [
        482,
        "의결했습니다."
      ],
      [
        484,
        "오늘 서강대와 서울대, 이화여대"
      ],
      [
        486,
        "등에서도 조 대법원장 탄핵과 관련한"
      ],
      [
        488,
        "학생 총회가 열릴 예정입니다."
      ],
      [
        490,
        "KBS뉴스 김유대입니다."
      ]
    ]
  },
  {
    "key": "rally-5241",
    "school": "",
    "who": "KBS 보도 · 연세대 총회 소식 소개",
    "start": 5241,
    "end": 5258,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5241,
        "어젯밤 연세대 학생들도 새벽 칼바람을 맞으며 광장에 모였습니다."
      ],
      [
        5246,
        "밤샘 토론 끝에 오늘 새벽 표결로 탄핵소추 규탄 결의안을 채택했는데요."
      ],
      [
        5252,
        "6시간 동안 난상토론을 벌이며 광장을 지킨 이들의 이야기를 이도윤 기자가 담았습니다."
      ]
    ]
  },
  {
    "key": "rally-5260",
    "school": "",
    "who": "KBS 보도 · 광장에 모인 학생들",
    "start": 5260,
    "end": 5266,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5260,
        "기말고사가 한창인 캠퍼스. 학생들이 도서관 대신 광장으로 모여들기 시작합니다."
      ]
    ]
  },
  {
    "key": "rally-5266",
    "school": "",
    "who": "KBS 보도 · 연세대 총회 현장 인터뷰 1",
    "start": 5266,
    "end": 5278,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5266,
        "정치적 성향 이런 걸 좀 막론하고 기본적으로 절차적인 정당성이나"
      ],
      [
        5272,
        "삼권분립에 관한 내용은 우리 학생들이 모두 좀 같은 마음으로 함께 검토해 보고…"
      ]
    ]
  },
  {
    "key": "rally-5278",
    "school": "",
    "who": "KBS 보도 · 연세대 총회 현장 인터뷰 2",
    "start": 5278,
    "end": 5287,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5278,
        "제가 이렇게 약간 세상 물정을 모르는 이제 스무 살이 됐지만 저라도 도움이 되겠다고 생각해서…"
      ]
    ]
  },
  {
    "key": "rally-5287",
    "school": "",
    "who": "KBS 보도 · 학생들의 참여 이유",
    "start": 5287,
    "end": 5292,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5287,
        "학생들은 편을 가르기보다 생각을 서로 나누자는 데 뜻을 같이 했습니다."
      ]
    ]
  },
  {
    "key": "rally-5292",
    "school": "",
    "who": "KBS 보도 · 연세대 총회 현장 인터뷰 3",
    "start": 5292,
    "end": 5298,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5292,
        "다른 학우들은 또 찬성하는 입장이 있을 수도 있기 때문에 그래서 또 그 학우들의 생각을 들어 보고…"
      ]
    ]
  },
  {
    "key": "rally-5298",
    "school": "",
    "who": "KBS 보도 · 연세대 개회 정족수와 토론",
    "start": 5298,
    "end": 5319,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5298,
        "자정을 넘기자 참석자는 2천 명이 넘었고 0시 40분 총회를 열 수 있는 인원이 모두 채워졌습니다."
      ],
      [
        5313,
        "찬반토론은 새벽까지 이어졌습니다. 토론 내용은 주로 권력 견제에 집중됐습니다."
      ]
    ]
  },
  {
    "key": "rally-5319",
    "school": "",
    "who": "KBS 보도 · 연세대 토론 인용 1",
    "start": 5319,
    "end": 5333,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5319,
        "과연 제가 좌파라서 그 집회를 간 것이었을까요?"
      ],
      [
        5326,
        "그렇지 않습니다. 제가 우파라서 이 자리에 서 있는 것일까요?"
      ],
      [
        5331,
        "그것도 아닙니다."
      ]
    ]
  },
  {
    "key": "rally-5333",
    "school": "",
    "who": "KBS 보도 · 연세대 토론 인용 2",
    "start": 5333,
    "end": 5339,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5333,
        "이번에는 민주당이 행사한 권한을 다음에는 국민의힘이 행사한다면 어떻게 되겠습니까?"
      ]
    ]
  },
  {
    "key": "rally-5339",
    "school": "",
    "who": "KBS 보도 · 밤샘 토론 현장",
    "start": 5339,
    "end": 5347,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5339,
        "다섯 시간 넘게 이어진 토론."
      ],
      [
        5341,
        "학생들의 발언을 받아 적던 속기 담당 학생이 쓰러져 병원으로 옮겨지기도 했습니다."
      ]
    ]
  },
  {
    "key": "rally-5347",
    "school": "",
    "who": "보도 중 현장 음성 · 스태프에게 요청",
    "start": 5347,
    "end": 5349,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5347,
        "네, 스태프분 […] 주세요."
      ]
    ]
  },
  {
    "key": "rally-5349",
    "school": "",
    "who": "KBS 보도 · 연세대 개표 소식",
    "start": 5349,
    "end": 5355,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5349,
        "표를 하나하나 세는 작업 끝에 새벽 6시 20분쯤 결의안이 가결됐습니다."
      ]
    ]
  },
  {
    "key": "rally-5355",
    "school": "",
    "who": "KBS 보도 · 연세대 결과 선포 인용",
    "start": 5355,
    "end": 5356,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5355,
        "가결되었음을 선포합니다."
      ]
    ]
  },
  {
    "key": "rally-5356",
    "school": "",
    "who": "KBS 보도 · 연세대와 중앙대 결의 결과",
    "start": 5356,
    "end": 5374,
    "stage": "신촌",
    "flag": "집회 전 방송 보도",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5356,
        "찬성률 97.6%."
      ],
      [
        5359,
        "이로써 대법원장 탄핵소추 규탄은 연세대 학생들의 공식 입장이 됐습니다."
      ],
      [
        5365,
        "이재명 대통령 모교인 중앙대 학생들도 어젯밤 총회를 통해 탄핵안 통과 규탄을 결의했습니다."
      ],
      [
        5371,
        "KBS 뉴스 이도윤입니다."
      ]
    ]
  },
  {
    "key": "rally-5374",
    "school": "",
    "who": "KBS 보도 · 신촌 집회 소식 도입",
    "start": 5374,
    "end": 5379,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5374,
        "조희대 대법원장 탄핵소추에 반발하는 대학생들이 오늘 거리로 나왔습니다."
      ]
    ]
  },
  {
    "key": "rally-5379",
    "school": "",
    "who": "KBS 보도 · 신촌 집회와 국회 행진 예고",
    "start": 5379,
    "end": 5396,
    "stage": "신촌",
    "flag": "앞부분 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5379,
        "대학생들이 거리로 나선 건 비상계엄 이후 2년 만인데 학생들은 오늘 오후 서울 신촌에서 대규모 집회를 열고 여의도 국회까지 행진합니다."
      ],
      [
        5390,
        "신촌 현장에 나가 있는 취재기자 연결합니다."
      ],
      [
        5393,
        "… 기자, 현장 상황 전해 주시죠."
      ]
    ]
  },
  {
    "key": "rally-5398",
    "school": "",
    "who": "KBS 현장 보도 · 주최 측 예상 인원과 출정식 일정",
    "start": 5398,
    "end": 5466,
    "stage": "신촌",
    "flag": "일부 불명확",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5398,
        "이곳 신촌 연세로는 차량 통행이 아예 통제됐고요."
      ],
      [
        5402,
        "집회에 참여하려는 대학생들로 들어차고 있습니다."
      ],
      [
        5405,
        "전국 24개 대학에서 온 학생들은 각양각색의 대학 점퍼를 입고 거리를 메우고 있습니다."
      ],
      [
        5412,
        "주최 측은 오늘 집회에 5천 명가량이 모일 거로 예상하는데요."
      ],
      [
        5417,
        "졸업생과 일반 시민도 행진에 함께 … 수 있다고 밝혀서 인원은 더 불어날 거로 보입니다."
      ],
      [
        5423,
        "학생들은 잠시 뒤인 5시부터 약 2시간 동안 자유발언을 이어간 뒤에 저녁 7시에 집회 시작을 알리는 출정식을 엽니다."
      ],
      [
        5433,
        "참가 대학들이 함께 쓰고 이름 올리는 공동시국선언문도 발표하는데요."
      ],
      [
        5438,
        "시국선언문에는 서울대와 부산대를 비롯한 32개 대학이 함께합니다."
      ],
      [
        5444,
        "학생들은 저녁 8시부터는 신촌을 출발해서 서강대교를 지나 여의도 국회 앞으로 행진하는데요."
      ],
      [
        5450,
        "9시 반부터 여의도에서 본집회를 열고 11시에 일정을 마무리할 예정입니다."
      ],
      [
        5457,
        "경찰은 밤 10시까지 신촌 일대 차량 통행을 막고 행진 … 국회의사당역까지 두 개 차로를 통제하기로 했습니다."
      ]
    ]
  },
  {
    "key": "rally-5467",
    "school": "",
    "who": "KBS 보도 · 대학별 결의안 채택 현황 질문",
    "start": 5467,
    "end": 5473,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5467,
        "대규모 집회 외에 규탄 결의안을 채택하는 개별 대학도 늘고 있죠?"
      ]
    ]
  },
  {
    "key": "rally-5476",
    "school": "",
    "who": "KBS 현장 보도 · 신촌 집회 전 11개 대학 결의 집계",
    "start": 5476,
    "end": 5507,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5476,
        "지난주 고려대학교를 시작으로 대학들이 속속 학생총회를 열고 규탄 입장을 결의하고 있습니다."
      ],
      [
        5483,
        "어제 오후부터 오늘 새벽 사이에 서울대와 서강대, 경희대, 단국대 그리고 이화여대가 규탄 결의안을 통과시켰습니다."
      ],
      [
        5491,
        "오늘도 서울시립대와 한국외대 등에서 학생총회가 잇따라 열리고 있습니다."
      ],
      [
        5497,
        "지금까지 대법원장 탄핵소추 규탄을 공식 결의한 대학은 11곳인데 더 불어날 거로 보입니다."
      ],
      [
        5504,
        "지금까지 신촌 연세로에서 전해 드렸습니다."
      ]
    ]
  },
  {
    "key": "rally-5508",
    "school": "",
    "who": "KBS 보도 · 신촌 집회와 대학별 총회 소식 소개",
    "start": 5508,
    "end": 5527,
    "stage": "신촌",
    "flag": "일부 불명확",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5508,
        "조희대 대법원장 탄핵소추에 반발하는 전국 20여 개 대학의 총학생회가 오늘 오후 서울 신촌에서 대규모 집회를 엽니다."
      ],
      [
        5517,
        "저녁에는 여의도 국회의사당 앞으로 옮겨 집회를 이어가기로 했는데 이와 별개로 오늘도 전국 주요 대학에선 학생들의 총회가 이어질 예정입니다."
      ],
      [
        5525,
        "… 기자의 보도입니다."
      ]
    ]
  },
  {
    "key": "rally-5529",
    "school": "",
    "who": "KBS 보도 · 신촌 집회 예고와 공동시국선언 참여 학교 수",
    "start": 5529,
    "end": 5557,
    "stage": "신촌",
    "flag": "현장 중계로 전환",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5529,
        "오늘 오후 5시부터 조희대 대법원장 탄핵소추를 규탄하는 대학생들이"
      ],
      [
        5534,
        "서울 신촌 차 없는 거리에 모여 대학생 총궐기대회를 엽니다."
      ],
      [
        5538,
        "총궐기대회엔 서울대와 고려대, 연세대, 부산대 등 전국 24개 대학 총학생회가 참여하기로 했습니다."
      ],
      [
        5547,
        "공동시국선언문엔 이보다 많은 32개 대학 총학생회가 이름을 올렸습니다."
      ],
      [
        5552,
        "대학생들은 신촌에서 공동시국선언문을 낭독한 뒤 […]"
      ]
    ]
  },
  {
    "key": "rally-5558",
    "school": "",
    "who": "사회자 · 발언자 소개",
    "start": 5558,
    "end": 5565,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5558,
        "네, 좋습니다. 앞으로 모시겠습니다. 큰 박수 부탁드립니다."
      ]
    ]
  },
  {
    "key": "rally-5565",
    "school": "한동대",
    "who": "제31대 총학생회장",
    "start": 5565,
    "end": 5746,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5566,
        "사랑하는 이 시대의 주역인 대학생 여러분 안녕하십니까 저는 한동대학교 제31대 총학생회장 …이라고 합니다 반갑습니다 저는 한동대학교가 하나님의"
      ],
      [
        5579,
        "대학이라는 정체성이 있습니다 저는 한동대학교가 하나님의 대학이라는 사실이 단순한 이름이나 구호에 계시는 것이 아니라 우리가 살아간 이 나라와 시대를 하나님 앞에서 바라보고 기도하는 데 있다고 믿습니다"
      ],
      [
        5592,
        "1948년 대한민국의 첫 국회회의가 기도로 시작되었던 것처럼 이 나라의 시작에도 하나님을 회할 간절한 기도가 있었습니다 저는 살아계신 하나님을 믿습니다 그리고 그 하나님께서"
      ],
      [
        5605,
        "이 대한민국의 주인이심을 믿습니다. 그렇기에 저는 오늘날 대한민국의 헌정실수와 삼권분립을 들여싼 상황을 바라보며 우리는 조희대 대법원장 탄핵소추안 가결을 강력히"
      ],
      [
        5618,
        "규탄합니다. 사법부의 독립과 헌법적 가치가 동중받아야 할 대한민국에서 이왕 가결은 결코 가볍게 여길 수 없는 일입니다."
      ],
      [
        5628,
        "저는 이 나라에 하나님의 정의와 공의가 바로 서기를 소화합니다. 그렇게 오늘 제가 믿는 하나님께 대한민국을 위해 기도하고자 합니다."
      ],
      [
        5638,
        "종교적인 표현이 낯설거나 불편하신 분들도 계시겠지만 잠시 마음을 모아 함께 기도해주시면 감사하겠습니다."
      ],
      [
        5645,
        "기도하겠습니다. 살아계시며 역사를 주관하신 나라하니 아버지 이 시간 대한민국을 주님의 손에 올려드립니다."
      ],
      [
        5653,
        "하나님이 나라의 황정기소와 성권분립을 지켜주시고 정의와 공유로 바로 서게 하여 주옵소서 진실이 거짓에 가려지지 않게 하시고 걸려오던 가진자들이 국민 앞에 책임을 다하게"
      ],
      [
        5666,
        "하여 주옵소서 이날의 지도자들에게 지혜와 양심과 용기를 허락하시고 대한민국의 헌법과 법치의 원칙 위에 바로 서게 하여 주옵소서 이 시절이 살아가는 대학생과"
      ],
      [
        5679,
        "청년들에게도 용기를 주셔서 시대나 그 외면하지 않고 진실과 정의를 위해 책임있게 행동하게 하여 주옵소서 무엇보다 우리 자신이 먼저 하나님 앞에 바로 서게 하시고 우리의 삶을"
      ],
      [
        5692,
        "통해 이 땅의 하나님의 뜻이 이루어지게 하옵소서 하나님 대한민국을 지켜주옵소서 이 땅의 정의와 공의 화합과 평화를 허락하여 주옵소서 대한민국의 주인이신"
      ],
      [
        5705,
        "하나님을 의지하며 사랑신 주 예수 그리스도의 이름으로 기도드립니다. 아멘!"
      ],
      [
        5730,
        "참가의 불복, 정치 보복, 탄핵소추 반대한다!"
      ],
      [
        5738,
        "정직소 파괴 아닌 집권세력 주택 감사합니다!"
      ]
    ]
  },
  {
    "key": "rally-5756",
    "school": "",
    "who": "사회자 · 현장 자유발언 추가 신청",
    "start": 5756,
    "end": 5799,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5756,
        "저희 이렇게 사전에 안내를 드렸던 자유발언자분들은 모두 끝이 났는데요."
      ],
      [
        5762,
        "생각보다 시간이 조금 더 남았고 또 여기 현장 열기가 심상치 않은 만큼 혹시 주최 측에서 안내를 못 받으신 …"
      ],
      [
        5772,
        "자유발언을 신청하셨는데 내가 자유발언 기회를 못 받았다 하신 분들 계신가요?"
      ],
      [
        5778,
        "네, 혹시 손 들어 주신 분 나와 주실래요?"
      ],
      [
        5785,
        "네, 시간 되는 대로 최대한 학우분들 앞으로 모셔 볼 테니까요. … 기다려 주시면 감사드리겠습니다."
      ],
      [
        5790,
        "… 준비 좀 필요하실까요? 바로 가신다고 하십니다. 큰 박수로 맞이 부탁드리겠습니다."
      ]
    ]
  },
  {
    "key": "rally-5806",
    "school": "",
    "who": "자유발언 직전 · 원고 낭독 예고",
    "start": 5806,
    "end": 5808,
    "stage": "신촌",
    "flag": "5,808초 자기소개 직전",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5806,
        "저도 읽도록 하겠습니다."
      ]
    ]
  },
  {
    "key": "rally-5808",
    "school": "전북대",
    "who": "융합기술공학부",
    "start": 5808,
    "end": 5957,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5809,
        "안녕하십니까 저는 전북 전주에서 온 전북대학교 융합기술공학부 3학년에 재학 중인 … 학생입니다."
      ],
      [
        5821,
        "지금 성별이 무엇이든 학벌이 어떻든 출신지역이 어떻든 상관없이 자랑스러운 자유대한민국의 국민이라는 이름 앞에 이곳에 모여왔습니다."
      ],
      [
        5833,
        "분명 우리나라의 현 상황을 잘 모르거나 혹은 두려움과 자신감 부족으로 이 자리에 함께하지 못하는 분들도 계실 것이라 생각합니다."
      ],
      [
        5844,
        "하지만 저같은 일에 평범한 대학생도 언변이 뛰어나지 않고라도 자신이 없어도 이 뜻에 함께할 수 있다는 것을 역설하고 싶었습니다."
      ],
      [
        5858,
        "총재능의 호두화와 취업난 그리고 수많은 정치적 사회적 문제로 많은 피로를 느끼셨을 것이라 생각합니다."
      ],
      [
        5867,
        "하지만 관심을 끄고 싶었을 수도 있습니다."
      ],
      [
        5874,
        "하지만 지금은 안됩니다. 조희대 대법원장 탄핵소추 단순한 정치적 찬반을 넘어 삼권분립과 사법부의 독립이라는 지극히 상식적인"
      ],
      [
        5887,
        "금의 문제입니다. 대한민국의 주권은 국민에게 있고 모든 권력은 이"
      ],
      [
        5900,
        "헌법적 가치를 소중하게 생각하지 않습니까?"
      ],
      [
        5907,
        "이 시련되고 삼권분립이 전주 제가 전주에서 왔는데 보고 계신 이렇게 많은 분을"
      ],
      [
        5920,
        "만나고 있어서 직접 눈으로 확인할 수 있어서 참으로 기쁘고 감사합니다 삶의 원동력이 되는 것 같습니다 살아갈 대한민국 그리고 미래 세례가"
      ],
      [
        5933,
        "살아갈 자유민주주의대한민국이 10년 뒤에도 20년 30년 뒤에도 자유민주주의대한민국이기를 진심으로 소망합니다 여러분 외치고"
      ],
      [
        5949,
        "마무리하겠습니다 자유민주주의대한민국 완세!"
      ]
    ]
  },
  {
    "key": "rally-5957",
    "school": "",
    "who": "현장 구호 · 전북대 발언 직후",
    "start": 5957,
    "end": 5983,
    "stage": "신촌",
    "flag": "일부 불명확",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5957,
        "… 삼권분립 …"
      ],
      [
        5964,
        "… 법관의 양심 존중하라!"
      ],
      [
        5972,
        "… 탄핵소추 반대한다!"
      ],
      [
        5977,
        "반대한다! 반대한다! 반대한다!"
      ],
      [
        5980,
        "헌정질서 파괴하는 …"
      ]
    ]
  },
  {
    "key": "rally-5986",
    "school": "",
    "who": "진행 안내 · 감사 인사와 다음 발언 요청",
    "start": 5986,
    "end": 5999,
    "stage": "신촌",
    "flag": "일부 불명확",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5986,
        "감사합니다. 감사합니다."
      ],
      [
        5993,
        "네, 이어서 또 발언하실 …"
      ],
      [
        5997,
        "… 일어서셨어."
      ]
    ]
  },
  {
    "key": "rally-5999",
    "school": "",
    "who": "사회자 · 발언 순서와 마이크 전달 안내",
    "start": 5999,
    "end": 6030,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        5999,
        "나와 주세요. 나와 주세요."
      ],
      [
        6000,
        "그다음 그럼 한 분, 저기 손 드신 분도 대기 잠깐 하고 계시면은 …"
      ],
      [
        6004,
        "아, 네네. 좋습니다. 그러면 지금 두 분 나오실래요?"
      ],
      [
        6007,
        "어? 뭐죠? 한 분 한 분이실까요? 아니면 한 팀 … 아, 한 분 한 분."
      ],
      [
        6012,
        "여기서도 노트북 들고 계신 한 분까지 그럼 일단 먼저 모셔 보고."
      ],
      [
        6016,
        "네, 좋습니다. … 세 분 이렇게 자유발언 들어 보도록 하겠습니다."
      ],
      [
        6020,
        "어? 이분 먼저이신가요? 네, 그러신 것 같습니다. 한 분 먼저 오실래요?"
      ],
      [
        6024,
        "네, 좋습니다. 마이크는 꼭 떨어질 수 있으니 저에게 직접 전해 주고 가시면 됩니다. 감사합니다."
      ]
    ]
  },
  {
    "key": "rally-6069",
    "school": "",
    "who": "신촌 자유발언",
    "start": 6036,
    "end": 6188,
    "stage": "신촌",
    "flag": "학교명 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        6036,
        "네, 안녕하십니까. …입니다."
      ],
      [
        6047,
        "사실 이 자리에 서 있는 게 정말 두렵고 떨립니다."
      ],
      [
        6051,
        "혹여나 저희 말 한마디로 저희 가족과 … 그리고 저희 동료와 저희 앞날까지 피해 갈까 두렵습니다."
      ],
      [
        6059,
        "하지만 믿기 어려운 지금의 사회의 모습을 보면서 더 이상 침묵을 … 해서는 안 된다는 생각에 저도 이 자리에 섰습니다."
      ],
      [
        6067,
        "최근 대법원장 탄핵소추를 지켜보며"
      ],
      [
        6070,
        "대한민국의 삼권분립이 흔들리고 민주주의가 무너지고 있다는 위기감을 느꼈습니다."
      ],
      [
        6076,
        "우리는 초등학교에서 학급회의를 할 때조차 서로의 의견을 듣고 정해진 규칙과 절차에 따라 투표한다고 배웠습니다."
      ],
      [
        6084,
        "하묵여 한 국가의 헌정질서에 영향을 미치는 중대한상을 결정하는 데 있어서는 더욱더 신중해야 하는 것 아닙니까?"
      ],
      [
        6094,
        "가수의 의서를 가지고 있는 이유만으로 권력에 대한 견제와 균형이 무너져서는 안됩니다."
      ],
      [
        6100,
        "어느 누구도 어느 정당도 그 어떤 권력도 법과 헌법 위에 있어서는 안됩니다."
      ],
      [
        6106,
        "저는 대한민국의 자유민주주의가 무너지고 공산화가 현실이 되는 것이 아닐까 두렵습니다."
      ],
      [
        6113,
        "우리가 지금 당연히 누리는 자유를 잃고 마치 북한처럼 국가의 권력에 자유롭게 비판하지는 것조차 어려운 사회가 될까 두렵습니다."
      ],
      [
        6122,
        "저는 그런 대한민국에서 살아오고 싶지 않습니다. 저는 제가 태어나고 자란 대한민국에서 자유롭게 생각하고 자유롭게 말하고 자유롭게 꿈을 말하고 싶습니다."
      ],
      [
        6132,
        "민주주의를 지키는 일에 진보와 보수가 따로 있어선 안됩니다. 그것은 특정 정당을 위한 일이 아니라 우리 모두의 자유와 앞으로 살아갈 대안임을 위한 일이기 때문입니다."
      ],
      [
        6144,
        "우리가 지금 누리고 있는 자유를 앞으로도 당연하게 누릴 수 있는 다인공이기 단절히 바랍니다."
      ],
      [
        6150,
        "감사합니다."
      ],
      [
        6171,
        "판결 불복 정치 보복 탄핵기 추 반대한다! 반대한다!"
      ],
      [
        6177,
        "반대한다! 금동질서 파괴하는 집권 세력 부탁한다!"
      ],
      [
        6186,
        "감사합니다!"
      ]
    ]
  },
  {
    "key": "rally-6191",
    "school": "",
    "who": "사회자 · 다음 발언자 소개",
    "start": 6191,
    "end": 6195,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        6191,
        "네, 감사합니다. 다음 발언자분 바로 모셔 보겠습니다."
      ]
    ]
  },
  {
    "key": "rally-6206",
    "school": "고려대",
    "who": "경영학과",
    "start": 6206,
    "end": 6494,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        6207,
        "네! 말씀드리겠습니다! 여러분 안녕하십니까 고려대학교 경영학과 26학번 …입니다!"
      ],
      [
        6218,
        "불과 며칠 전인 지난 17일 저희 모교인 고려대학교 중앙광장에는 수많은 학생들이 모였습니다!"
      ],
      [
        6225,
        "기말고사 기간이었습니다. 그리고 매서운 추위가 몰아치는 겨울밤이었습니다."
      ],
      [
        6231,
        "그럼에도 학생들은 9시간이 넘도록 자리를 지켰습니다. 그리고 표결참여자 98.4%의 찬성으로 대법원장 탄핵소추 규탄결의안을 통과시켰습니다."
      ],
      [
        6246,
        "학생총회에서 시작한 학생총회는 부산대, 연세대, 서울대, 이대 등 위기를 비롯한 전국의 다양한 대학으로 이어졌습니다."
      ],
      [
        6255,
        "이재명 대통령의 모교인 중앙대도 예외는 아니었습니다. 저는 오늘 이 자리에서 대한민국의 자유민주주의와 법치주의에 관한 제 소신을 한번 말해보고자 합니다."
      ],
      [
        6268,
        "대한민국 헌법 제103조는 이렇게 말합니다. 법관은 헌법과 법률에 의하여 그 양심에 따라 독립하여 심판한다."
      ],
      [
        6279,
        "헌법은 법관에게 대통령의 뜻을 따르라고 하지 않았습니다. 국회의 가수당을 따르라고 하지 않았습니다."
      ],
      [
        6286,
        "오직 헌법과 법률에 따라 독립적으로 판단하라고 명령하였습니다."
      ],
      [
        6292,
        "물론 대법원장도 헌법 위에 존재할 수 있는 건 아닙니다. 위헌 위법행위가 있다면 그에 합당한 책임을 해야겠지요."
      ],
      [
        6300,
        "그러나 판결에 대한 불만과 법관의 위법행위는 엄연히 다른 문제입니다. 이번 조희대 대법원장 탄핵소추는 재판 결과에 따른 정치적 불만에서 비롯된 것이 아니냐는 강한 의혹과 비판을"
      ],
      [
        6313,
        "받고 있습니다. 저는 이러한 의혹에 대해 더불어민주당이 정확하게 설명할 책임이 있다고 생각합니다."
      ],
      [
        6322,
        "탄핵소추의 근거는 정치적 이해관계가 아니라 구체적인 증거와 법리여야만 합니다."
      ],
      [
        6329,
        "여기서 제가 한 가지 근본적인 질문을 여러분께 던지고자 합니다. 지난해 이재명 대통령이 주장한 것처럼 국민에게 직접 선출되었다는 사실이 다른 헌법기관에 비교해 우위의 범한을 의미하는 겁니까?"
      ],
      [
        6344,
        "선출된 권력의 민주적 정당성과 사법부의 헌법적 정당성은 그 근거와 성격을 달리합니다."
      ],
      [
        6351,
        "대통령과 국회는 선거를 통해 권한을 위임받습니다. 사법부 역시 국민이 제정한 헌법에 따라 권한을 부여 받습니다."
      ],
      [
        6359,
        "국민주권과 사법부의 독립은 서로 대립하는 가치가 아닙니다. 국회의 다수의석은 헌법적 한계를 넘어설 수 있는 권한이 아닙니다."
      ],
      [
        6368,
        "선거에서 승리 역시 국가의 모든 권력을 독점할 수 있는 권한을 의미하지 않습니다."
      ],
      [
        6377,
        "2024년 비상계엄 당시에도 헌법은 존재했습니다. 그리고 2026년 오늘에도 동일한 헌법이 존재합니다."
      ],
      [
        6385,
        "대통령이 바뀌었다고 해서 헌법의 의미가 바뀐다고 생각하십니까? 국회의 다수당이 바뀌었다고 해서 법치주의의 기준이 달라진다고 생각하십니까?"
      ],
      [
        6396,
        "제가 생각하는 자유민주주의는 다수의 권력조차 헌법에 의해 제한되는 체제입니다."
      ],
      [
        6403,
        "제가 생각하는 법치주의는 내가 원하지 않은 판결 앞에서도 사법적 독립을 존중하는 원칙입니다 그리고 내가 생각하는 자유는 권력의 허락을 받아야만 행사할 수 있는 권리가 아닙니다 나는"
      ],
      [
        6418,
        "권력이 주인이 바뀔 때마다 원칙이 바뀌는 나라가 아니라 원칙에 따라 모든 권력이 제한되는 나라에서 살아가고 싶습니다 정치적 인해 단계보다 헌법이 우선하고 권력자의"
      ],
      [
        6431,
        "의심보다 법률이 우선한 그런 대한민국에서 살아가고 싶습니다. 대한민국 헌법 제1조는 이렇게 명시합니다."
      ],
      [
        6440,
        "대한민국은 민주공화국이다. 대한민국의 국권, 주권은 국민의힘이고 모든 권력은 국민로부터 나온다."
      ],
      [
        6448,
        "국민로부터 위임한 권력은 결코 헌법 위에 존재할 수 없습니다. 저는 이러한 제 권법적 신념에 따라 대법원장 탄핵소추에 반대하며 이번 탄핵소추에 대한 저의"
      ],
      [
        6461,
        "규탄 입장을 명확히 밝힙니다. 이상입니다. 부모 한번 같이 외쳐도 괜찮겠습니까?"
      ],
      [
        6470,
        "흔들리는 삼권분립 헌정질서 소화자!"
      ],
      [
        6476,
        "사법협박 중단하고 법과 양심 존중하라!"
      ],
      [
        6483,
        "한결불복 정치조복 탄핵소추 반대한다! 반대한다! 반대한다!"
      ],
      [
        6489,
        "헌정질서 파괴하늘 집권세력 균설한다 감사합니다"
      ]
    ]
  },
  {
    "key": "rally-6496",
    "school": "",
    "who": "사회자 · 추가 신청자 확인",
    "start": 6496,
    "end": 6509,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        6496,
        "감사합니다."
      ],
      [
        6497,
        "이분 전에 아까 발언 추가로 하신 분 앞에 나오셔서 … 한 번만 말씀해 주세요."
      ],
      [
        6502,
        "아까 추가로 말씀하신 분. 그다음 발언자 모시겠습니다."
      ],
      [
        6507,
        "… 틀어 주시고요."
      ]
    ]
  },
  {
    "key": "rally-6527",
    "school": "고려대",
    "who": "경영학과",
    "start": 6527,
    "end": 6701,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        6529,
        "저는 대구에서 올라온 고려대 경영학과 26학번에 재학중인 …이라고 합니다 전주하고 이제 여기 계신 모두가 알고 계시는 고려대학교에서 최초로 학생총회가 열리고"
      ],
      [
        6542,
        "그게 도화선이 되어서 전국의 모든 대학교 지성인들이 일어나주었던 점 앞서 발표자께서 말씀해주셨기에 가볍게 생략하도록 하겠습니다 핵심만 빠르게 전달하고 가겠습니다 지금"
      ],
      [
        6555,
        "일하고 있는 조희대 대법원장 탄핵시도가 대한민국이라는 국가의 가장 기본적인 약속을 어기고 있습니다."
      ],
      [
        6562,
        "우리는 모두 공교육으로 삼권분립의 권력 견제가 얼마나 이 나라의 국가 권력을 유지하는데 또 국민들이 주권을 유지하는데 정말 중요한지를 익히 배워서 알고 있습니다."
      ],
      [
        6574,
        "그런데 지금 무엇이 벌어지고 있습니까? 사업부의 수장인 대법원장을 정치적 이해관계에 따라서 탄핵하게 되는 발상은 도저히 납득할 수가 없습니다."
      ],
      [
        6585,
        "탄핵소추는 국회가 가진 권한이지 정치적 이불리에 따라 마음대로 행사할 수 있는 면제부가 되어서는 안됩니다."
      ],
      [
        6593,
        "민주당은 독적으로 할 수 있다는 사실을 그래야만 하는 것처럼 당위성으로 끌고 갔고 그렇게 국가와 국민의 약속이 복치는 무너지고 권력의 행포만 남게 된 지금 저희는 이때까지"
      ],
      [
        6606,
        "정치적인 참여든 치위로 목소리를 내든 대학생의 참여로 자신의 생각을 말하든 그 과정에서 수많은 망설임이 있었고 그 선택의 순간들이 있었지만 이제 우리는 내일도 당연히 그 망설임의 순간과"
      ],
      [
        6619,
        "기회가 주어진다고 믿을 수 없는 세상에 살게 됐습니다. 2026년의 겨울 지금 전국의 대학과 거리는 크리스마스와 연말의 설렘을 누비는 시간이 아니게 됐습니다."
      ],
      [
        6632,
        "학생들이 저마다의 학생총회를 열고 서투름과 어색한 진행이 잇따르지만 별의 안을 올리고 표결을 진행하면서 우리 모두가 알듯이 지독하고도 긴 힘든 시간을 보내고 있습니다."
      ],
      [
        6646,
        "모두가 각자의 사정을 제쳐두고 각자의 이익을 포기하고 한 나라의 국민으로서 그 주권을 행사하고 나라의 유지를 지키기 위해 우리를 포함해서 모두 이 자리에 나와있습니다."
      ],
      [
        6658,
        "제발 이 위태로운 겨울을 보내고 있는 저희 대학생들의 목소리를 어떠한 정치적 이념과 프레임으로 재단하지 말아주십시오."
      ],
      [
        6666,
        "우리는 우리가 말할 주인인 국민의 주권이 통하는 그런 나라에서 살고 싶습니다."
      ],
      [
        6672,
        "발언 마치겠습니다. 감사합니다. 동호판에 도착하겠습니다. 흔들리는 삼권분립 헌정질서 소화자 중단하고 법과"
      ],
      [
        6685,
        "양심 존중하라 정치호복 탄핵소추 반대한다."
      ],
      [
        6694,
        "헌정질서 파괴하는 직권 세력 규탄한다."
      ],
      [
        6700,
        "감사합니다."
      ]
    ]
  },
  {
    "key": "rally-6702",
    "school": "",
    "who": "사회자 · 발언 순서 안내",
    "start": 6702,
    "end": 6709,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        6702,
        "감사합니다. …"
      ],
      [
        6705,
        "네, 바로 다음 분 모셔 볼 수 있도록 하겠습니다."
      ]
    ]
  },
  {
    "key": "rally-6716",
    "school": "전북대",
    "who": "법학전문대학원",
    "start": 6716,
    "end": 6944,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        6719,
        "정치외교학과 경영학과 졸업 이후 현재는 전북대학교 로스쿨에서 2학년으로 재학 중인 …이라고 합니다."
      ],
      [
        6730,
        "사람이 참 많아서 좀 떨리네요. 저는 2년 전 12월 3일 당일에 비상계엄이 선포되자마자 친구와 함께 다른 일을 타고 국회로 가서 비상계엄 해제 목소리를"
      ],
      [
        6743,
        "보탰던 사람입니다. 절대 유너게인 세력이나 극우 세력은 아니고요. 그냥 일반적인 학생입니다."
      ],
      [
        6751,
        "2년 만에 이런 파탄이 나서 다시 국회로 가게 될 거라고는 상상도 하지 못했었습니다."
      ],
      [
        6757,
        "탄핵소추안 가결 규탄에 대해서는 충분히 논의가 이루어지고 있으니 저는 오늘 이 자리에서 조금 다른 차원의 논의를 해보고 싶습니다."
      ],
      [
        6766,
        "최근 우리들의 국회 진입을 막는 등 오늘 우리들의 국회 진입을 막는 등 이견이 나오는 것 같기는 하지만 여당 대표님께서 소통이 부족했다고 하시면서 저희들과 소통을 하시겠다고"
      ],
      [
        6779,
        "하셨습니다. 당연합니다. 소통은 소통해야 합니다. 소통이 민주주의에서 가지는 역할은 엄청나게 크니까요."
      ],
      [
        6788,
        "다만 소통이 이루어지기 위해서는 해당 탄핵을 주도한 정부 여당 정부 여당 측의 탄핵소추안 취하 입장 표명을 전제로 해야 한다고 생각합니다."
      ],
      [
        6803,
        "감사합니다. 민주주의에서 그 역할이 막대한 소통이 부족했음을 스스로도 인정한다면 처음부터 그 논의를 원점 재검토하지 않을 이유가 없다고 생각합니다."
      ],
      [
        6818,
        "조금 쉽게 예를 들어보겠습니다. 어떤 사람의 촬영 역할에 소통이 부족했음을 인정하면서도 단두대에 세워놓고 칼날이 떨어지고 있는 상황에서 소통하겠다?"
      ],
      [
        6829,
        "진정성이 없다고 생각합니다. 우선 떨어지고 있는 칼날을 멈춰 세우고 소통해야 하는 것 아닙니까?"
      ],
      [
        6837,
        "칼날 누워야 할지 말아야 할지 소통도 안해놓고 오븐에 넣어서 굴린... 당이 이미 타고 있는 상황에서 자 이제 소통해보자 하는것이 어떻게 진정성 있는 소통의 태도라고 할 수 있겠습니까 당이"
      ],
      [
        6850,
        "온분에서 꺼낸 다음에 소통하고 대화하는 것이 순리라고 생각합니다 그렇게 하는것이 소통입니다 물론 저도 국회의 탄핵소추 철회 가부에 대해서는 학설 대립이 존재하고 아직까지 헌법재판소에"
      ],
      [
        6863,
        "명확한 입장이 없다고 알고 있습니다. 하지만 정부 여당의 소통 부족이 동민들께 정말 죄송하다고 생각을 하고 정말로 우리들과 소통을 원한다면 진정성 있는 태도를 보여야"
      ],
      [
        6876,
        "할 것 아닙니까? 정부 여당 측이 이러한 입장을 받아들여서 철회 결의를 한다면 해당 판단은 국회가 아닌 헌법재판소의 몫이 되니 전부 여러분 측에서도 최선을 다했다는 얘기를 할 수 있을 것입니다."
      ],
      [
        6888,
        "반대로 설의 결의 없이 그냥 대학생들과 소통을 하겠다는 것은 빵이 구워지고 있는 빵이 타고 있는 상황에서 빵이 다 구워질 때까지 조금만 버텨보겠다는 바락 정도밖에 보이지 않는 것입니다."
      ],
      [
        6901,
        "여의분분법에 익숙하지 않은 우리 학생들을 이용하려는 의도가 아니라는 것을 보이기 위해서는 떨어지는 칼라를 멈춰놓고 소통해야 합니다."
      ],
      [
        6914,
        "그렇지 않으면 대화와 소통을 하고 싶은 게 아니라 그냥 학생들을 불러놓고 대화하는 척 사진만 찍고 싶은 그 때 전형으로 밖에 보이지 않을 것이라고 생각합니다 감사합니다"
      ],
      [
        6927,
        "따라서 다시 한번 주최측에도 요청드리고 싶습니다 탄핵소추안 철회를 전제소권으로 내걸고 그것이 받아들여졌을 때 소통에 적극적으로 나서주시면 감사하겠습니다"
      ],
      [
        6940,
        "이상으로 바로 마무리하겠습니다 감사합니다"
      ]
    ]
  },
  {
    "key": "rally-6947",
    "school": "",
    "who": "사회자 · 구호 생략과 마지막 발언자 소개",
    "start": 6947,
    "end": 6958,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        6947,
        "시간상 구호는 생략하고 바로 다음 분 모실 수 있도록 하겠습니다."
      ],
      [
        6954,
        "큰 박수 부탁드립니다. 마지막 발언자이십니다."
      ]
    ]
  },
  {
    "key": "rally-6958",
    "school": "고려대",
    "who": "보건정책관리학부",
    "start": 6958,
    "end": 7135,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        6960,
        "마지막 발언 순서 받게 돼서 되게 영광이고 여러분들 많이 추우시니까 최대한 빨리 제 입장 전달하고 내려가도록 하겠습니다."
      ],
      [
        6968,
        "사람이 바뀌어도 원칙은 바뀌어선 안됩니다. 고려대학교 학우 여러분 그리고 함께해주시는 대학생 여러분들 안녕하십니까."
      ],
      [
        6977,
        "저는 보건정책관리학부 22학번 …입니다."
      ],
      [
        6983,
        "학생총회 다음날에 외할머니께 외할머니가 여수에 사시는데 전화가 왔습니다."
      ],
      [
        6989,
        "조희가 너도 배모 나가서 단상 앞에서 말하고 그런거 아니지? 할머니 저 쪽수만 치는거 왔어요 이렇게 말씀드렸습니다."
      ],
      [
        6997,
        "그랬던 제가 오늘은 귀여이 단상에 올라왔습니다."
      ],
      [
        7004,
        "2024년 12월 3일 밤 저는 훈련병 신고도로 유통훈련소에 있었습니다."
      ],
      [
        7011,
        "출출건기에 국가 비상사표 소심을 들었고 국가 훈련은 무기한 연기됐습니다. 솔직히 너무 무서웠습니다."
      ],
      [
        7019,
        "SNS로 주말광장 학우님들을 보면서 인간인이었다면 함께 했을텐데 싶었습니다."
      ],
      [
        7025,
        "그 마음으로 저는 지금 여러분들과 함께 하고 있습니다."
      ],
      [
        7031,
        "반대든 입법구도 탄핵소추권을 남용해서는 안됩니다."
      ],
      [
        7037,
        "그 이대의 비도원장을 무조건 수준할 생각에 푹 얻었습니다. 하지만 빠른 파기환소, 부작위로 명령된 미흡한 계열들 그리고 특권의 다른 포부개처"
      ],
      [
        7052,
        "파견할 만큼 준비하십니까? 반대로 사실지 우리가 큰 사법개혁과 대통령 사건 조작기소 의혹 특정인 행정부 수장의 연달과 연필을 위한 이해충돌이 없는지 입법부와"
      ],
      [
        7065,
        "소록부는 왜 곡소리를 내지 못합니까?"
      ],
      [
        7071,
        "갈등이 형의 손을 달릴 땐 우리는 이렇게 말합니다. 이어서는 안 됐지만 탄핵소추가 이루어진 이상 대법원장은 현재에서 그리고 대통령은 법정에서 호가 중도로"
      ],
      [
        7084,
        "판단 받으십시오. 대형 앞에서 법칙을 외치면 무릎아!"
      ],
      [
        7090,
        "지지하는 권력앞에서 침묵한다면 그 원칙은 도대체 무슨 의미가 있었을까요?"
      ],
      [
        7096,
        "대통령은 마지막으로 이렇게 저한테 말씀하셨습니다. 도리가, 대통령은 몰라. 다수는 그런 곳 나가지 말았으면 쓰겠다."
      ],
      [
        7104,
        "맞습니다. 대통령이 누가 될지, 어느 당이 다수가 될지 사람 일은 아무도 모릅니다."
      ],
      [
        7111,
        "그래서 사람은 바뀌어도 원칙은 바뀌어서는 안 된다고 말씀드리고 싶습니다. 정권은?"
      ],
      [
        7117,
        "정권은 유한하지만 대한민국은 우리가 사랑하는 대한민국 모두 오래 존속해야 마땅합니다."
      ],
      [
        7126,
        "내 자유권이 존재한 등 여러분을 부디 부끄럽지 않은 법치주의와 민주주의를 지켜냅시다."
      ],
      [
        7132,
        "여의도 갑시다."
      ]
    ]
  },
  {
    "key": "rally-7144",
    "school": "",
    "who": "사회자 · 사전 행사 마무리",
    "start": 7144,
    "end": 7152,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        7144,
        "네, 저희 식전 행사를 모두 마쳐 봤습니다."
      ],
      [
        7147,
        "지금까지 자유발언 해 주신 모든 학우님께 큰 박수 부탁드립니다."
      ]
    ]
  },
  {
    "key": "rally-7164",
    "school": "",
    "who": "사회자 · 신촌 본행사 시작",
    "start": 7164,
    "end": 7176,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        7164,
        "자, 이제 신촌의 본행사를 시작하겠습니다."
      ],
      [
        7168,
        "다 같이 카운트 … 하겠습니다."
      ],
      [
        7171,
        "3, 2, 1. 시작하겠습니다."
      ]
    ]
  },
  {
    "key": "rally-7179",
    "school": "",
    "who": "공동사회자 · 인사와 공동행동 소개",
    "start": 7179,
    "end": 7204,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        7179,
        "전국의 대학생 여러분, 그리고 오늘 이 자리에 함께해 주신 모든 여러분들, 반갑습니다."
      ],
      [
        7187,
        "정식으로 인사드리겠습니다. 저는 한국외국어대학교 총학생회장을 …"
      ],
      [
        7192,
        "현재 … 사무처장으로서 민주헌정질서 수호를 위한 전국대학 총학생회 공동행동의 실무를 총괄하고 있는 …입니다."
      ],
      [
        7200,
        "반갑습니다."
      ]
    ]
  },
  {
    "key": "rally-7204",
    "school": "",
    "who": "공동사회자 · 인사와 진행 안내",
    "start": 7204,
    "end": 7227,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        7204,
        "네, 다시 인사드리겠습니다."
      ],
      [
        7205,
        "저는 지난 2024년 고려대학교 … 총학생회장을 지냈던 …이라고 합니다."
      ],
      [
        7216,
        "오늘 전국 대학생 총궐기 대회의 공동사회를 맡게 되었는데요."
      ],
      [
        7221,
        "네, 여러분들 저희 최대한 열심히 할 테니까 함께해 주시길 부탁드리겠습니다."
      ]
    ]
  },
  {
    "key": "rally-7228",
    "school": "",
    "who": "사회자 · 대회 취지와 개회 선언",
    "start": 7228,
    "end": 7283,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        7228,
        "오늘 우리는 강의실을 나서 거리로 나왔습니다."
      ],
      [
        7231,
        "시험이 끝나고 한 해를 마무리하며 저마다의 일상으로 돌아가야 할 시기에 대한민국 민주주의를 걱정하며 신촌 이곳에 모였습니다."
      ],
      [
        7242,
        "우리는 서로 다른 정치적 견해를 가지고 있을 수 있습니다."
      ],
      [
        7245,
        "지지하는 정당이 다를 수 있고 지난 선거에서 서로 다른 후보에게 투표했을 수도 있습니다."
      ],
      [
        7252,
        "오늘 이 자리에서는 그러한 차이를 …"
      ],
      [
        7255,
        "대한민국의 헌정질서와 사법부의 독립에 관한 대학생들의 목소리를 나누고자 합니다."
      ],
      [
        7260,
        "오늘 이곳에서 나누는 모든 이야기와 우리의 발걸음이 대한민국 민주주의를 더욱 깊이 고민하는 계기가 되기를 바랍니다."
      ],
      [
        7270,
        "이에 지금부터 민주헌정질서 수호를 위한 전국대학 총학생회 공동행동이 주최하는 2026년 12월 23일 전국 대학생 총궐기 대회의 개회를 선언합니다."
      ]
    ]
  },
  {
    "key": "rally-7285",
    "school": "",
    "who": "사회자 · 국민의례와 안전 안내",
    "start": 7285,
    "end": 7305,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        7285,
        "먼저 국민의례가 있겠습니다."
      ],
      [
        7287,
        "학우 여러분들께서는 조금 번거로우시겠지만 스트레칭도 할 겸 일어나셔서 전면에 있는 국기를 향해 주시길 바랍니다."
      ],
      [
        7297,
        "혹시라도 일어나시다가 부딪혀서 사고가 나지 않도록 … 해 주시고요."
      ]
    ]
  },
  {
    "key": "rally-7306",
    "school": "",
    "who": "사회자 · 기립과 음향 확인",
    "start": 7306,
    "end": 7315,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        7306,
        "저희 … 뒤에 계신 분들이 살짝 일어나 … "
      ],
      [
        7311,
        "… 확인 잘 되었고요."
      ]
    ]
  },
  {
    "key": "rally-7316",
    "school": "",
    "who": "국민의례 · 국기에 대한 맹세 일부",
    "start": 7316,
    "end": 7330,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        7316,
        "나는 자랑스러운 태극기 …"
      ],
      [
        7320,
        "자유롭고 정의로운 대한민국의 … 영광을 …"
      ],
      [
        7325,
        "충성을 다할 것을 …"
      ]
    ]
  },
  {
    "key": "rally-7341",
    "school": "",
    "who": "사회자 · 국민의례 재진행 요청",
    "start": 7341,
    "end": 7349,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        7341,
        "국민의례는 이렇게 경건하게 해야 되지 않을까요?"
      ],
      [
        7345,
        "혹시 음향이 가능하시다면 한 번만 다시 할 수 있을까요?"
      ]
    ]
  },
  {
    "key": "rally-7349",
    "school": "",
    "who": "현장 응답 · 재진행 동의",
    "start": 7349,
    "end": 7350,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        7349,
        "좋습니다."
      ]
    ]
  },
  {
    "key": "rally-7350",
    "school": "",
    "who": "진행 안내 · 국민의례 순서 조정",
    "start": 7350,
    "end": 7366,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        7350,
        "불가능하다고 하신다면 뭐 어쩔 수 없겠지만 …"
      ],
      [
        7355,
        "괜찮으실까요? 어디에 확인을 … 하는 거죠?"
      ],
      [
        7359,
        "이거 국민의례 방금 좀 다시 시작하는 게 나을 것 같습니다. 제대로 안 했어 가지고."
      ]
    ]
  },
  {
    "key": "rally-7373",
    "school": "",
    "who": "사회자 · 국기에 대한 경례",
    "start": 7373,
    "end": 7387,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        7373,
        "네, 여러분들 다시 한번 해 보도록 하겠습니다."
      ],
      [
        7379,
        "여러분들 앞에 국기를 바라보며 국기에 대하여 경례!"
      ]
    ]
  },
  {
    "key": "rally-7401",
    "school": "",
    "who": "국민의례 · 국기에 대한 맹세 재진행",
    "start": 7401,
    "end": 7416,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        7401,
        "나는 자랑스러운 태극기 …"
      ],
      [
        7404,
        "자유롭고 정의로운 … 영광을 위해"
      ],
      [
        7409,
        "충성을 다할 것을 굳게 …"
      ]
    ]
  },
  {
    "key": "rally-7424",
    "school": "",
    "who": "사회자 · 제창 순서 안내",
    "start": 7424,
    "end": 7438,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        7424,
        "바로."
      ],
      [
        7429,
        "이어서 애국가를 제창하도록 하겠습니다."
      ],
      [
        7432,
        "애국가는 반주에 맞춰 1절만 제창하도록 하겠습니다."
      ]
    ]
  },
  {
    "key": "rally-7511",
    "school": "",
    "who": "사회자 · 묵념 안내",
    "start": 7511,
    "end": 7522,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        7511,
        "이어서 순국선열과 호국영령 그리고 대한민국의 민주주의를 위해 헌신하신 분들을 기리며 묵념하겠습니다."
      ],
      [
        7519,
        "일동 묵념."
      ]
    ]
  },
  {
    "key": "rally-7590",
    "school": "",
    "who": "사회자 · 착석과 안전 안내",
    "start": 7590,
    "end": 7616,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        7590,
        "바로. 모두 자리에 앉아 주시기 바랍니다."
      ],
      [
        7606,
        "앉으실 때도 혹시라도 간격 때문에 다른 학우들과 부딪히지 않도록 여러분들 주의해 주시기 바랍니다."
      ]
    ]
  },
  {
    "key": "rally-7618",
    "school": "",
    "who": "사회자 · 경과 보고 소개",
    "start": 7618,
    "end": 7635,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        7618,
        "네, 진행하도록 하겠습니다."
      ],
      [
        7621,
        "먼저 오늘 우리가 이 자리에 모이게 된 배경과 지난 2주간의 경과를 먼저 살펴보도록 하겠습니다."
      ],
      [
        7628,
        "이번 공동행동의 실무를 총괄하고 있는 … 사무처장께서 직접 보고해 주시겠습니다."
      ]
    ]
  },
  {
    "key": "rally-7635",
    "school": "",
    "who": "사무처장 · 탄핵소추 경과와 공동행동의 구성 취지",
    "start": 7635,
    "end": 7926,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        7635,
        "… 12월 9일 조희대 대법원장에 대한 탄핵소추안이 발의되었습니다."
      ],
      [
        7641,
        "이튿날인 12월 10일 국회 재적 … 가운데 180명이 표결에 참여하여"
      ],
      [
        7649,
        "찬성 169표, 반대 4표, 기권 3표, 무효 4표로 가결되었습니다."
      ],
      [
        7656,
        "탄핵소추안에서는 12·3 비상계엄 당시 사법권 보호 조치 미흡, 당시 유력 대통령 후보의 공직선거법 위반 사건에 대한 이례적인 재판 진행,"
      ],
      [
        7667,
        "대법관 임명 제청 … 내란 관련 사건의 재판 절차상 하자,"
      ],
      [
        7673,
        "국회 출석, 증인 선서, 증언 거부, … 업무추진비 집행의 위법성 주장 … 사유로 제시하고 있습니다."
      ],
      [
        7683,
        "탄핵소추안이 가결되고 소추의결서가 송달됨에 따라 조희대 대법원장의 직무는 정지되었습니다."
      ],
      [
        7690,
        "이제는 헌법재판소가 대상자의 헌법·법률 위반 여부와 탄핵소추안에 담긴 내용들이 파면을 정당화할 만큼 중대한 사유인지를 심리하는 절차로 넘어가게 되었습니다."
      ],
      [
        7703,
        "대학 사회는 이 과정에서 몇 가지 기본적인 문제를 제기해 왔습니다."
      ],
      [
        7708,
        "첫째, 대법원장을 탄핵소추할 만한 헌법·법률 위반의 근거가 충분히 확인되었는지."
      ],
      [
        7714,
        "둘째, 사법부 수장의 직무를 정지시키는 중대한 결정을 내리기에 앞서 국회는 충분한 조사와 숙의를 거쳤는지."
      ],
      [
        7723,
        "셋째, 재판 결과에 대한 정치적 이견과 법관의 탄핵 사유는 명확하게 … 되었는지."
      ],
      [
        7731,
        "이러한 문제의식에서 전국 각 대학 총학생회 차원의 논의가 시작되었습니다."
      ],
      [
        7738,
        "이어서 민주헌정질서 수호를 위한 … 공동행동의 구성 경위를 말씀드리겠습니다."
      ],
      [
        7745,
        "… 처음으로 현직 대법원장이 탄핵심판을 받게 된 이번 사태는 우리에게 중요한 질문을 던졌습니다."
      ],
      [
        7753,
        "국가 권력은 서로를 어떻게 견제해야 하는지 그리고 그 과정에서 사법부의 독립과 민주헌정질서는 어떻게 지켜져야 하는지에 대한 질문이었습니다."
      ],
      [
        7765,
        "탄핵은 헌법이 정한 권력 통제의 수단입니다. 그러나 그 권한 역시 헌법적 요건과 절차에 따라 신중하게 행사되어야 합니다."
      ],
      [
        7775,
        "특히 사법부를 향한 탄핵소추는 법적 책임을 묻는 정당한 절차인지, 재판의 독립을 위협하는 정치적 압력인지 엄격하게 따져 물어야 할 것입니다."
      ],
      [
        7787,
        "우리는 이번 사태가 특정 인물에 대한 찬반이나 정당 간의 대립만으로 … 안 된다고 생각합니다."
      ],
      [
        7796,
        "권력분립과 법치주의는 누구에게 유리한 결과를 가져오는지에 따라 선택적으로 존중할 수 있는 원칙이 아니기 때문입니다."
      ],
      [
        7805,
        "이러한 원칙이 흔들릴 때 그 영향은 우리 사회 전체와 시민 개개인의 권리에 미치게 됩니다."
      ],
      [
        7813,
        "이러한 문제의식을 바탕으로 이번 탄핵소추안 통과 사태를 함께 살펴보고 대학생으로서 목소리를 내기 위해 민주헌정질서 수호를 위한 … 공동행동을 구성하게 되었습니다."
      ],
      [
        7830,
        "이번 집회의 입장은 분명합니다. 대법원장 탄핵소추에 반대합니다."
      ],
      [
        7835,
        "그러나 이것이 대법원장에게 어떠한 책임도 물을 수 없다는 뜻은 아닙니다."
      ],
      [
        7840,
        "탄핵소추안에 적힌 사건들과 … 관련한 비판의 목소리도 충분히 듣고 있습니다."
      ],
      [
        7847,
        "그러나 개별 재판의 진행 과정과 결과에 대한 정치적 불만이 법관에 대한 탄핵소추의 동기가 된다면 그 영향은 대법원장 한 사람에게 그치지 않습니다."
      ],
      [
        7860,
        "집권 세력의 입장에 부합하지 않는 판결을 내린 법관은 누구든 탄핵의 대상이 될 수 있다는 압박으로 이어질 것입니다."
      ],
      [
        7868,
        "국회는 대법원의 상급 기관이 아니며 의석수가 재판의 당부를 … 기준이 될 수 없습니다."
      ],
      [
        7876,
        "그럼에도 우리는 이 자리에서 나오는 모든 대학생의 이야기를 들을 것입니다."
      ],
      [
        7882,
        "우리의 뜻이 명확하다고 해서 누군가의 목소리를 비난하거나 막지 않을 것입니다."
      ],
      [
        7889,
        "서로 다른 대학에 속한 우리가 공동행동이라는 이름으로 함께하는 이유는 분명합니다."
      ],
      [
        7895,
        "민주주의를 지탱하는 제도와 원칙의 문제를 우리 자신의 문제로 받아들이고 이에 대한 생각과 책임을 함께 나누기 위해서입니다."
      ],
      [
        7905,
        "우리는 사실과 절차를 면밀히 살피고 서로의 의견을 경청하며 민주헌정질서를 지키기 위해 필요한 목소리를 내고자 합니다."
      ],
      [
        7915,
        "오늘 이 자리 역시 그 뜻을 확인하고 함께 방향을 … 자리를 만들고자 하는 공동행동의 취지 역시 이것과 연결되어 있습니다."
      ]
    ]
  },
  {
    "key": "rally-7929",
    "school": "",
    "who": "사회자 · 공동행동 참여 대학 소개와 참석자 감사",
    "start": 7929,
    "end": 8032,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        7929,
        "네, 그렇다면 저희 이렇게 오늘 총궐기 집회 공동행동에 함께 참여해 주시는 대학 … "
      ],
      [
        7936,
        "… 설명을 좀 진행을 하도록 하겠습니다."
      ],
      [
        7940,
        "여러 차례의 회의와 수렴을 거쳐서 오늘의 자리를 마련해 주신, 그리고 준비를 해 주신 전국의 대학 총학생회 관계자 여러분들께 먼저 감사의 인사 드리겠습니다."
      ],
      [
        7954,
        "그리고 함께 마련해 주시고 이 자리에 함께해 주신 전국의 대학들을 소개하도록 하겠습니다."
      ],
      [
        7962,
        "가나다 순서입니다."
      ],
      [
        7964,
        "건국대학교, 경희대학교, 고려대학교, … 동명대학교, 부산대학교, 서강대학교, 서울과학기술대학교, 서울대학교, 서울시립대학교, 서울신학대학교, … 연세대학교, 제주대학교, … 충북대학교, 한국외국어대학교, 한동대학교, 한양대학교,"
      ],
      [
        7992,
        "… 지스트, 카이스트. 이상입니다."
      ],
      [
        8000,
        "그리고 오늘 소속 대학의 참여 여부와 관련 없이 전국 각지에서 이렇게 개인의 소신에 따라 이곳까지 발걸음해 주신 전국의 모든 대학생 여러분들,"
      ],
      [
        8014,
        "마지막으로 우리 대학생의 목소리에 관심을 가지고 …"
      ],
      [
        8027,
        "참석해 주신 모든 분들께 진심으로 감사드립니다."
      ]
    ]
  },
  {
    "key": "rally-8032",
    "school": "",
    "who": "경과 보고 · 전국 대학생 총의 조사 부분 집계",
    "start": 8032,
    "end": 8196,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        8032,
        "이어 전국 대학생 총의 조사의 주요 결과를 보고드리겠습니다."
      ],
      [
        8037,
        "지금부터 말씀드리는 내용은 12월 20일 집계된 응답 1만 3,803건을 기준으로 합니다."
      ],
      [
        8045,
        "현재 집계표에 부분 집계로 표시되어 있는 만큼 추후 확인과 추가 집계에 따라 수치가 달라질 수 있다는 점을 먼저 안내드립니다."
      ],
      [
        8055,
        "먼저 조희대 대법원장 탄핵소추안 통과에 대한 입장입니다."
      ],
      [
        8059,
        "반대 응답은 1만 3,082건으로 전체의 약 94.8%였습니다."
      ],
      [
        8069,
        "찬성은 약 3.7%, 판단하기 어렵거나 잘 모르겠다는 응답은 약 1.5%였습니다."
      ],
      [
        8076,
        "이번 조사에 참여한 응답자 … 탄핵소추안 통과에 반대하는 의견이 뚜렷하게 나타났습니다."
      ],
      [
        8083,
        "반대 이유를 복수로 선택하는 문항에서는 반대 응답자의 약 94.3%가 정치적 탄핵소추권 남용으로 삼권분립과 사법부의 독립성이 훼손될 수 있다는 우려를 선택했습니다."
      ],
      [
        8098,
        "소추 사유가 타당하지 않거나 탄핵에 이를 만큼 중대하지 않다는 응답도 약 75.3%였습니다."
      ],
      [
        8106,
        "발의와 가결 과정의 적절성 그리고 대법원장 직무 정지에 따른 사법행정 공백을 우려하는 응답은 약 55%였습니다."
      ],
      [
        8114,
        "한편 찬성 응답자들은 국회의 정당한 헌법적 권한 행사라는 점, 그리고 사법부에 대한 견제, 감시의 필요성 등을 주된 이유로 선택하였습니다."
      ],
      [
        8126,
        "다음은 전국 대학이 어떤 방향으로 공동 입장을 발표해야 하는지에 관한 결과입니다."
      ],
      [
        8131,
        "전체 응답자의 84.6%는 탄핵소추에 반대하는 입장을 표명해야 한다라고 답했습니다."
      ],
      [
        8138,
        "직접적인 찬반 표명 없이 헌법적 원칙과 절차 준수를 강조해야 한다는 응답은 약 11.5%였습니다."
      ],
      [
        8148,
        "구체적인 활동에 대해서도 높은 찬성 비율이 나타났습니다."
      ],
      [
        8152,
        "대체로 찬성과 매우 찬성을 합하면 전국 대학생 공동성명 발표에는 약 95.4%, 공동 기자회견 개최에는 약 90.4%가 찬성하였습니다."
      ],
      [
        8163,
        "공동 입장을 정리하고 이를 공개적으로 전달하는 활동에 많은 응답자가 동의하였습니다."
      ],
      [
        8171,
        "이번 결과는 조사에 참여한 응답자들의 의견을 집계한 것입니다."
      ],
      [
        8176,
        "이를 모든 대학생의 의견과 동일하다고 볼 수는 없겠으나 참여자 다수가 이번 탄핵소추에 반대하며 공동의 입장 표명을 바라고 있다는 점은 확인할 수 있었습니다."
      ],
      [
        8189,
        "조사에 참여해 주신 학우 여러분들께 대단히 감사드립니다."
      ],
      [
        8192,
        "이상으로 총의 조사 주요 결과 보고를 마치겠습니다."
      ]
    ]
  },
  {
    "key": "rally-8197",
    "school": "",
    "who": "사회자 · 조사 보고 마무리",
    "start": 8197,
    "end": 8203,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        8197,
        "이렇게 우리는 … 총의를 다시 한번 확인했습니다."
      ]
    ]
  },
  {
    "key": "rally-8205",
    "school": "",
    "who": "현장 안내 · 흔들리는 단상에 올라오지 말라는 요청",
    "start": 8205,
    "end": 8212,
    "stage": "신촌",
    "flag": "화자 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        8205,
        "올라오시면 진짜 위험해요. 여기 흔들려 가지고."
      ],
      [
        8207,
        "네, 올라오지 마세요. 올라오지 마세요. 올라오지 마세요."
      ],
      [
        8209,
        "올라오지 마세요. 올라오지 마세요."
      ],
      [
        8211,
        "죄송합니다."
      ]
    ]
  },
  {
    "key": "rally-8213",
    "school": "",
    "who": "현장 구호 · 삼권분립과 헌정질서 수호 선창",
    "start": 8213,
    "end": 8217,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        8213,
        "흔들리는 삼권분립 헌정질서 수호하자!"
      ]
    ]
  },
  {
    "key": "rally-8218",
    "school": "",
    "who": "현장 구호 · 법과 양심 존중",
    "start": 8218,
    "end": 8223,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        8218,
        "사법 압박 중단하고 법과 양심 존중하라!"
      ]
    ]
  },
  {
    "key": "rally-8223",
    "school": "",
    "who": "참가자 응답 · 법과 양심 존중",
    "start": 8223,
    "end": 8225,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        8223,
        "존중하라! 존중하라! 존중하라!"
      ]
    ]
  },
  {
    "key": "rally-8225",
    "school": "",
    "who": "현장 구호 · 탄핵소추 반대 일부",
    "start": 8225,
    "end": 8230,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        8225,
        "… 탄핵소추 반대한다!"
      ]
    ]
  },
  {
    "key": "rally-8230",
    "school": "",
    "who": "참가자 응답 · 탄핵소추 반대",
    "start": 8230,
    "end": 8232,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        8230,
        "반대한다! 반대한다! 반대한다!"
      ]
    ]
  },
  {
    "key": "rally-8232",
    "school": "",
    "who": "현장 구호 · 헌정질서 관련 선창 일부",
    "start": 8232,
    "end": 8239,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        8232,
        "헌정질서 파괴하는 …"
      ]
    ]
  },
  {
    "key": "rally-8244",
    "school": "",
    "who": "사회자 · 이동과 의료 지원 안내 및 자유발언 예고",
    "start": 8244,
    "end": 8284,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        8244,
        "이어서 저희 학우님들의 말씀을 이어서 들어 볼 수 있도록 하겠습니다. 그전에 잠시 안내 말씀을 드리면"
      ],
      [
        8252,
        "화장실 가고 싶은 분들은 그 자리에서 일어나셔서 스태프의 도움을 받아 화장실에 가시면 되고요."
      ],
      [
        8257,
        "그리고 또 … 몸이 아프신 분들은 저희를 의료 지원해 주시는 … 부스에 가서 도움을 받으시면 됩니다."
      ],
      [
        8265,
        "그리고 다시 한번 말씀드리지만 저희는 어느 정치적 세력과도 결탁하지 않으며 …"
      ],
      [
        8270,
        "특히 우리나라의 … 질서를 … 세력에도 … "
      ],
      [
        8280,
        "이어서 학우 여러분의 자유발언을 듣겠습니다."
      ]
    ]
  },
  {
    "key": "rally-8316",
    "school": "",
    "who": "기계공학과",
    "start": 8303,
    "end": 8524,
    "stage": "신촌",
    "flag": "학교명 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        8303,
        "시작하기 전에 태극기 안 뒤집혔나 한번 … 확인하고 가겠습니다."
      ],
      [
        8311,
        "안녕하십니까. … 기계공학과 …입니다."
      ],
      [
        8317,
        "대한민국 헌법은 권력을 셋으로 나눴습니다. 서로를 견제해 누구도 헌법 위에 서지 못하게 하기 위함입니다."
      ],
      [
        8325,
        "그런데 지난 12월 10일 국회는 헌정사상 처음으로 대법원장에 탄핵소추하였습니다."
      ],
      [
        8332,
        "의성이 많다고 해서 무엇이든 해도 되는 것은 아닙니다. 의성이 힘으로 사업부를 힘들 때 무너지는 것은 판사의 자리만이 아닙니다."
      ],
      [
        8341,
        "권리를 빼앗긴 국민이 마지막으로 계획했고 또한 무너지는 것입니다. 그런데 지금 그 법원조차 흔들리고 있습니다 법원이 권력의 눈치를 보느라 제대로 심리하지 못한다면 심의를"
      ],
      [
        8354,
        "인정하고도 회복할 길을 열어주지 않는다면 우리의 권리는 어떤 절차로도 되찾을 수 없는 소열된 권리가 됩니다 그래서 우리가 법원을 지켜야 합니다 이것이 집권자인 국민이 헌정질서를 지키는"
      ],
      [
        8367,
        "길입니다 임진왕이 붙습니다 대법원의 한석수 전 총리 판결에 문의가 대원장 편하게 선언하였습니다."
      ],
      [
        8377,
        "그런데 석주안에는 판결이 아니라 재판의 절차가 문제라고 적었습니다."
      ],
      [
        8383,
        "그 중 하나가 이재명 대통령의 선거법 사건을 너무 빨리 재판했다는 것입니다."
      ],
      [
        8393,
        "그런데 지금 법에 따라 재판한 법원의 수장이 심판대에 섰습니다. 이것이 정치 부복이 아니고 무엇입니까?"
      ],
      [
        8403,
        "학우 여러분 정치는 우리를 편으로 갈랐습니다. 남자가 여자로 가르고 청년과 기상세대로 갈랐습니다."
      ],
      [
        8411,
        "그리고 어느새 우리도 서로를 미워하고 있었습니다. 우리 청년은 다 나아야 합니다."
      ],
      [
        8417,
        "미워하기보다 마주보고 서로는 이겨야 할 적이 아니라 같은 문제를 함께 풀어나가야 할 동료입니다."
      ],
      [
        8424,
        "우리가 하나로 뭉칠 때 비로소 그 다음이 있습니다. 우리에게는 헌법을 지키고 더 나은 나라를 다음 세대에 돌려줘야 할 의무가 있습니다."
      ],
      [
        8434,
        "자유민주주의에 있어서 아닌 것은 아니라고 말하고 어제 내..."
      ],
      [
        8450,
        "이 부끄러운 민주주의를 다음 세대에 불려줄 수는 없습니다 불안전의 힘을 강타할 것인가 아니면 불안전한 권력의"
      ],
      [
        8463,
        "힘을 가지고 우리가 다음 행동으로 이어갈 것인가 우리는 다시 한번 생각할 필요가 있다고 생각합니다 복제는 말로 멈추지 않습니다 자유를 빼앗고 국민주권을 무너뜨리고 권력을"
      ],
      [
        8476,
        "상여한 체제는 스스로 그 권력을 내놓지 않을 거라고 생각합니다. 변제받지 않은 권력은 독재로 갈 수밖에 없습니다."
      ],
      [
        8484,
        "그렇다면 이제 우리는 무엇을 해야 할지 우리는 이제 그 답을 쓸 때가 왔다고 생각합니다."
      ],
      [
        8490,
        "감사합니다. 서로 외치로 환불하겠습니다."
      ],
      [
        8496,
        "흔들리는 상당불립 고정심사 소원이야!"
      ],
      [
        8502,
        "사법 압박 중단하고 복부영신 존중하라!"
      ],
      [
        8509,
        "전달불복 종식호복 한의소추 반갑갑갑갑갑갑갑갑갑갑갑갑갑갑갑"
      ],
      [
        8519,
        "감사합니다."
      ]
    ]
  },
  {
    "key": "rally-8532",
    "school": "",
    "who": "사회자 · 자유발언과 마이크 반납 안내",
    "start": 8532,
    "end": 8545,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        8532,
        "네, 감사히 잘 들었습니다."
      ],
      [
        8534,
        "저희 계속해서 학우분들 자유발언 들어 보도록 하겠습니다."
      ],
      [
        8539,
        "다음 분이실까요?"
      ],
      [
        8540,
        "올라와서 끝나시면 마이크 저한테 주고 가시면 됩니다."
      ]
    ]
  },
  {
    "key": "rally-8560",
    "school": "서울시립대",
    "who": "신촌 본행사 발언",
    "start": 8551,
    "end": 8802,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        8551,
        "안녕하십니까. 저는 민중 서울시립대학교 … 25학번 …입니다."
      ],
      [
        8562,
        "지난 2024년 12월 3일 윤석열은 위성적이고 불법적인 비상계엄을 선포했습니다."
      ],
      [
        8570,
        "2005년생인 제 입장에서는 역사교과서에서나 나올 급한 그런 네라니니가 제 눈앞에서 보여서 다행인데 굉장히 믿기지 않았습니다."
      ],
      [
        8580,
        "그런데 그로부터 2년밖에 지나지 않은 지금 여당은 마치 윤석열이 군대를 동원하여 국회를 장악하려 했듯이 탄핵소추권을"
      ],
      [
        8593,
        "무리하게 동원하여 사업부를 장악하려고 하고 있습니다."
      ],
      [
        8599,
        "저희는 초등학교 4학년 때부터 사회과 학문을 통해서 적어도 10년 이상 동안 민주주의란 무엇인가를 학교에서 배웠습니다."
      ],
      [
        8608,
        "어린 시절 부모님의 손을 잡고 비밀투표 원체에 따라 한때 지표장의 가치만 밖에서 기다리며 민주주의를 직접 느끼면서 자라왔습니다."
      ],
      [
        8619,
        "저희에게 민주주의를 가르쳐주신 분들께서 정작 저희가 배운대로 민주주의를 실천하려니 당혹스러워하시는 모습이 정말로 아이러니했습니다."
      ],
      [
        8633,
        "여당은 초기는 충분했으나 설득이 부족했다고 이야기했습니다. 김민석 더불어민주당 대표 같은 경우는 대학생들과 언제 어디서는 소통하시겠다고 말씀했습니다."
      ],
      [
        8644,
        "그렇다면 한가지 여쭙겠습니다 저희를 설득하실 준비만큼이나 저희에게 설득당하실 준비를 혹시 해보신 적이 있으신지..."
      ],
      [
        8656,
        "아마 안해봤을 것 같은데... 별도 안해봤을 것 같다고 생각합니다 아무튼 이미 탈에게 나이크를 선정하는 그런거는 굉장히 많습니다 항상"
      ],
      [
        8669,
        "저희 집 앞에서만 그 현수막이 10m마다 하나씩 있습니다 심지어 저희 아까전에 이제..."
      ],
      [
        8677,
        "시작하면서도 여기서 대표님께서 말해주기도 했었고 저희는 이 내용에 대해서 굉장히 많이 읽었고 굉장히 많이 들었고 굉장히"
      ],
      [
        8690,
        "많이 고민을 했습니다 그리고 저희의 결론은 탄핵의 반대인자인 것입니다 그렇지만 오늘 당당 5일만에고 제가 이걸"
      ],
      [
        8703,
        "준비하는 과정에서 의미하는 엠벤이나 같은 여러 언론사에서 민주당의 국회의원이 출연하시러 탄핵의"
      ],
      [
        8717,
        "이유가 충분히 논의되지 않았기 때문에 그러니까 저희가 이것을 충분히 몰랐기 때문에 탄핵을 공개하는 것으로 주장하고 있습니다."
      ],
      [
        8728,
        "어째서 대문인들의 판단에는 미숙함을 의심하면서 나이가 많이 든 정치인들의 판단에는 노소함을 의심해서는 안 되는 것일까요?"
      ],
      [
        8738,
        "그래서 저희는 저희는 이 비상적이고 예외적인 상황에 의해 비상적이고 예외적인"
      ],
      [
        8751,
        "상황에 의한 탄핵소추 조건을 국민의 의사에 반하여 남발하는 더불어민주당 이 둘이 국민로부터 위임받은 권력을 국민의 의사에 반하여 해받는다는 점에서 양자는 완전히 동일하다고 생각합니다."
      ],
      [
        8765,
        "제가 지금 민주주의도 제가 지키려고 하는 민주주의도 달라진 것은 없습니다. 감사합니다."
      ],
      [
        8773,
        "마지막으로 후 외치고 마무리하겠습니다. 흔들리는 통과 물리 환경질서 추구하자!"
      ],
      [
        8779,
        "사법 압박 중단하고 법과 양심 존중하라!"
      ],
      [
        8788,
        "환경불고 정치고 탄핵소추 반대한다! 반대한다! 반대한다!"
      ],
      [
        8794,
        "반대한다! 환경질서 파괴하는 직권처럼 규탄한다! 규탄한다!"
      ],
      [
        8800,
        "규탄한다! 감사합니다."
      ]
    ]
  },
  {
    "key": "rally-8804",
    "school": "",
    "who": "사회자 · 다음 발언자 소개",
    "start": 8804,
    "end": 8809,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        8804,
        "네, 감사합니다. 이어서 다른 발언자 모셔 볼까요?"
      ]
    ]
  },
  {
    "key": "rally-8820",
    "school": "고려대",
    "who": "자유전공학부",
    "start": 8820,
    "end": 9042,
    "stage": "신촌",
    "flag": "일부 불명확",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        8821,
        "네 다들 반갑습니다 저는 고려대학교 자유전공학부 컴퓨터학과 20학번 수료생 …이라고 합니다 우선 여러분들께"
      ],
      [
        8834,
        "양해의 말씀 딱 두가지만 여쭙겠습니다 원래 이곳에 나올 생각이 없었는데 어쩌다 보니 제가 맨 앞에 앉아서 이렇게 얼굴 팔릴 바엔 말이라도 한나게 한번 내려가자 라는 생각이 올라오게 되어"
      ],
      [
        8847,
        "제본이 없어 프리스파이더 하게 된 점 일단 양해 부탁드립니다 그리고 저는 이 자리에서 여러분들을 잔뜩 열받게 할 생각입니다"
      ],
      [
        8860,
        "괜찮겠습니까? 열 한번 받게 해보겠습니다 어제 김민석 여당대표는 대법원장 탄핵소추에 대해서 이렇도록 하겠습니다."
      ],
      [
        8872,
        "오랜시간 여당이 인내하고 축복하였다."
      ],
      [
        8879,
        "여러분 인내가 무엇입니까? 대통령이 코스피 8천에 집 팔고 주식사라 그래서 그러갔다가 전세상 파쿠왕당으로 김승환 용행이"
      ],
      [
        8892,
        "안규백 한준호 인선 참사가 연달아 벌어져도 사내지 않는 우리가 인내한 것 아닙니까?"
      ],
      [
        8902,
        "여러분 저들은 단 한 번도 인내한 적이 없습니다. 저들은 국회에서 법관리의 수기를 위해 관례상 야당이 맡아왔던 법사위원장까지"
      ],
      [
        8916,
        "장악하고 저들이 검찰청 폐지, 대법관 증원, 공소취소법 특검, 법 왜곡죄까지 저들은 하고 싶은 걸 다 하고 있습니다."
      ],
      [
        8929,
        "저들이 언제 참한적이 있습니까?"
      ],
      [
        8935,
        "그리고 한마디 더 했습니다."
      ],
      [
        8941,
        "민주주의의 성상통이라고 생각합니다. 여러분 우리 민주주의는 이미 충분히 성장했습니다."
      ],
      [
        8949,
        "우리는 장기집권을 시도하는 세력을 추출해냈고 유신독재, 군부독재를 몰아야겠으며 국정통관 대형을 한 대통령을 몰아야겠습니다."
      ],
      [
        8963,
        "여러분 대통령은 이렇게 가르치는 나라가 어디 있습니까? 감사합니다."
      ],
      [
        8969,
        "우리나라 정민주주의가 발달해 있고 성숙해 있는 나라는 없습니다. 그러나 김민석 대표로 위기한 저들은 정당을"
      ],
      [
        8982,
        "… 여러분, 이게 성장통입니까?"
      ],
      [
        8986,
        "여러분, 지금은 민주주의가 성장통을 겪어야 될 상황이 아닙니다."
      ],
      [
        8993,
        "지금은 저 국회에 있는 여당이 … 우리 대학생의 분노에 … 느껴야 될 시간입니다. 여러분, 아닙니까?"
      ],
      [
        9006,
        "네, 감사합니다. 구호 외치고 …"
      ],
      [
        9013,
        "… 헌정질서 수호하자!"
      ],
      [
        9018,
        "사법 압박 중단하고 법과 양심 존중하라!"
      ],
      [
        9024,
        "판결 불복 정치 보복 탄핵소추 반대한다!"
      ],
      [
        9030,
        "헌정질서 파괴하는 집권 세력 규탄한다!"
      ],
      [
        9036,
        "여러분, 오늘의 … 오래 이어가 주시기 바랍니다. 감사합니다."
      ]
    ]
  },
  {
    "key": "rally-9046",
    "school": "",
    "who": "사회자 · 신촌 집회 대열과 착석 간격 안내",
    "start": 9046,
    "end": 9113,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9046,
        "네, 감사합니다. 지금 뒤에 아주 많은 학생분들이 오셔 가지고 신촌이 … 그런답니다."
      ],
      [
        9055,
        "그러기 때문에 박수 한번 치시죠."
      ],
      [
        9060,
        "일단 그렇기 때문에 저희 뒤에 있는 … 기준 앞에 있는 분들께서 조금씩 당겨 주셔야 될 것 같습니다."
      ],
      [
        9073,
        "일단 앞에 계신 분들 다 같이 일어나 주시면 감사하겠습니다."
      ],
      [
        9078,
        "… 카메라 조심해 주시고요."
      ],
      [
        9081,
        "그래서 조금씩 당기시겠습니다. 1열은 그대로 있어 주세요."
      ],
      [
        9085,
        "1열은 그대로 있으시고 … 2열은 또 조금씩 당겨서, 조금씩 당겨서 …"
      ],
      [
        9090,
        "자기 앉을 자리를 생각하고 당겨 주셔야 됩니다."
      ],
      [
        9098,
        "여러분들 일어서 있을 때 이렇게 붙어 버리면 앉아 있을 때 누군가 무릎에 앉아 있어야 됩니다."
      ],
      [
        9104,
        "그렇기 때문에 앞사람과의 간격을 조금씩 좁히되 나의 앉을 공간을 어느 정도 확보를 해 주시면 대단히 감사드리겠습니다."
      ]
    ]
  },
  {
    "key": "rally-9113",
    "school": "",
    "who": "진행 안내 · 밀집 구간의 안전 확보",
    "start": 9113,
    "end": 9139,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9113,
        "현재 뒤쪽에서 지금 많은 인파가 몰려서 안전 질서 유지를 위한 교통정리가 조금 필요한 상황입니다."
      ],
      [
        9120,
        "여러분들 조금씩 번거로우시겠지만 앞사람과 간격을 조금씩만 당겨서 앉아 주시면 대단히 감사드리겠습니다."
      ],
      [
        9129,
        "일어나고 앉으실 때 휘청휘청거리시거나 다른 학우분들과 부딪혀서 안전사고 … 않도록 유의 부탁드리겠습니다."
      ]
    ]
  },
  {
    "key": "rally-9140",
    "school": "",
    "who": "사회자 · 대열 정리 뒤 진행 재개 안내",
    "start": 9140,
    "end": 9157,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9140,
        "다시 … 완료되고 안전이 … 되면 그때부터 다시 진행하도록 할 테니까요."
      ],
      [
        9146,
        "여러분들 너무 조급해하지 마시고 천천히 안전하게 당겨서 앉아 주시면 감사드리겠습니다."
      ],
      [
        9154,
        "천천히 앉아 주세요."
      ]
    ]
  },
  {
    "key": "rally-9157",
    "school": "",
    "who": "공동사회자 · 안전 안내 제안",
    "start": 9157,
    "end": 9162,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9157,
        "네, 그럼 그사이에 저희는 또 안전 홍보 멘트를 한번 하고 있을까요?"
      ]
    ]
  },
  {
    "key": "rally-9162",
    "school": "",
    "who": "공동사회자 · 안전 안내 제안에 동의",
    "start": 9162,
    "end": 9163,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9162,
        "너무 좋은 생각…"
      ]
    ]
  },
  {
    "key": "rally-9163",
    "school": "",
    "who": "공동사회자 · 안전 안내 요청",
    "start": 9163,
    "end": 9165,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9163,
        "아, 네. 한번 라이브로 해 주시죠."
      ]
    ]
  },
  {
    "key": "rally-9168",
    "school": "",
    "who": "공동사회자 · 진행 요원에게 도움을 요청하는 방법",
    "start": 9168,
    "end": 9213,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9168,
        "자, 여러분. 스태프분들 … 스태프분들 …"
      ],
      [
        9174,
        "잘 이해했습니다."
      ],
      [
        9176,
        "형광색 X자 조끼를 입고 있는 분들이 스태프분들입니다."
      ],
      [
        9180,
        "또 스태프분들께 아파요, 화장실 가고 싶어요, … 다양하게 말씀해 주시고요."
      ],
      [
        9186,
        "… 한번 협조를 요청해 주시면 되고요."
      ],
      [
        9190,
        "… 조금 도발을 하시거나 그러면 무대응으로 일관하시고 스태프분들께 말씀을 해 주십시오."
      ],
      [
        9198,
        "그리고 집회장 내부에 … 의견 차이로 다툼이 생기신다?"
      ],
      [
        9204,
        "그러면 괜히 우리끼리 … 스태프분들께 말씀하셔서 … 중재 … 역할을 좀 … 좋을 것 같습니다."
      ]
    ]
  },
  {
    "key": "rally-9215",
    "school": "",
    "who": "공동사회자 · 의료 지원 단체 소개 요청",
    "start": 9215,
    "end": 9226,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9215,
        "명확하고 명쾌한 전달 감사드립니다."
      ],
      [
        9218,
        "저희 오늘 집회를 위해서 의료 … 나와 주신 분들이 계시던데요. 어떤 분들이죠?"
      ]
    ]
  },
  {
    "key": "rally-9226",
    "school": "",
    "who": "공동사회자 · 의료 지원 참여에 감사",
    "start": 9226,
    "end": 9248,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9226,
        "네, 바로 의대협이라는 분들인데요. … "
      ],
      [
        9234,
        "의대협이 저희가 먼저 연락을 드리지 않았는데도 불구하고 먼저 우리 학생들이 모이는 집회에 학생들의 안전을 위해 가는 것은 우리의 사명이다라고 하시면서 먼저 와 주셨습니다."
      ],
      [
        9244,
        "큰 박수 부탁드립니다."
      ]
    ]
  },
  {
    "key": "rally-9248",
    "school": "",
    "who": "진행 안내 · 몸이 불편할 때 휴식 요청",
    "start": 9248,
    "end": 9261,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9248,
        "그러니까 여러분들 조금이라도 컨디션이 좋지 않거나 하시면"
      ],
      [
        9253,
        "… 스태프에게 알려서 잠시 나가 … 휴식을 충분하게 취하실 수 있도록 … 말씀 전달드리겠습니다."
      ]
    ]
  },
  {
    "key": "rally-9261",
    "school": "",
    "who": "사회자 · 집회를 준비한 학생들 소개 도입",
    "start": 9261,
    "end": 9276,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9261,
        "사실 이 집회에 정말 전국 각지에서 올라오신 분들이 정말 많다는 것을 자유발언을 들으면 들을수록 더 많이 느끼고 있는데요."
      ],
      [
        9270,
        "사실 저희가 모르는, 자유발언을 하지 않으시는, 뒤에서 열심히 노력해 주시는 분들이 많잖아요."
      ]
    ]
  },
  {
    "key": "rally-9276",
    "school": "",
    "who": "사회자 · 집회를 준비한 학생들에게 박수 요청",
    "start": 9276,
    "end": 9300,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9276,
        "예를 들어서 어떤 총학생회에서 … 올라와서 집회에 … 주신다든지 하는 분들께 저는 학우분들이 잠깐의 … 타서 오늘의 집회를 위해서 열심히 노력해 주고 계신, 그리고 지금도 여전히 … 계신 … 분들을 위해서 큰 박수를 한번 치면서 몸에 열기를 좀 충전해 보면 어떨까 싶습니다."
      ]
    ]
  },
  {
    "key": "rally-9300",
    "school": "",
    "who": "공동사회자 · 신촌에 모인 학생들에게 감사",
    "start": 9300,
    "end": 9319,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9300,
        "네, 감사합니다."
      ],
      [
        9302,
        "날씨가 추운데 감사드리고요."
      ],
      [
        9305,
        "그리고 가장 사실 감사드리는 것은 이렇게 신촌까지 찾아온 저희 고려대학교 재학생들이 아닐까 싶은데요."
      ],
      [
        9313,
        "고려대 학생들 참 여기 많이 보이는데 여러분들이 최고인 것 같아요."
      ],
      [
        9317,
        "감사합니다."
      ]
    ]
  },
  {
    "key": "rally-9320",
    "school": "",
    "who": "현장 응원과 감사 인사",
    "start": 9320,
    "end": 9325,
    "stage": "신촌",
    "flag": "화자 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9320,
        "… 고대 파이팅!"
      ],
      [
        9323,
        "감사합니다."
      ]
    ]
  },
  {
    "key": "rally-9325",
    "school": "",
    "who": "진행 중 현장 질문",
    "start": 9325,
    "end": 9330,
    "stage": "신촌",
    "flag": "일부 불명확",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9325,
        "이제 … 학생총회 끝나고 왔나요?"
      ],
      [
        9328,
        "네, 이제 … 것 같습니다."
      ]
    ]
  },
  {
    "key": "rally-9330",
    "school": "",
    "who": "사회자 · 착석 대기와 학교 구호 제안",
    "start": 9330,
    "end": 9353,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9330,
        "저희 아직까지 착석에 시간이 조금 걸리고 있습니다."
      ],
      [
        9336,
        "왜 이렇게 … 앞에서 안절부절을 못하고 있나 하고 계시겠지만"
      ],
      [
        9340,
        "아무래도 모두가 착석이 끝난 상태에서 학우분들의 자유발언을 좀 듣고자 잠시 기다리고 있고요."
      ],
      [
        9347,
        "… 학우분들 원하시는 분들 한번 뽑아 가지고 FM이라고 …"
      ]
    ]
  },
  {
    "key": "rally-9353",
    "school": "",
    "who": "공동사회자 · 학교 구호 참가자 모집",
    "start": 9353,
    "end": 9362,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9353,
        "좋은데요. 혹시 내가 이 인파 앞에서 우리 학교 FM 한번 … 있습니까?"
      ]
    ]
  },
  {
    "key": "rally-9362",
    "school": "",
    "who": "진행 안내 · 참가자에게 이동 시 주의 요청",
    "start": 9362,
    "end": 9370,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9362,
        "저기 손 드신 분 계세요. … 이렇게 손 드신 분."
      ],
      [
        9367,
        "나오세요. 오실 수 있어요?"
      ],
      [
        9368,
        "달려서 나오실 때 조심해서 나오셔야 됩니다."
      ]
    ]
  },
  {
    "key": "rally-9370",
    "school": "",
    "who": "진행 안내 · 이동 주의",
    "start": 9370,
    "end": 9374,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9370,
        "네, 조심하세요."
      ]
    ]
  },
  {
    "key": "rally-9374",
    "school": "",
    "who": "사회자 · 대학생 구호 소개",
    "start": 9374,
    "end": 9380,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9374,
        "대학생의 구호는 역시 FM이 최고인 것 같아요."
      ],
      [
        9378,
        "범접할 수 없는 …"
      ]
    ]
  },
  {
    "key": "rally-9380",
    "school": "",
    "who": "현장 대화 · 다음 참가자를 찾는 말",
    "start": 9380,
    "end": 9382,
    "stage": "신촌",
    "flag": "뒷부분 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9380,
        "어디야? 눈이 안 […]."
      ]
    ]
  },
  {
    "key": "rally-9385",
    "school": "",
    "who": "현장 질문 · 참가자 호명 직전",
    "start": 9385,
    "end": 9387,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9385,
        "[…] 중앙인가요?"
      ]
    ]
  },
  {
    "key": "rally-9387",
    "school": "",
    "who": "사회자 · 가톨릭대 참가자 호명",
    "start": 9387,
    "end": 9399,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9387,
        "… 올라오신다 …"
      ],
      [
        9389,
        "가톨릭? 아, 좋습니다. 좋습니다."
      ],
      [
        9391,
        "나와 주세요."
      ],
      [
        9394,
        "네, 여러분. 큰 박수로 한번 … 맞아 보도록 하겠습니다."
      ]
    ]
  },
  {
    "key": "rally-9435",
    "school": "",
    "who": "구호 진행 방식 질문",
    "start": 9435,
    "end": 9448,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9435,
        "자, 민주가대라고 하시면 제가 … 하면 되나요?"
      ]
    ]
  },
  {
    "key": "rally-9448",
    "school": "",
    "who": "구호 응답 방법 설명",
    "start": 9448,
    "end": 9451,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9448,
        "아, 그냥 바로 민주가대라고 하면 될 것 같은데 …"
      ]
    ]
  },
  {
    "key": "rally-9451",
    "school": "",
    "who": "구호 시범과 확인",
    "start": 9451,
    "end": 9463,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9451,
        "아, 알겠습니다. 알겠습니다."
      ],
      [
        9454,
        "… 하겠습니다. 민주가대! 민주가대!"
      ],
      [
        9461,
        "이렇게 하는 거 안 돼요?"
      ]
    ]
  },
  {
    "key": "rally-9463",
    "school": "",
    "who": "구호 반복 방법 설명",
    "start": 9463,
    "end": 9466,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9463,
        "민주가대 하고 … 계속 하면 될 것 같습니다."
      ]
    ]
  },
  {
    "key": "rally-9466",
    "school": "",
    "who": "구호 반복 여부 질문",
    "start": 9466,
    "end": 9467,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9466,
        "민주가대 하고 계속 민주가대 하면 돼요?"
      ]
    ]
  },
  {
    "key": "rally-9467",
    "school": "",
    "who": "구호 반복에 동의",
    "start": 9467,
    "end": 9468,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9467,
        "그러면 될 것 같습니다."
      ]
    ]
  },
  {
    "key": "rally-9468",
    "school": "",
    "who": "구호 순서 인계",
    "start": 9468,
    "end": 9474,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9468,
        "알겠습니다. 저는 그럼 아무 말도 안 하고 … 하겠습니다."
      ],
      [
        9472,
        "죄송합니다."
      ]
    ]
  },
  {
    "key": "rally-9474",
    "school": "",
    "who": "참가자 · 학교 구호 선창",
    "start": 9474,
    "end": 9487,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9474,
        "제가 민주가대를 외치면 여러분들께서 민주가대를 한 번씩 외치시면 될 것 같습니다."
      ],
      [
        9479,
        "시작하겠습니다."
      ],
      [
        9480,
        "민주가대!"
      ]
    ]
  },
  {
    "key": "rally-9487",
    "school": "",
    "who": "진행 안내 · 구호 마무리",
    "start": 9487,
    "end": 9489,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9487,
        "네, 좋습니다."
      ]
    ]
  },
  {
    "key": "rally-9489",
    "school": "가톨릭대",
    "who": "신촌 현장 자기소개와 행진 참가자 격려",
    "start": 9489,
    "end": 9520,
    "stage": "신촌",
    "flag": "일부 불명확",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9489,
        "네, 아까 자기소개가 늦었는데요. 저는 가톨릭대학교에 … 재학 중인 …입니다. 반갑습니다."
      ],
      [
        9501,
        "여러분들 모두 추우시죠? 다들 정말 고생 많으십니다."
      ],
      [
        9506,
        "그러나 오늘 우리 학교가 다 다르고 … "
      ],
      [
        9510,
        "오늘 우리의 행진 … 모두 친구가 될 것입니다."
      ],
      [
        9513,
        "우리 모두 … 학교가 될 것입니다."
      ],
      [
        9516,
        "여러분들도 힘내 주십시오. 감사합니다."
      ]
    ]
  },
  {
    "key": "rally-9523",
    "school": "",
    "who": "사회자 · 학교별 구호와 추가 착석 안내",
    "start": 9523,
    "end": 9552,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9523,
        "네, 저희가 모든 대학의 FM을 알지 못해서"
      ],
      [
        9527,
        "민주가대, 이렇게 네 글자 갖다가 FM이라고 하시더라고요."
      ],
      [
        9531,
        "이렇게 많은 대학생분들을 맞이할 수 있는 게 … 아닐까 싶었는데"
      ],
      [
        9538,
        "살짝 보면 아직까지 착석이 끝나지 않았어요, 여러분들."
      ],
      [
        9542,
        "아직 조금 남았습니다."
      ],
      [
        9544,
        "그래서 살짝 더 시간을 끌어야 할 것 같은데 …"
      ],
      [
        9549,
        "뭐, FM 하실래요?"
      ]
    ]
  },
  {
    "key": "rally-9595",
    "school": "",
    "who": "사회자 · 착석 여부 확인",
    "start": 9595,
    "end": 9597,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9595,
        "다 앉으셨나요?"
      ]
    ]
  },
  {
    "key": "rally-9597",
    "school": "",
    "who": "공동사회자 · 광장 끝부분 상황 설명",
    "start": 9597,
    "end": 9604,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9597,
        "어, 거의 다 앉으시긴 했는데"
      ],
      [
        9600,
        "저기 끝부분이 약간 광장이 동그랗게 생겼네요."
      ],
      [
        9603,
        "제가 신촌을 …"
      ]
    ]
  },
  {
    "key": "rally-9605",
    "school": "",
    "who": "현장 구호 · 자기소개 전 응원",
    "start": 9605,
    "end": 9610,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9605,
        "질 수 없다 …!"
      ],
      [
        9607,
        "질 수 없다 …!"
      ]
    ]
  },
  {
    "key": "rally-9615",
    "school": "",
    "who": "현장 구호 · 자기소개 전 박자 맞추기",
    "start": 9615,
    "end": 9620,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9615,
        "한 박자 쉬고, 두 박자 쉬고, 세 박자 … 쉬고."
      ],
      [
        9619,
        "하나 둘 셋 넷!"
      ]
    ]
  },
  {
    "key": "rally-9620",
    "school": "",
    "who": "현장 자기소개 · 학교 구호와 인사",
    "start": 9620,
    "end": 9642,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9620,
        "안녕, 안녕, 안녕하십니까."
      ],
      [
        9622,
        "자, 다 같이!"
      ],
      [
        9624,
        "민족 고대!"
      ],
      [
        9626,
        "… 사대!"
      ],
      [
        9629,
        "… "
      ],
      [
        9632,
        "네, 전 … 학번에서 아직까지 졸업을 못하고"
      ],
      [
        9636,
        "여전히 … 남아 있는"
      ],
      [
        9638,
        "제 이름은 …"
      ]
    ]
  },
  {
    "key": "rally-9643",
    "school": "",
    "who": "현장 자기소개 · 이름과 학교 응답 요청",
    "start": 9643,
    "end": 9654,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9643,
        "네, 제 이름이 뭐라고요?"
      ],
      [
        9647,
        "제 학교가 어디라고요?"
      ],
      [
        9650,
        "네, 당차게 인사드리겠습니다."
      ]
    ]
  },
  {
    "key": "rally-9654",
    "school": "",
    "who": "진행 안내 · 착석 공간 부족 시 연락 요청",
    "start": 9654,
    "end": 9671,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9654,
        "FM을 … 4년 만에 해 보는 것 같은데"
      ],
      [
        9657,
        "아직까지도 학우분들이 앉으시는 속도가 …"
      ],
      [
        9661,
        "보니까 뒤쪽에 혹시 자리에, 아, 착석할 공간이 없는 걸까요?"
      ],
      [
        9666,
        "카톡방에 연락을 보내 주시면 상황을 파악을 좀 해 보도록 하겠습니다."
      ]
    ]
  },
  {
    "key": "rally-9671",
    "school": "",
    "who": "진행 안내 · 다음 자유발언 준비 요청",
    "start": 9671,
    "end": 9684,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9671,
        "… 학우분들이 계속 착석하고 계시기는 하는데 살짝 시간이 조금 걸리네요."
      ],
      [
        9678,
        "어느 정도 정리가 되었다고 하면 다음 자유발언 하실 학우분들 … 괜찮을 것 같은데."
      ]
    ]
  },
  {
    "key": "rally-9684",
    "school": "",
    "who": "공동사회자 · 진행 제안에 동의",
    "start": 9684,
    "end": 9686,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9684,
        "좋습니다."
      ]
    ]
  },
  {
    "key": "rally-9693",
    "school": "",
    "who": "진행 안내 · 다음 대기 시간에 학교 구호 참여 요청",
    "start": 9693,
    "end": 9703,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9693,
        "좀 있다가 또 이렇게 딜레이가 생기면"
      ],
      [
        9696,
        "언제든 FM을 할 학우분들을 앞으로 모실 테니까"
      ],
      [
        9699,
        "내가 한번 해 봐야겠다 생각을 하시면 … 준비를 …"
      ]
    ]
  },
  {
    "key": "rally-9703",
    "school": "",
    "who": "진행 안내 · 현장 정리 상황 확인",
    "start": 9703,
    "end": 9710,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9703,
        "정리가 …"
      ],
      [
        9706,
        "그, 혹시 그게 정리가 다 되었나요?"
      ]
    ]
  },
  {
    "key": "rally-9718",
    "school": "",
    "who": "현장 대화 · 착석 상황과 인파 확인",
    "start": 9718,
    "end": 9731,
    "stage": "신촌",
    "flag": "화자 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9718,
        "아, 근데 다 … 제가 확인하기에도 그런 것 같은데."
      ],
      [
        9727,
        "어디까지가 사람의 머리인지 궁금해요. …"
      ]
    ]
  },
  {
    "key": "rally-9731",
    "school": "",
    "who": "사회자 · 신촌 현장 인원 발표",
    "start": 9731,
    "end": 9753,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9731,
        "아, 여러분들. 이 넓은 신촌의 거리가 대학생들로 빈틈없이 꽉 차 버렸다고 합니다."
      ],
      [
        9739,
        "박수 한번 치고 갈까요?"
      ],
      [
        9744,
        "지금 현재 … 30분 기준 이곳에는 4,600명이 있습니다."
      ]
    ]
  },
  {
    "key": "rally-9754",
    "school": "",
    "who": "사회자 · 다음 자유발언자 소개",
    "start": 9754,
    "end": 9766,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9754,
        "저희 어차피 뒤쪽에서는 착석하시는 분들 시간이 조금 걸릴 것 같으니까"
      ],
      [
        9758,
        "다음 발언자분 모시고 자유발언 들어보도록 하겠습니다."
      ],
      [
        9762,
        "여러분들 큰 박수로 또 맞이해 주시기 바랍니다."
      ]
    ]
  },
  {
    "key": "rally-9784",
    "school": "한동대",
    "who": "법학부",
    "start": 9784,
    "end": 10075,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        9785,
        "네 안녕하세요 먼저 한 말씀 드리기 전에 저기 뭐 온 더 비치 이러고 있는데 무시하시면 됩니다."
      ],
      [
        9792,
        "저를 무시하는 것이 글릉 것입니다."
      ],
      [
        9799,
        "가지고 저급한 것들과 보지 않는 우리 학생들 너무나도 자랑스럽습니다."
      ],
      [
        9809,
        "네 본론으로 넘어가도록 하겠습니다. 자투리가 좀 들려도 양해 부탁드립니다."
      ],
      [
        9815,
        "전배동기대학생 여러분 그리고 국민 여러분 안녕하십니까?"
      ],
      [
        9822,
        "한반도의 동쪽끝 포항에서 올라온 한동대학교 법학부 … 인사드립니다."
      ],
      [
        9834,
        "법리는 앞서 올라오신 완전 좋은 학교들 선배님들께서 말씀해주셨기 때문에 저는 한 그리스도인으로서 한 말씀 드리려고 합니다."
      ],
      [
        9845,
        "성경은 어떤 권력도 절대적이지 않다고 가르칩니다 한나라의 왕도 절대적 다수도 모두 하나님 안에 있습니다 그래서 수천 년 전 이미 이렇게 경고했습니다"
      ],
      [
        9858,
        "다수를 따라 악을 행하지 말며 다수의 힘이 절제를 잃을 때 그것은 폭정으로 변합니다 이스라엘에서 가장 위대한"
      ],
      [
        9871,
        "왕 다이도 죄를 지었을 때 선지자 나단의 책망 앞에 무릎을 꿇었습니다."
      ],
      [
        9877,
        "하나님은 권력 옆에 언제나 그 권력을 꾸짖을 목소리를 세우셨습니다."
      ],
      [
        9883,
        "그게 바로 국민입니다."
      ],
      [
        9889,
        "오늘 우리 헌법에서 그 자리에는 독립된 법원입니다. 그런데 지금 국회는 마련한 지 하루 만에 권정사장 처음으로 대법원장 탄핵소추를 가결했습니다."
      ],
      [
        9904,
        "탄핵소추는 국회의 고유권한이고 고유권한이라고 법사위원장 서영경 의원이 말했습니다."
      ],
      [
        9912,
        "그렇다면 재판은 사법부의 고유권한 아닙니까?"
      ],
      [
        9919,
        "국회 재판의 절차를 물질 삼아 사법부를 흔드는 것 이것은 왕이 자신을 꾸짖은 선지자의 힘을 막는 것과 무엇이 다릅니까?"
      ],
      [
        9929,
        "이것이 정말 자유민주주의 맞습니까?"
      ],
      [
        9935,
        "독자가 늘 종칼로 오는 것이 아닙니다. 1933년 독일은 의회 표결로 나치 독재를 완성했고 1972년 유신헌법도"
      ],
      [
        9948,
        "국민투표를 거쳤습니다. 다수의 표가 견제를 지은데 쓰일 때 독재는 조용히 찾아옵니다."
      ],
      [
        9960,
        "6월 지금의 우리처럼 거리에서 고원절패 국제사도를 외쳤던 이들이 지금 어디에 있습니까?"
      ],
      [
        9970,
        "국제에 있습니다! 그러나 그들은 그 정신을 자신들만의 전용으로 여기고 있습니다."
      ],
      [
        9980,
        "아닙니까? 학생 여러분 국민 여러분 지금 이 밤이 길고 춥게 느껴지실 겁니다 그러나 우리 모두는 압니다 해가 뜨기 전이 가장"
      ],
      [
        9993,
        "어둡다는 것을 오늘 우리가 이 자리에 선 것이 자유대한민국의 또 다른 생각을 여는 점이 될 것입니다 Why"
      ],
      [
        10006,
        "not change the world 이게 저희 학교 슬로건인데 여기 모인 여러분이 세상을 바꾸고 있으니 조금만 더 힘내봅시다 오직 정의를 물같이 고기를"
      ],
      [
        10019,
        "마르지 않는 당같이 흐르기를 치워나 힘이 곧 정의는 아닙니다. 법법재판소에 호소합니다."
      ],
      [
        10026,
        "오직 헌법과 양심에 따라 이 탈행을 기각해 주십시오."
      ],
      [
        10034,
        "마지막으로 구호 외치고 내려가도록 하겠습니다. 흔들리는 삼권분립 관정질서 수호하자."
      ],
      [
        10048,
        "법과 양식 존중하라."
      ],
      [
        10055,
        "판결 불복 정치 보복 탄핵소추 반대한다!"
      ],
      [
        10064,
        "헌정질서 파괴하는 집권 세력 규탄한다!"
      ],
      [
        10070,
        "감사합니다."
      ]
    ]
  },
  {
    "key": "rally-10078",
    "school": "",
    "who": "사회자 · 대기 중인 발언자 확인",
    "start": 10078,
    "end": 10093,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        10078,
        "네, 감사합니다."
      ],
      [
        10081,
        "네, 바로 다음 분 만나 볼 수 있으면 좋을 것 같은데요. 혹시 대기하고 계신 분 계신가요?"
      ],
      [
        10090,
        "큰 박수로 맞이해 주시기 바랍니다."
      ]
    ]
  },
  {
    "key": "rally-10113",
    "school": "광주과학기술원",
    "who": "신촌 본행사 발언",
    "start": 10101,
    "end": 10364,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        10101,
        "안녕하십니까. 광주과학기술원 …에 재학 중인 25학번 …입니다."
      ],
      [
        10114,
        "헌정사상 처음으로 대법원장이 탄핵소추됐습니다. 보고 하루만에 법사위 조사도 없이 말입니다."
      ],
      [
        10123,
        "저는 이 탄핵소추를 규탄합니다. 이 정권이 좌파라서가 아닙니다."
      ],
      [
        10130,
        "사법부 독립이 무너지면 성장이든 분배든 논의할 길 자체가 사라지기 때문입니다."
      ],
      [
        10138,
        "베네수엘아가 41년간 민주주의 국가였습니다. 우리는 이제 39년입니다."
      ],
      [
        10145,
        "그들의 역사는 우리의 온감노트입니다. 우리가 모르면 독재지망생의 다반지가 됩니다."
      ],
      [
        10155,
        "2004년 차별수정권은 사건이 밀린다는 명분으로 대법관을 20명에서 32명으로 늘렸습니다."
      ],
      [
        10162,
        "같은 법으로 헌법이 3분의 1로 정한 대법관 해임요건도 과반으로 낮췄습니다."
      ],
      [
        10170,
        "여당이 장악한 의회는 정부에 불리한 판결을 한 대법원 부원장을 해임하고 늘어난 12석과 본자리 5석을 자기 편으로 지었습니다."
      ],
      [
        10181,
        "우리도 대법관을 14명에서 26명으로 늘리는 법을 만들었습니다."
      ],
      [
        10187,
        "그중 22명을 이재명 대통령이 임명하게 됩니다. 하지만 우리 헌법에는 견제당시가 있습니다."
      ],
      [
        10196,
        "대법관 후보를 제청하는 건 대통령이 아니라 대법원장입니다. 그런데"
      ],
      [
        10211,
        "대통령은 손봉기 후보자의 동의안을 국회에 내지 않고 다시 제청하라고 했습니다."
      ],
      [
        10218,
        "대법원장이 거부하자 국회는 이것을 탄핵사유 6가지 중 하나로 넣었습니다."
      ],
      [
        10224,
        "이런 이유로 탄핵된다면 다음 대법원장이 대통령의 뜻을 거스를 수 있겠습니까?"
      ],
      [
        10231,
        "그래서 저희는 헌법재판소는 헌법정신으로 탄핵을 즉각 기각하라고 외쳐야 합니다."
      ],
      [
        10245,
        "하지만 기각돼도 대법관지원법과 법 왜곡제는 남습니다."
      ],
      [
        10254,
        "저는 공동포럼에 조심스럽게 제안하고자 합니다. 저희는 누구누구 물러가라 라고 말하는 대신 황검사를 처벌하는 법 왜곡제를 폐지하라"
      ],
      [
        10267,
        "라고 요구하는 역할을 맡았으면 합니다."
      ],
      [
        10276,
        "바뀌어도 똑같이 할 수 있는 요구를 했으면 합니다."
      ],
      [
        10287,
        "우리 국회는 1년의 법을 700건 넘게 통과시킵니다."
      ],
      [
        10293,
        "20여 년 전의 3배 이 5곡 평균 7배에 달하는 법률이 통과되고 있습니다."
      ],
      [
        10315,
        "부탁드리고 싶습니다. 여러분 이러한 어려운 법을 쉽게 풀어 국민들에게 알립시다."
      ],
      [
        10324,
        "대학가의 법을 읽고 문화를 열어봅시다."
      ],
      [
        10338,
        "조건 출처에 기반한 긴 글로 지루하더라도 맞는 말을 하는 지성인으로 기억됩시다."
      ],
      [
        10345,
        "기자분들에게도 부탁드립니다. 교수님들 지지해주십시오. 마지막으로 우리는 그 법치 국가이기에 국민이라면 항상 어떤 법이 만들어지는지에 주목해야 합니다."
      ],
      [
        10358,
        "용기 낼게 용기 낼 수 있게 해주셔서 감사합니다"
      ]
    ]
  },
  {
    "key": "rally-10404",
    "school": "",
    "who": "사회자 · 신촌 자유발언 종료와 공동입장문 안내",
    "start": 10404,
    "end": 10441,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        10404,
        "네, 신촌에서의 학우님들 마지막 자유발언을 들었습니다. 박수 부탁드립니다."
      ],
      [
        10415,
        "제가 여기 아래로 내려온 이유는 절대 행진을 위해서 이 트럭을 치워야 돼서가 아니라 제가 여러분들을 더 한 발짝 가까이서 보고 싶었기 때문입니다."
      ],
      [
        10432,
        "지금부터 민주헌정질서 수호를 위한 전국대학 총학생회 공동행동의 공동입장문을 공개하겠습니다."
      ]
    ]
  },
  {
    "key": "rally-10448",
    "school": "",
    "who": "공동시국선언문 낭독 · 민주헌정질서 수호를 위한 전국대학 총학생회 공동행동",
    "start": 10448,
    "end": 10862,
    "stage": "신촌",
    "flag": "일부 불명확",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        10448,
        "민주주의는 그런 것이 아닙니다."
      ],
      [
        10451,
        "더불어민주당 등 집권세력의 대법원장 탄핵 사태를 규탄하는 전국대학 총학생회 공동시국선언문."
      ],
      [
        10459,
        "우리 대학생은 언제나 진정한 민주주의를 갈망해 왔습니다."
      ],
      [
        10464,
        "우리는 단순히 권력을 손에 쥔 자가 바뀌는 것이 아니라 이 권력 남용의 역사가 끝나기를 바랍니다."
      ],
      [
        10470,
        "2년 전 겨울 우리는 대한민국의 민주헌정질서를 뒤흔든 윤석열 대통령의 내란에 맞서"
      ],
      [
        10477,
        "한 명의 대학생이자 한 명의 시민으로서 목소리를 높였습니다."
      ],
      [
        10483,
        "국민으로부터 창출된 권력이 국민의 자유와 권리를 위협하는 수단으로 전락하여"
      ],
      [
        10488,
        "한 사람 혹은 특정 정치 세력만을 위해 … 안 된다는 믿음이 있었기 때문입니다."
      ],
      [
        10494,
        "그러나 그렇게 민주주의의 회복을 꿈꾸던 우리는"
      ],
      [
        10498,
        "지난 12월 10일 국회의 조희대 대법원장 탄핵소추안 통과 사태를 목도하며"
      ],
      [
        10504,
        "대한민국의 민주주의가 과연 올바른 방향으로 가고 있는 것인지 다시 되물을 수밖에 없었습니다."
      ],
      [
        10512,
        "어떠한 권력이라도 민주주의와 헌정질서를 파괴하려 들 때 대학사회는 그에 맞서고 책임을 물어야 합니다."
      ],
      [
        10520,
        "대한민국의 민주주의 역사 속에서 대학은 시대의 부름에 언제나 단호히 응답해 왔습니다."
      ],
      [
        10527,
        "우리는 더불어민주당 등 집권세력이 주도한 이번 탄핵을"
      ],
      [
        10533,
        "재판 결과에 불복하고 사법부에 가한 정치 보복으로 규정합니다."
      ],
      [
        10539,
        "대법원이 한덕수 전 총리에 대해 일부 무죄 취지의 파기환송 판결을 선고하자"
      ],
      [
        10545,
        "당일 김민석 더불어민주당 대표는 조희대 대법원장을 탄핵해야 한다는 판단을 했다고 밝혔습니다."
      ],
      [
        10552,
        "다음 날에는 탄핵 추진의 실익을 두고 최대의 실익은 잘못된 역사적 판결을 명확하게 하는 것이라고 밝혔습니다."
      ],
      [
        10561,
        "김민석 대표는 헌법, 법률 위반 사유가 누적되었다고 주장하였지만"
      ],
      [
        10566,
        "해당 발언들은 이번 탄핵이 과연 법관의 위법행위에 대한 책임을 묻는 데에 그치는 것인지"
      ],
      [
        10573,
        "넘어서 사법부의 판단을 집권세력이 원하는 방향으로 이끌려 하는 것인지에 대해 의문을 갖게 합니다."
      ],
      [
        10582,
        "조희대 개인을 옹호하는 것이 아닙니다."
      ],
      [
        10585,
        "사법부 역시 권력분립의 원칙 아래 적절하게 통제되어야 하고"
      ],
      [
        10589,
        "국회의 탄핵소추권 또한 헌법과 법률에 보장된 사법부 견제 장치입니다."
      ],
      [
        10596,
        "그러나 개별 재판의 진행 과정과 결과에 대한 정치적 불만이"
      ],
      [
        10601,
        "법관에 대한 탄핵소추의 동기가 된다면"
      ],
      [
        10604,
        "그 영향은 대법원장 한 사람에게 미치지 않습니다."
      ],
      [
        10609,
        "집권세력의 입장에 부합하지 않은 판결을 내린 법관은"
      ],
      [
        10613,
        "누구든 탄핵의 대상이 될 수 있다는 압박으로 이어질 것입니다."
      ],
      [
        10616,
        "국회는 대법원의 상급기관이 아니며"
      ],
      [
        10620,
        "의석수가 재판의 당부를 가르는 기준이 될 수 없습니다."
      ],
      [
        10623,
        "권력 남용의 역사, 되풀이하지 마십시오."
      ],
      [
        10628,
        "2025년 4월 4일 헌법재판소는 대통령 윤석열의 파면을 결정하며"
      ],
      [
        10634,
        "대통령의 위헌적 권한 행사를 엄중히 심판하였습니다."
      ],
      [
        10639,
        "집권세력은 해당 판결 선고에서 언급된 국회는 소수 의견을 존중하고"
      ],
      [
        10645,
        "정부와의 관계에서 관용과 자제를 전제로 대화와 타협을 통하여"
      ],
      [
        10650,
        "결론을 도출하도록 노력하였어야 합니다, 라는 말을 되새겨야만 합니다."
      ],
      [
        10657,
        "이 말은 국회에도 탄핵소추권의 신중한 행사 등"
      ],
      [
        10660,
        "다수 의회 권력의 관용과 자제를 … 것과 같습니다."
      ],
      [
        10664,
        "그러나 지금의 국회는 여전히 관용과 자제도 대화와 타협도 보이지 않고 있습니다."
      ],
      [
        10674,
        "국회의 이번 행보는 한 세력이 입법부와 행정부를 모두 손에 쥔 채"
      ],
      [
        10678,
        "탄핵소추권을 도구로 삼아 사법부마저 장악하려는 것으로밖에 보이지 않습니다."
      ],
      [
        10685,
        "권력 견제의 도구를 권력 확장의 수단으로 사용하지 마십시오."
      ],
      [
        10690,
        "국민으로부터 다수의 의석을 부여받았다는 사실만으로"
      ],
      [
        10694,
        "다른 헌법기관의 독립성을 침해할 권한까지 부여되는 것이 아닙니다."
      ],
      [
        10701,
        "단순히 다수의 의석을 앞세운 채 강행한 사법부 수장에 대한 탄핵소추권 행사는"
      ],
      [
        10707,
        "그저 내 맘에 들지 않는 법관은 탄핵하겠다라는 선언으로 보입니다."
      ],
      [
        10713,
        "학생들이 사회 현상에 대한 이해가 부족하다."
      ],
      [
        10716,
        "홍보가 잘 안 된 것 같다."
      ],
      [
        10718,
        "1987년 6월 군부독재 정권이 학생들의 민주화운동을 평가하며 붙였던 말입니다."
      ],
      [
        10725,
        "이 말은 오늘날의 대학생들이 거대 권력으로부터 듣는 말과 놀라울 정도로 닮아 있습니다."
      ],
      [
        10733,
        "오늘날의 거대 권력은 대학생들의 비판을 받더니"
      ],
      [
        10736,
        "설명의 과정이 부족했다며 앞으로 더 설명해 나가겠다고 말합니다."
      ],
      [
        10742,
        "그러면서 대학생들은 충분한 설명만으로 생각이 바뀔 것이라고 말합니다."
      ],
      [
        10748,
        "그러나 설명이 부족하였다는 말을 꺼내기 전에"
      ],
      [
        10751,
        "거대 권력 스스로가 삼권분립과 민주주의에 대해 제대로 이해하고 있는지를 제발 먼저 돌아보십시오."
      ],
      [
        10765,
        "우리 대한민국이 정권이 바뀔 때마다 헌법적 가치가 다르게 해석되고"
      ],
      [
        10771,
        "정치적 갈등이 발생할 때마다 국가기관의 존립과 독립성이 위협받는 그런 나라가 되기를 바라지 않습니다."
      ],
      [
        10780,
        "오늘날 정치권이 남긴 권력 행사의 결과는 머지않아 우리 미래 세대가 감당하게 될 현실이 됩니다."
      ],
      [
        10790,
        "당신들을 그 자리에 있게 한 것은 당신들의 정치적 기교가 아닌 국민 한 사람 한 사람의 지지입니다."
      ],
      [
        10798,
        "대한민국 주권은 국민에게 있고 모든 권력은 국민으로부터 나온다."
      ],
      [
        10804,
        "권력을 … 국민만이 이 나라의 주권자일 수는 없습니다."
      ],
      [
        10812,
        "전국대학 총학생회는 민주헌정질서 수호를 위해 다음과 같이 촉구합니다."
      ],
      [
        10818,
        "하나, 국회는 의석수를 앞세운 사법부 압박을 즉각 중단하고 실질적인 권력분립의 선을 넘지 마라."
      ],
      [
        10828,
        "하나, 헌법재판소는 헌법과 법률에 따라 재판을 신속하고 공정하게 심리하고 … 권력 남용이 없도록 국가권력의 한계를 확인하라."
      ],
      [
        10841,
        "하나, 모든 정치 권력은 국민이 위임한 권력을 헌정질서 회복과 정국 안정화를 위해 올바르게 사용하라."
      ],
      [
        10851,
        "2026년 12월 23일 민주헌정질서 수호를 위한 전국대학 총학생회 공동행동. 감사합니다."
      ]
    ]
  },
  {
    "key": "rally-10866",
    "school": "",
    "who": "사회자 · 신촌 집회 종료와 행진 참여 확인",
    "start": 10866,
    "end": 10886,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        10866,
        "학우 여러분, 이제 신촌에서의 모든 집회는 끝났습니다."
      ],
      [
        10871,
        "여러분 많이 추우시죠? 그럼에도 국회까지 가실 것입니까? 같이 갈 수 있습니까? 좋습니다."
      ]
    ]
  },
  {
    "key": "rally-10895",
    "school": "",
    "who": "사회자 · 시민들에게 감사와 안전한 행진을 위한 응원 요청",
    "start": 10895,
    "end": 10940,
    "stage": "신촌",
    "flag": "일부 불명확",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        10895,
        "시민 여러분께 죄송한 말씀을 드리겠습니다."
      ],
      [
        10899,
        "시민 여러분, 혹시 저희 말을 들어 주실 준비가 되셨습니까?"
      ],
      [
        10905,
        "시민분들의 열화와 같은 성원 덕분에 저희 대학생분들이 아주 많이 신촌에 모이셔서"
      ],
      [
        10911,
        "여의도에 … 시민분들을 … 없게 되었습니다."
      ],
      [
        10916,
        "정말 죄송합니다."
      ],
      [
        10918,
        "하지만 이 자리, 신촌에서의 기억을 기억하시겠습니까?"
      ],
      [
        10924,
        "… 대학생들의 목소리를 기억하시겠습니까?"
      ],
      [
        10929,
        "우리의 투쟁에 함께해 주시겠습니까?"
      ],
      [
        10932,
        "감사합니다."
      ],
      [
        10933,
        "대학생들이 안전하게 투쟁을 마칠 수 있도록 끝까지 응원해 주십시오."
      ],
      [
        10937,
        "감사합니다."
      ]
    ]
  },
  {
    "key": "rally-10944",
    "school": "",
    "who": "공동사회자 · 자리 정리와 학생 인솔 안내",
    "start": 10944,
    "end": 10999,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        10944,
        "네, 저희 그렇게 이제 해 가지고"
      ],
      [
        10948,
        "이제 여기서의 집회를 마무리하고 여의도로 이동을 할 텐데요."
      ],
      [
        10951,
        "여러분들 가실 때 앉으셨던 방석이나"
      ],
      [
        10955,
        "혹은 길거리에 쓰레기를 버리고 가지 않도록 각별히 유의해 주시길 바랍니다."
      ],
      [
        10960,
        "저희 앞에서부터 정리해서 인솔해 드릴 예정이고요."
      ],
      [
        10964,
        "다시 한번 말씀을 드리겠습니다만"
      ],
      [
        10967,
        "저희가 현재 학생분들이 너무 많으셔서"
      ],
      [
        10969,
        "시민분들과 함께 여의도를 갈 수 없을 것 같습니다."
      ],
      [
        10973,
        "저희 인솔은 학생분들을 대상으로만 진행하기 때문에"
      ],
      [
        10977,
        "저희 행진에 너무 많은 격려는 정말 감사드리지만 함께하지는 못할 것 같다는 말 다시 한번 전달드리겠습니다."
      ],
      [
        10988,
        "이 자리에 모여 주셔서 대단히 감사드립니다."
      ],
      [
        10991,
        "저희는 이렇게 학생들은 다 같이 여의도까지 가 보도록 합시다."
      ]
    ]
  },
  {
    "key": "rally-11005",
    "school": "",
    "who": "행진 안내 정정 · 대학생 대열 뒤에 시민도 합류 가능",
    "start": 11005,
    "end": 11033,
    "stage": "신촌",
    "flag": "일부 불명확",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        11005,
        "네, 안녕하십니까. 저희 지금부터 여의도까지, 국회의사당까지 행진 진행할 예정입니다."
      ],
      [
        11013,
        "저희 행진 아까 말씀드린 거 정정드리자면 대학생들이 먼저 앞 … 대오를 이루고 국회의사당까지 행진할 예정입니다."
      ],
      [
        11022,
        "그 뒤에 저희 대학생들과 뜻을 같이하는 모든 시민분들께서는 함께해 주셔도 괜찮습니다."
      ],
      [
        11029,
        "괜찮으실까요?"
      ]
    ]
  },
  {
    "key": "rally-11037",
    "school": "",
    "who": "진행 안내 · 행진 통로 확보 요청",
    "start": 11037,
    "end": 11049,
    "stage": "신촌",
    "flag": "일부 불명확",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        11037,
        "기자분들 이쪽으로 나와 주시겠어요?"
      ],
      [
        11040,
        "행진 통로 … 이쪽 자리에서 다 비켜 주시겠어요?"
      ],
      [
        11045,
        "이쪽 저희 행진 대열이 지나가야 하는 공간입니다."
      ]
    ]
  },
  {
    "key": "rally-11051",
    "school": "",
    "who": "진행 안내 · 취재진에게 대열 앞을 비워 달라는 요청",
    "start": 11051,
    "end": 11060,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        11051,
        "저희 이쪽에 계신 기자분들 모두 비켜 주세요."
      ],
      [
        11055,
        "이쪽으로 나오지 말아 주세요."
      ],
      [
        11056,
        "저희 대학생분들 현재부터, 지금부터 행진 진행할 예정입니다."
      ]
    ]
  },
  {
    "key": "rally-11060",
    "school": "",
    "who": "행진 대열 이동 중 외침",
    "start": 11060,
    "end": 11062,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        11060,
        "나가, 나가, 나가."
      ]
    ]
  },
  {
    "key": "rally-11062",
    "school": "",
    "who": "현장 안내 · 이동을 위한 양해 요청",
    "start": 11062,
    "end": 11073,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        11062,
        "잠깐만요. 잠깐만 지나가겠습니다."
      ],
      [
        11064,
        "지나가겠습니다."
      ],
      [
        11068,
        "지나가겠습니다. 죄송합니다. 지나가겠습니다."
      ],
      [
        11071,
        "지나가겠습니다."
      ]
    ]
  },
  {
    "key": "rally-11091",
    "school": "",
    "who": "행진 출발 안내",
    "start": 11091,
    "end": 11094,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        11091,
        "행진 시작하겠습니다."
      ]
    ]
  },
  {
    "key": "rally-11100",
    "school": "",
    "who": "행진 출발 뒤 이동 방향 제안",
    "start": 11100,
    "end": 11102,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        11100,
        "저쪽으로 가자."
      ]
    ]
  },
  {
    "key": "rally-11104",
    "school": "",
    "who": "행진 출발 뒤 이동 방향을 묻는 말",
    "start": 11104,
    "end": 11106,
    "stage": "신촌",
    "flag": "앞부분 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        11104,
        "[…] 가는 거죠?"
      ]
    ]
  },
  {
    "key": "rally-11120",
    "school": "",
    "who": "현장 안내 · 행진 대열 이동",
    "start": 11120,
    "end": 11123,
    "stage": "신촌",
    "flag": "앞부분 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        11120,
        "안쪽으로 들어가세요."
      ]
    ]
  },
  {
    "key": "rally-11145",
    "school": "",
    "who": "행진 중 현장 요청 일부",
    "start": 11145,
    "end": 11148,
    "stage": "신촌",
    "flag": "화자 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        11145,
        "조금만 더 […] 주세요."
      ]
    ]
  },
  {
    "key": "rally-11158",
    "school": "",
    "who": "행진 중 현장 인사",
    "start": 11158,
    "end": 11161,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        11158,
        "안녕하세요."
      ]
    ]
  },
  {
    "key": "rally-11161",
    "school": "",
    "who": "행진 중 현장 대화 · 이동 시점",
    "start": 11161,
    "end": 11164,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        11161,
        "저는 늦게 올라가게 됩니다."
      ]
    ]
  },
  {
    "key": "rally-11166",
    "school": "",
    "who": "행진 중 현장 당부와 감사 인사",
    "start": 11166,
    "end": 11170,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        11166,
        "끝까지 […]"
      ],
      [
        11168,
        "감사합니다."
      ]
    ]
  },
  {
    "key": "rally-11180",
    "school": "",
    "who": "행진 중 현장 응답",
    "start": 11180,
    "end": 11183,
    "stage": "신촌",
    "flag": "화자 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        11181,
        "괜찮아, 괜찮아."
      ]
    ]
  },
  {
    "key": "rally-11321",
    "school": "",
    "who": "행진 중 현장 대화 · 공사 구간 언급",
    "start": 11321,
    "end": 11331,
    "stage": "신촌",
    "flag": "화자 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        11321,
        "[…] 공사 구간이 있기 때문에"
      ],
      [
        11325,
        "[…] 공사 구간을 끼고 양방 다 […]"
      ]
    ]
  },
  {
    "key": "rally-11334",
    "school": "",
    "who": "현장 연결 전 대화 · 차로 상황",
    "start": 11334,
    "end": 11351,
    "stage": "신촌",
    "flag": "화자 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        11334,
        "공사 구간 끼고 […]"
      ],
      [
        11343,
        "[…] 차로까지 운영하고 있고요."
      ],
      [
        11345,
        "최대한 […] 볼 수 있으면 그냥 보는 게 좋을 것 같아요."
      ]
    ]
  },
  {
    "key": "rally-11351",
    "school": "",
    "who": "KBS 보도 · 신촌 현장 연결",
    "start": 11351,
    "end": 11371,
    "stage": "신촌",
    "flag": "일부 불명확",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        11351,
        "12·3 비상계엄 이후 2년 만에 대학생들이 다시 거리로 나왔습니다."
      ],
      [
        11356,
        "조희대 대법원장 탄핵소추에 반발하는 대학생들이 오늘 서울 신촌에서 대규모 집회를 열고 여의도 국회까지 행진합니다."
      ],
      [
        11364,
        "현장에 나가 있는 취재기자 연결해 보겠습니다."
      ],
      [
        11367,
        "… 기자, 현장 상황 전해 주시죠."
      ]
    ]
  },
  {
    "key": "rally-11372",
    "school": "",
    "who": "KBS 현장 보도 · 집회 인원 추산과 행진 예정 경로",
    "start": 11372,
    "end": 11437,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        11372,
        "네, 이곳 신촌 연세로엔 각 대학 학생들이 입장을 이어가고 있습니다."
      ],
      [
        11378,
        "학생들이 무대 방향으로 입장할 때마다 집회 참석자들이 환호성을 보내고 있습니다."
      ],
      [
        11384,
        "이곳엔 집회 시작 1시간 반 만에 주최 측 추산 3,500명이 모였는데요."
      ],
      [
        11389,
        "주최 측은 총 5천 명이 참석할 거로 내다보고 있습니다."
      ],
      [
        11393,
        "졸업생과 일반 시민도 행진에 함께할 수 있다고 밝혀서 인원은 더 불어날 거로 보입니다."
      ],
      [
        11399,
        "5시부터 집결을 시작한 학생들은 잠시 뒤 집회 시작을 알리는 출정식을 엽니다."
      ],
      [
        11406,
        "참가 대학들이 함께 쓰고 이름 올리는 공동시국선언문도 발표할 예정입니다."
      ],
      [
        11411,
        "시국선언문에는 서울대와 부산대를 비롯한 32개 대학이 함께합니다."
      ],
      [
        11416,
        "학생들은 저녁 8시부터는 신촌을 출발해 서강대교를 지나 여의도 국회 앞으로 행진하는데요."
      ],
      [
        11423,
        "9시 반부터 여의도에서 본집회를 열고 11시에 일정을 마무리할 예정입니다."
      ],
      [
        11429,
        "경찰은 밤 10시까지 신촌 일대 차량 통행을 막고 행진 때는 국회의사당역까지 2개 차로를 통제하기로 했습니다."
      ]
    ]
  },
  {
    "key": "rally-11438",
    "school": "",
    "who": "KBS 보도 · 학생총회 개최 상황 질문",
    "start": 11438,
    "end": 11444,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        11438,
        "학생총회를 열고 규탄 결의안을 채택하는 대학들도 계속 늘고 있죠?"
      ]
    ]
  },
  {
    "key": "rally-11445",
    "school": "",
    "who": "KBS 현장 보도 · 대학별 총회 진행 상황",
    "start": 11445,
    "end": 11475,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        11445,
        "지난주 고려대학교를 시작으로 대학들이 속속 학생총회를 열고 규탄 입장을 결의하고 있습니다."
      ],
      [
        11452,
        "어제 오후부터 오늘 새벽 사이 서울대와 서강대, 경희대, 단국대 그리고 이화여대가 규탄 결의안을 통과시켰습니다."
      ],
      [
        11460,
        "오늘도 서울시립대와 한국외대 등에서 학생총회가 열리고 있습니다."
      ],
      [
        11464,
        "지금까지 대법원장 탄핵소추 규탄을 공식 결의한 대학은 10곳이 넘는데 더 불어날 거로 보입니다."
      ],
      [
        11471,
        "지금까지 신촌 연세로에서 전해드렸습니다."
      ]
    ]
  },
  {
    "key": "rally-13683",
    "school": "",
    "who": "현장 구호 · 학생들에게 전한 감사",
    "start": 13683,
    "end": 13696,
    "stage": "신촌",
    "flag": "화자 미확인 · 같은 구호 세 차례",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        13683,
        "젊은이들 고맙다."
      ],
      [
        13688,
        "젊은이들 고맙다."
      ],
      [
        13693,
        "젊은이들 고맙다."
      ]
    ]
  },
  {
    "key": "rally-16807",
    "school": "",
    "who": "KBS 보도 · 탄핵소추 전 의견 수렴에 대한 학생들의 질문",
    "start": 16807,
    "end": 16821,
    "stage": "신촌",
    "flag": "보도 앞부분 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        16807,
        "민주당 지도부는 연일 경청을 강조하고 있습니다."
      ],
      [
        16811,
        "하지만 국회 앞 학생들은 민주당이 탄핵소추 전에 국민들의 의견을 충분히 물었는지 민주당에 묻고 있습니다."
      ],
      [
        16819,
        "KBS 뉴스 […]입니다."
      ]
    ]
  },
  {
    "key": "rally-17200",
    "school": "",
    "who": "KBS 현장 보도 · 서강대교 연결 마무리",
    "start": 17200,
    "end": 17218,
    "stage": "신촌",
    "flag": "앞부분 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17200,
        "… 입장을 전할 예정입니다."
      ],
      [
        17202,
        "총학생회 차원에서 탄핵소추 규탄을 공식 결의하는 대학도 늘고 있습니다."
      ],
      [
        17207,
        "오늘도 서울시립대와 한국외대 등에서 학생총회가 열렸고 현재까지 규탄을 결의한 대학은 13곳입니다."
      ],
      [
        17214,
        "지금까지 서울 서강대교에서 전해드렸습니다."
      ]
    ]
  },
  {
    "key": "rally-17218",
    "school": "",
    "who": "KBS 보도 · 신촌 집회 취재 소개",
    "start": 17218,
    "end": 17230,
    "stage": "신촌",
    "flag": "일부 불명확",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17218,
        "집회가 열린 신촌 거리는 2년 전 대학생들이 비상계엄을 규탄하기 위해 모였던 곳입니다."
      ],
      [
        17225,
        "이들이 다시 모인 이유, … 기자가 취재했습니다."
      ]
    ]
  },
  {
    "key": "rally-17230",
    "school": "",
    "who": "KBS 보도 · 신촌 집회 참가자들의 목소리",
    "start": 17230,
    "end": 17259,
    "stage": "신촌",
    "flag": "일부 구간 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17230,
        "2년 전 겨울, 비상계엄을 규탄하며 신촌 거리를 가득 메웠던 학생들, 2년이 지나 또다시 거리를 빼곡히 채웠습니다."
      ],
      [
        17253,
        "비상계엄에 반대해 광장을 지켰던 학생들은 그때나 지금이나 같은 마음이라고 말합니다."
      ]
    ]
  },
  {
    "key": "rally-17259",
    "school": "",
    "who": "현장 인터뷰 · 계엄 당시 집회에 참여한 이유",
    "start": 17259,
    "end": 17267,
    "stage": "신촌",
    "flag": "보도에서 발언이 끊김",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17259,
        "12·3 내란 […] 계엄 당시에 굉장히 분노했었고 정말 정치 이념과 관계없이 이것이 불의이기 때문에 여기에 참지 못하고 나온 […]"
      ]
    ]
  },
  {
    "key": "rally-17267",
    "school": "",
    "who": "KBS 보도 · 기성세대와 집권 여당을 향한 요청",
    "start": 17267,
    "end": 17276,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17267,
        "과거 민주화운동에 나섰던 기성세대와 집권 여당을 향해서도 같은 잣대로 바라봐 달라고 호소했습니다."
      ]
    ]
  },
  {
    "key": "rally-17276",
    "school": "",
    "who": "현장 인터뷰 · 민주주의와 집회 참여 동기",
    "start": 17276,
    "end": 17283,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17276,
        "우리 민주주의를 위해서 싸웠던 그 이데올로기와 신념과 지금 저희들이 이 총궐기에 나오고 있는 신념이 크게 다르지 않다고 저는 …"
      ]
    ]
  },
  {
    "key": "rally-17283",
    "school": "",
    "who": "현장 인터뷰 · 탄핵소추권 행사의 책임",
    "start": 17283,
    "end": 17297,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17283,
        "민주당은 지금 규칙 하에서 규칙을 무너뜨리고 있습니다."
      ],
      [
        17287,
        "탄핵소추라는 국회 권리 하에서 이거 권리니까 사용해도 문제없겠지 하고 책임 없이 대법원장을 탄핵소추했다는 것 자체로 …"
      ]
    ]
  },
  {
    "key": "rally-17297",
    "school": "",
    "who": "KBS 보도 · 시민과 고등학생 참가",
    "start": 17297,
    "end": 17302,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17297,
        "집회에는 가족 단위 시민들과 고등학생들도 함께했습니다."
      ]
    ]
  },
  {
    "key": "rally-17302",
    "school": "",
    "who": "현장 인터뷰 · 청년들에 대한 응원",
    "start": 17302,
    "end": 17309,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17302,
        "다음 세대인 청년들이 이렇게 용기 있게 또 소리를 내어 주는 것에 대해서 박수 치고 응원해 주고자 …"
      ]
    ]
  },
  {
    "key": "rally-17309",
    "school": "",
    "who": "현장 인터뷰 · 탄핵의 목적에 관한 의견",
    "start": 17309,
    "end": 17314,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17309,
        "헌법과 법률에 부합하지 않는 정치적인 목적을 가진 탄핵이라고 생각해서 …"
      ]
    ]
  },
  {
    "key": "rally-17314",
    "school": "",
    "who": "KBS 보도 · 의료지원 부스 설치",
    "start": 17314,
    "end": 17318,
    "stage": "신촌",
    "flag": "일부 불명확",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17314,
        "응급 상황에 대비해 의료지원 부스를 스스로 만들고"
      ]
    ]
  },
  {
    "key": "rally-17318",
    "school": "",
    "who": "현장 인터뷰 · 의료 지원 부스 운영 이유",
    "start": 17318,
    "end": 17324,
    "stage": "신촌",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17318,
        "건강상에 문제가 있을 수 있기 때문에"
      ],
      [
        17320,
        "동료 학생들의 안전을 좀 책임지고 싶다."
      ]
    ]
  },
  {
    "key": "rally-17324",
    "school": "",
    "who": "KBS 보도 · 안전 관리와 질서 유지",
    "start": 17324,
    "end": 17333,
    "stage": "신촌",
    "flag": "일부 불명확",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17324,
        "안전 관리를 맡은 학생들은 직접 경광봉을 들고 형광 띠를 두른 채 질서 유지에 나섰습니다."
      ],
      [
        17330,
        "KBS 뉴스 …입니다."
      ]
    ]
  },
  {
    "key": "rally-17333",
    "school": "",
    "who": "KBS 보도 · 연서명부터 학생총회와 거리 행진까지",
    "start": 17333,
    "end": 17383,
    "stage": "신촌",
    "flag": "일부 불명확",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17333,
        "국회에서 대법원장 탄핵소추안이 가결된 건 지난 10일입니다."
      ],
      [
        17338,
        "대학가에선 곧장 학과와 총학생회 이름으로 우려를 담은 시국선언이 잇따랐고,"
      ],
      [
        17343,
        "바로 다음 날 고려대 한 학생이 학생총회 소집을 요구하는 연서명을 시작했습니다."
      ],
      [
        17349,
        "일주일 뒤 고려대는 학생총회를 열어 전국 대학 가운데 처음으로 탄핵 규탄을 결의했습니다."
      ],
      [
        17356,
        "이후 중앙대, 부산대, 연세대는 물론 오늘 새벽 서울대와 경희대에서도 학생들이 밤샘 찬반 토론을 벌인 끝에 탄핵 규탄으로 뜻을 모았습니다."
      ],
      [
        17367,
        "지금까지 규탄 결의를 한 대학은 10여 곳, 총회 개최를 예고한 곳도 수십 곳에 이릅니다."
      ],
      [
        17374,
        "성명에서 대학 내 총회, 그리고 오늘 대규모 거리 행진까지 그 과정과 특징은 어떠했는지 … 기자가 정리했습니다."
      ]
    ]
  },
  {
    "key": "rally-17385",
    "school": "",
    "who": "KBS 보도 · 외부 정치단체 깃발에 대한 입장",
    "start": 17385,
    "end": 17393,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17385,
        "외부 정치단체 깃발을 거부한다."
      ],
      [
        17388,
        "대학생들은 집회 시작 전부터 정치권과 분명히 선을 그었습니다."
      ]
    ]
  },
  {
    "key": "rally-17393",
    "school": "",
    "who": "현장 발언 · 피켓 문구에 주목해 달라는 요청",
    "start": 17393,
    "end": 17397,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17393,
        "피켓에 저희 목소리가 있으니까 거기에 집중해 주시길 바랍니다."
      ]
    ]
  },
  {
    "key": "rally-17397",
    "school": "",
    "who": "KBS 보도 · 정치적 독립성",
    "start": 17397,
    "end": 17400,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17397,
        "누구의 편도 아니란 걸 거듭 강조했습니다."
      ]
    ]
  },
  {
    "key": "rally-17400",
    "school": "",
    "who": "KBS 현장 인터뷰 · 정당과 집회의 거리",
    "start": 17400,
    "end": 17411,
    "stage": "신촌",
    "flag": "소속·화자 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17400,
        "민주당 같은 경우에는 우리들을 보고 그냥 잘못 배웠다."
      ],
      [
        17404,
        "국민의힘 같은 경우에는 지금 내부 싸움하고 있죠."
      ],
      [
        17406,
        "이런 상황에서 지금 정치인을 끌고 가는 거는 …"
      ]
    ]
  },
  {
    "key": "rally-17411",
    "school": "",
    "who": "KBS 보도 · 앞선 학생총회 토론 소개",
    "start": 17411,
    "end": 17418,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17411,
        "앞서 열린 대학 학생총회에서도 정치권과 대법원장을 향한 거침없는 발언이 쏟아졌습니다."
      ]
    ]
  },
  {
    "key": "rally-17438",
    "school": "",
    "who": "KBS 보도 · 발언의 정치적 해석에 대한 경계",
    "start": 17438,
    "end": 17442,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17438,
        "이런 말들이 정치적으로 해석되는 건 경계했습니다."
      ]
    ]
  },
  {
    "key": "rally-17447",
    "school": "",
    "who": "KBS 보도 · 학생들의 자발적 참여",
    "start": 17447,
    "end": 17451,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17447,
        "대학생들은 특히 스스로 모여 만들어 낸 외침인 것을 강조했습니다."
      ]
    ]
  },
  {
    "key": "rally-17451",
    "school": "",
    "who": "현장 인터뷰 · 학생들이 직접 낸 목소리",
    "start": 17451,
    "end": 17457,
    "stage": "신촌",
    "flag": "뒷부분 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17451,
        "학생들이 자발적으로 움직여서 이뤄 낸 목소리다라는 걸 첫 번째로 말씀을 드리고 싶고 …"
      ]
    ]
  },
  {
    "key": "rally-17457",
    "school": "",
    "who": "KBS 보도 · 대학생 연대에 대한 평가",
    "start": 17457,
    "end": 17466,
    "stage": "신촌",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17457,
        "이번 대학생들의 연대 움직임은 민주주의를 당연하게 여기며 자란 세대의 주체적 목소리라는 점에서 되새겨볼 만하다는 평가가 있습니다."
      ]
    ]
  },
  {
    "key": "rally-17466",
    "school": "",
    "who": "인터뷰 · 배운 내용과 현실 사이의 차이",
    "start": 17466,
    "end": 17476,
    "stage": "신촌",
    "flag": "일부 불명확",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17466,
        "지금 세대는 민주주의나 자본주의 질서가 […] 된 상태에서 지금 성장을 한 세대들이잖아요."
      ],
      [
        17472,
        "그런데 실제로 그런 이론과 달리 큰 괴리를 느끼고 있다고 생각을 하거든요."
      ]
    ]
  },
  {
    "key": "rally-17476",
    "school": "",
    "who": "KBS 보도 · 총회 소집 요구와 직접 민주주의",
    "start": 17476,
    "end": 17485,
    "stage": "신촌",
    "flag": "일부 불명확",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17476,
        "개별 학생들의 소집 요구에 총회가 마련된 점에선 직접 민주주의 가능성을 보여 줬다는 평가도 나옵니다."
      ],
      [
        17483,
        "KBS 뉴스 …입니다."
      ]
    ]
  },
  {
    "key": "rally-17486",
    "school": "",
    "who": "KBS 보도 · 국회 앞 도착을 앞두고 정치권 반응 질문",
    "start": 17486,
    "end": 17503,
    "stage": "여의도",
    "flag": "일부 불명확",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17486,
        "학생들의 대규모 움직임이 어떻게 전개될지 정치권은 긴장 속에 관심을 집중하고 있습니다."
      ],
      [
        17492,
        "이번에 국회 연결합니다. … 기자, 곧 학생들이 국회 앞에 도착할 텐데요."
      ],
      [
        17498,
        "탄핵을 추진한 민주당이 더 촉각을 곤두세우고 있을 것 같아요."
      ]
    ]
  },
  {
    "key": "rally-17503",
    "school": "",
    "who": "KBS 국회 연결 · 면담 제안과 국회 대기 상황",
    "start": 17503,
    "end": 17516,
    "stage": "여의도",
    "flag": "뒷부분 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17503,
        "민주당 김민석 대표가 나서 학생들과 직접 만나고 싶다는 뜻을 전했지만 학생들 거절로 만남이 성사되지 않았습니다."
      ],
      [
        17511,
        "지도부는 그래도 국회에서 대기하며 상황을 지켜보고 있습니다."
      ]
    ]
  },
  {
    "key": "rally-17517",
    "school": "",
    "who": "KBS 국회 연결 · 면담에 관한 답변 일부",
    "start": 17517,
    "end": 17524,
    "stage": "여의도",
    "flag": "화자와 끝부분 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17517,
        "언제든지 입장이 정해지는 대로 저희들이 만나서 대화를 성실[…]."
      ]
    ]
  },
  {
    "key": "rally-17532",
    "school": "",
    "who": "현장 구호 · 탄핵소추 반대",
    "start": 17532,
    "end": 17536,
    "stage": "여의도",
    "flag": "앞부분 불명확",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17532,
        "… 탄핵소추 반대한다!"
      ]
    ]
  },
  {
    "key": "rally-17536",
    "school": "",
    "who": "참가자 응답 · 탄핵소추 반대",
    "start": 17536,
    "end": 17539,
    "stage": "여의도",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17536,
        "반대한다! 반대한다! 반대한다!"
      ]
    ]
  },
  {
    "key": "rally-17539",
    "school": "",
    "who": "현장 구호 · 집권 세력 규탄",
    "start": 17539,
    "end": 17543,
    "stage": "여의도",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17539,
        "헌정질서 파괴하는 집권 세력 규탄한다!"
      ]
    ]
  },
  {
    "key": "rally-17543",
    "school": "",
    "who": "참가자 응답 · 규탄 구호",
    "start": 17543,
    "end": 17547,
    "stage": "여의도",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17543,
        "규탄한다! 규탄한다! 규탄한다!"
      ]
    ]
  },
  {
    "key": "rally-17547",
    "school": "",
    "who": "현장 인사 · 구호 마무리",
    "start": 17547,
    "end": 17549,
    "stage": "여의도",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17547,
        "감사합니다."
      ]
    ]
  },
  {
    "key": "rally-17631",
    "school": "",
    "who": "사회자 · 취재 구역과 안전 통로 정리 요청 도입",
    "start": 17631,
    "end": 17636,
    "stage": "여의도",
    "flag": "일부 불명확",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17631,
        "저희 … 설정을 한 게 지금 망가지고 있는데 …"
      ]
    ]
  },
  {
    "key": "rally-17636",
    "school": "",
    "who": "사회자 · 여의도 무대 앞 안전 통로 확보 요청",
    "start": 17636,
    "end": 17739,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17636,
        "지금 여기 앞쪽에 계신 분들 … 여기에 계시면 안 됩니다. 저희 … 만들어 놓은 거라서."
      ],
      [
        17646,
        "아까 첫 번째 계신 지금 저 손 든 기자님 있죠? 저 기자님 제외하고 … 아, 감사합니다."
      ],
      [
        17654,
        "다시 한번 말씀드릴게요. 저기 첫 번째 기자님 제외하고는 다 뒤쪽으로 이동해 주시면 감사드리겠습니다."
      ],
      [
        17659,
        "저희가 안전 때문에 이쪽은 통로로 비워 놔야 돼서 이동해 주시면 감사드리겠습니다."
      ],
      [
        17666,
        "그리고 지금 여기 왼쪽도 마찬가지입니다. … 네, 맞습니다."
      ],
      [
        17674,
        "저 기자님 기준으로 뒤쪽으로, 뒤쪽으로 배치를 해 주셔야 됩니다. 뒤쪽으로 이동해 주셔야 됩니다."
      ],
      [
        17685,
        "그리고 무대 앞쪽에서도 지금은 이동해 주시면 감사하겠습니다. 이동해 주시죠. 이동해 주시죠."
      ],
      [
        17692,
        "자, 여기 이동해 주실까요? 이제 기자님들, 기자님들 이동해 주실까요? 이동해 주실까요?"
      ],
      [
        17699,
        "자, 여기 앞에 계신 기자님들 이동해 주실까요? 저희 이제 집회를 시작해야 돼서 이동해 주시면 감사드리겠습니다. 이제 시작해야죠. …"
      ],
      [
        17722,
        "제가 다시 한번 말씀드립니다. 기자님들 정말 죄송합니다."
      ],
      [
        17725,
        "왼쪽에 계신 기자님이랑 오른쪽에 계신 … 손 한번 들어 주시겠어요? 맨 앞쪽에 계신 분."
      ],
      [
        17731,
        "네, 저 손 든 기자님들 제외하고는 앞에서 뒤로 이동해 주셔야 됩니다. 네, 감사합니다."
      ]
    ]
  },
  {
    "key": "rally-17762",
    "school": "",
    "who": "사회자 · 행진 도착 인사와 대학 대표자 발언 예고",
    "start": 17762,
    "end": 17803,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17762,
        "여러분, 정말 고생 많으셨습니다. 우리가 신촌에 있다가 서강대교를 건너 결국 국회로 왔습니다."
      ],
      [
        17776,
        "네, 이제 저희는 우리 지금까지의 이 투쟁 …"
      ],
      [
        17787,
        "지금까지 이 운동의 열기를 이어 온 우리 사법부 탄압 그리고 권력 남용, 이 사안의 열기를 이어 오신 각 대학의 총학생회 분들을 만나 보겠습니다."
      ],
      [
        17799,
        "이 노래는 뭘까요?"
      ]
    ]
  },
  {
    "key": "rally-17809",
    "school": "",
    "who": "뒤쪽 참가자에게 이동과 어깨동무를 요청하는 말",
    "start": 17809,
    "end": 17816,
    "stage": "여의도",
    "flag": "화자 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17809,
        "뒤에 오신 분들 […] 움직여 주세요."
      ],
      [
        17814,
        "다 같이 어깨동무!"
      ]
    ]
  },
  {
    "key": "rally-17829",
    "school": "",
    "who": "음악 사이에 들린 혐오를 멈추자는 당부",
    "start": 17829,
    "end": 17833,
    "stage": "여의도",
    "flag": "화자 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17830,
        "여러분, 서로 혐오하지 맙시다."
      ]
    ]
  },
  {
    "key": "rally-17900",
    "school": "",
    "who": "구호 진행 안내 · 음악에 맞춰 구호 제안",
    "start": 17900,
    "end": 17903,
    "stage": "여의도",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17900,
        "리듬에 맞게 구호 한 번 해보겠습니다."
      ]
    ]
  },
  {
    "key": "rally-17908",
    "school": "",
    "who": "현장 구호 · 헌정질서 수호",
    "start": 17908,
    "end": 17910,
    "stage": "여의도",
    "flag": "음악과 겹쳐 앞부분 불명확",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17908,
        "… 헌정질서 수호하자!"
      ]
    ]
  },
  {
    "key": "rally-17910",
    "school": "",
    "who": "참가자 응답 · 헌정질서 수호",
    "start": 17910,
    "end": 17913,
    "stage": "여의도",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17910,
        "수호하자! 수호하자! 수호하자!"
      ]
    ]
  },
  {
    "key": "rally-17913",
    "school": "",
    "who": "현장 구호 · 법과 양심 존중",
    "start": 17913,
    "end": 17917,
    "stage": "여의도",
    "flag": "음악과 겹쳐 일부 불명확",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17913,
        "… 중단하고 법과 양심 존중하라!"
      ]
    ]
  },
  {
    "key": "rally-17917",
    "school": "",
    "who": "참가자 응답 · 존중 구호",
    "start": 17917,
    "end": 17920,
    "stage": "여의도",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17917,
        "존중하라! 존중하라! 존중하라!"
      ]
    ]
  },
  {
    "key": "rally-17920",
    "school": "",
    "who": "현장 구호 · 반대 구호 선창",
    "start": 17920,
    "end": 17924,
    "stage": "여의도",
    "flag": "음악과 겹쳐 일부 불명확",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17920,
        "… 반대한다!"
      ]
    ]
  },
  {
    "key": "rally-17924",
    "school": "",
    "who": "참가자 응답 · 반대 구호",
    "start": 17924,
    "end": 17927,
    "stage": "여의도",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17924,
        "반대한다! 반대한다! 반대한다!"
      ]
    ]
  },
  {
    "key": "rally-17931",
    "school": "",
    "who": "참가자 응답 · 규탄 구호",
    "start": 17931,
    "end": 17935,
    "stage": "여의도",
    "flag": "앞선 선창은 음악과 겹쳐 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17931,
        "규탄한다! 규탄한다! 규탄한다!"
      ]
    ]
  },
  {
    "key": "rally-17935",
    "school": "",
    "who": "진행 안내 · 음악 중단 요청",
    "start": 17935,
    "end": 17939,
    "stage": "여의도",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17935,
        "여러분, 노래 꺼 주세요."
      ]
    ]
  },
  {
    "key": "rally-17939",
    "school": "",
    "who": "사회자 · 신청곡을 잘 들었는지 묻는 말",
    "start": 17939,
    "end": 17942,
    "stage": "여의도",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17939,
        "부산 갈매기, 여러분 잘 들으셨습니까?"
      ]
    ]
  },
  {
    "key": "rally-17942",
    "school": "",
    "who": "참가자 · 사회자의 질문에 대한 응답",
    "start": 17942,
    "end": 17943,
    "stage": "여의도",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17942,
        "네!"
      ]
    ]
  },
  {
    "key": "rally-17943",
    "school": "",
    "who": "사회자 · 부산대 대표 소개에 앞서 전한 말",
    "start": 17943,
    "end": 17950,
    "stage": "여의도",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17943,
        "제가 롯데 팬은 아닌데 제가 부산 갈매기가 최근에 정말 좋아진 계기가 있었습니다."
      ]
    ]
  },
  {
    "key": "rally-17950",
    "school": "",
    "who": "사회자 · 부산대 총학생회장 소개",
    "start": 17950,
    "end": 17955,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17950,
        "부산대학교 … 총학생회장님을 모시겠습니다."
      ]
    ]
  },
  {
    "key": "rally-17965",
    "school": "",
    "who": "사회자 · 취재진과 시민에게 이동 요청",
    "start": 17965,
    "end": 18022,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        17965,
        "자, 여러분 죄송합니다. 지금 진행해야 되는데 진행이 안 됩니다."
      ],
      [
        17968,
        "지금 오른쪽 왼쪽 앞에 계신 기자분들 다, 시민분들도 마찬가지입니다."
      ],
      [
        17973,
        "뒤로 가 주셔야 돼요. 여기 앞에 비워 주셔야 됩니다."
      ],
      [
        17975,
        "여러분들 때문에 지금 진행이 안 됩니다. 여러분, 이거 따라 주셔야 됩니다."
      ],
      [
        17979,
        "안전 때문에 어쩔 수 없는 거기 때문에 앞에 부분 비워 주셔야 되고, 아까 첫 번째 기자님 계실 거예요."
      ],
      [
        17985,
        "저 기자님 앞에 분들은 다 치워 주세요. 스태프분들 강력하게 치워 주셔도 됩니다."
      ],
      [
        17990,
        "손 드신 분, 기자분 제외하고 앞에 분들, 기자님들 다 뒤로 밀어 주세요."
      ],
      [
        17995,
        "지금 제가 한 다섯 번째 말씀드리고 있는 것 같은데 여러분이 따라 주셔야지 빠르게 안정적으로 안전하게 진행될 수 있습니다."
      ],
      [
        18003,
        "여러분 다 빨리 부산대 회장님 발언 들어 보셔야 되지 않겠습니까?"
      ],
      [
        18007,
        "네, 여러분 시민분들도 너무 참여해 주셔서 감사드리지만 안전 수칙에 따라서 요거 조금만 협조해 주시면 너무 감사드리겠습니다."
      ],
      [
        18017,
        "네, 그렇게 이동해 주시면 감사드리겠습니다."
      ]
    ]
  },
  {
    "key": "rally-18026",
    "school": "",
    "who": "사회자 · 첫 대표자 재소개",
    "start": 18026,
    "end": 18041,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        18026,
        "다시 소개하겠습니다. 다시 멋지게 …"
      ],
      [
        18038,
        "… 회장님 모시겠습니다."
      ]
    ]
  },
  {
    "key": "rally-18059",
    "school": "부산대",
    "who": "제58대 총학생회장",
    "start": 18059,
    "end": 18153,
    "stage": "여의도",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        18060,
        "안녕하십니까 멀리서 왔습니다. 제58대 부산대학교 총학생회장 …입니다."
      ],
      [
        18066,
        "반갑습니다."
      ],
      [
        18073,
        "오늘 이만 부산대학교 학우들을 대표해서 국회의 뜻을 전해드리러 직접 올라오게 되었습니다."
      ],
      [
        18081,
        "부산대학교는 지난 21일 학생총회를 개회하여 약 3,900명의 학생들이 참여하였고 모든 학생들이 소중한 의결권을 행사해 주셨습니다."
      ],
      [
        18092,
        "학생총회 개의 전 자유발언을 통해 학생들의 의견을 들어보기도 하였고 의견 안건 의결 전 찬반토론을 진행하는 등 이번 일련의 일들에 대해 다양한 시각이"
      ],
      [
        18105,
        "존재한다는 사실을 알게 되었습니다. 그러나 학생총회의 표결기준 약 98.8%의 학생들이 이번 조희대 대법원장 탄핵소추 한 가결에 대해 반대하였습니다."
      ],
      [
        18119,
        "이에 부산대학교 학생들을 대표하는 저도 이번 조희대 대법원장 탄핵소추 한 가결에 대해 반대하겠습니다."
      ],
      [
        18131,
        "또한 이러한 학생들의 목소리에 귀를 닫는 정부 여당에게도 깊은 유감의 말씀을 표합니다."
      ],
      [
        18137,
        "추운 날씨에도 불구하고 계속해서 이어지는 학생들의 처절한 외침은 좌우 진영의 논리가 아닌 대한민국이 앞으로 향하고자 하는 열망임을 알아주시길 간곡히 부탁드립니다."
      ],
      [
        18150,
        "이상으로 마치도록 하겠습니다. 감사합니다."
      ]
    ]
  },
  {
    "key": "rally-18161",
    "school": "",
    "who": "사회자 · 다음 학교를 묻다",
    "start": 18161,
    "end": 18164,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        18161,
        "다음 학교는 어디죠?"
      ]
    ]
  },
  {
    "key": "rally-18206",
    "school": "고려대",
    "who": "학생총회 의장 · 이지민",
    "start": 18206,
    "end": 18595,
    "stage": "여의도",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        18223,
        "지난주 고려대 학생총회 의장을 맡았던 내 이름은 이! 지!"
      ],
      [
        18230,
        "민! 여러분 제 이름은 전국대학생 여러분한테 당첨 인사 드립니다."
      ],
      [
        18246,
        "네 여러분 오늘 우리는 사법부의 독립과 삼권분립을 수호하고 판결 불복과 정치보복이라는 의혹을 받는 이번 조희대 대법원장에 대한 탄핵소추를 규탄하기 위해 모였습니다."
      ],
      [
        18260,
        "우리는 윤호개인도 아니고 극우도 아닙니다 조희대 대법원장이 잘해서 그 개인을 지키자는 것도 아닙니다 그저 우리가 배워온 민주주의의 원칙과 대한민국의 헌정질서를"
      ],
      [
        18273,
        "지키기 위해 모인 것입니다 그렇지 않습니까 여러분 지난주 고려대학교의 학생총회를 시작으로 전국 대학에서 학생총회가 속속들이 개의되고 있습니다"
      ],
      [
        18287,
        "처음은 외롭습니다 총회가 성사될지도 외결의 결과가 어찌 될지도 예측할 수 없는 순간들이었습니다 각 대학에서 시국선언문이 발표됐을 때 모 민주당"
      ],
      [
        18300,
        "의원은 곡부시라고 했습니다 논의도 이루어지지 않았다며 폄훼했습니다 고려대학교 학생총회가 개의됐을 때 몇몇 인사들은 간식을 받으러 총회에"
      ],
      [
        18313,
        "참석했다고 했습니다 10%의 참석은 대표성을 가질 수 없다며 조롱했습니다."
      ],
      [
        18321,
        "하지만 여러분 지금의 상황은 어떻습니까? 많은 학교에서 학생총회가 성사되었고 규탄안건이 가결되었습니다."
      ],
      [
        18330,
        "이제 누구도 외롭지 않습니다. 더 이상 대학생들의 목소리는 무시할 수 있는 목소리가 아닙니다."
      ],
      [
        18338,
        "그리고 다들 들으셨는지 모르겠지만 얼마 전에 전남대에도 학생총회가 개의가 됐다고 들었습니다."
      ],
      [
        18345,
        "다들 알고 계셨습니까? 그만큼 모든 전국의 학교들에 점점 퍼지는 이 학생총회의 물결은 고려대학교가 던졌던 첫 번째 물음에"
      ],
      [
        18358,
        "답해주신 모든 대학의 구성원 여러분 덕분일 것입니다. 이 자리를 빌어 모든 구성원 여러분께 감사와 함께 박수 한 번 참으십시다 여러분."
      ],
      [
        18372,
        "저는 지난주 학생총회 의장으로서 찬성과 반대가 자유롭게 오가고 자신과 다른 의견을 이야기하는 학우에게도 기꺼이 박수를 보내는 학생들의 모습을 보았습니다."
      ],
      [
        18386,
        "우리는 서로의 의견을 경청했고 치열하게 토론했으며 민주적인 절차에 따라 의결했습니다."
      ],
      [
        18393,
        "그렇다면 지금 탄핵소추를 추진한 5당에게 묻겠습니다. 여러분은 탄핵소추 과정에서 그만큼 치열하게 토론하셨습니까?"
      ],
      [
        18403,
        "다른 의견을 경청하고 국민을 설득하기 위해 노력하셨습니까?"
      ],
      [
        18409,
        "우리는 국회의 탄핵소추권을 부정하는 것이 아닙니다. 사법부가 어떠한 견제도 받아서는 안 된다고 주장하는 것도 아닙니다."
      ],
      [
        18418,
        "그러나 권한을 가지고 있다는 것이 그 권한의 모든 행사를 정당화하는 것은 아닐 것입니다."
      ],
      [
        18424,
        "그렇지 않습니까? 여러분 다수의 의상을 가지고 있다는 것이 무엇이든 해도 된다는 걸 의미합니까?"
      ],
      [
        18434,
        "민주주의는 권력을 획득하는 것으로 완성되는 것이 아닙니다. 권력을 가진 자가 스스로의 권력을 절제할 때 대화와 토론을 통해 결론을 만들어야 할 때 비로소 민주주의는"
      ],
      [
        18447,
        "온전히 작동될 수 있습니다. 우리가 이번 탄핵소추를 규탄하는 것은 정치권의 이해관계에 부합하지 않은 판결을 내렸다는 이유만으로 위헌위법임이 증명되지"
      ],
      [
        18460,
        "않은 이유만으로 법관이 탄핵의 대상이 되어 앞으로의 사법부의 독립이 위협받는 선례를 남겨서는 안 되기 때문일 것입니다."
      ],
      [
        18469,
        "지금 집권세력에게 요구합니다 대법원장이 어떤 헌법과 법률을 구체적으로 위반하였는지 그리고 그것이 사법부 수장의 직무를 정지시키고 파면을 요구할 만큼"
      ],
      [
        18482,
        "중대한 사안인지 국민 앞에 명백히 소명하십시오 국민적 공감대와 충분한 수기가 부족했던 이번 탄핵소추에 대한 정치적 책임을 회피하지 마십시오 더 이상의"
      ],
      [
        18495,
        "사법부에 대한 정치적 압박을 중단하고 헌법재판소의 독립적이고 공정한 심판을 존중하십시오 조희대 대법원장 탄핵이 인용되지 않으면 헌법재판소가 해산되어야"
      ],
      [
        18508,
        "한다는 말이 맞습니까 여러분 그리고 더불어민주당과 함께 탄핵을 추진한 모든 5당 여러분 탄핵소추의 철회 입장을 밝히십시오 지금 대학생들의"
      ],
      [
        18521,
        "목소리는 이 탄핵이 정당하지 않았음을 이야기하고 있습니다 그것이 맞지 않습니까 우리가 바라는 것은 어떠한 정치세력이 집권하더라도 권력분립의"
      ],
      [
        18535,
        "원칙이 흔들리지 않는 대한민국입니다. 2년 전 우리는 행정부의 권력 남용을 규탄하기 위해 광장에 모였습니다."
      ],
      [
        18543,
        "그리고 오늘 우리는 입법부의 권력 남용을 규탄하기 위해 다시 광장에 모였습니다."
      ],
      [
        18549,
        "그 권력을 가진 사람이 바뀌었을 뿐 우리가 지키고자 하는 민주주의의 원칙은 바뀌지 않습니다."
      ],
      [
        18557,
        "그 원칙을 지키기 위해 모인 전국대학생 여러분과 끝까지 함께하고 싶습니다."
      ],
      [
        18563,
        "감사합니다. 저희 같이 구호 외치고 오겠습니다."
      ],
      [
        18570,
        "흔들리는 삼권분립 헌정질서 수호하자 수호하자 수호하자 사법 압박 중단하고 법과 양심 존중하라 판결"
      ],
      [
        18584,
        "물복 정치보복 탄핵소추 반대한다 헌정질서 파괴하는 집권세력 규탄한다 감사합니다"
      ]
    ]
  },
  {
    "key": "rally-18600",
    "school": "",
    "who": "사회자 · 행진 중 합류한 공동사회자 소개",
    "start": 18600,
    "end": 18620,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        18600,
        "네, 저희 이렇게 평화 시위가 잘 진행되고 있습니다."
      ],
      [
        18608,
        "네, …님. 우리 사실 …님께서 우리가 서강대교를 다 먹어 버리는 바람에 못 건너오시다가 좀 뒤늦게 건너오셨습니다."
      ]
    ]
  },
  {
    "key": "rally-18621",
    "school": "",
    "who": "공동사회자 · 서강대교를 건너온 소감",
    "start": 18621,
    "end": 18640,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        18621,
        "아, 네. 건너오느라 정말 힘들었는데 이미 많은 분들께서 이렇게 같이 함께해 주시고,"
      ],
      [
        18627,
        "또 마침 방금 연설을 멋지게 해 주신 분이 제 과 동기거든요."
      ],
      [
        18633,
        "고려대학교에 대한 사랑과 고려대학교 국어교육과에 대한 자부심이 잔뜩 올라가는 … 것 같습니다."
      ]
    ]
  },
  {
    "key": "rally-18640",
    "school": "",
    "who": "사회자 · 홍익대 소개",
    "start": 18640,
    "end": 18657,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        18640,
        "네, 좋습니다. 여러분들 다들 얼굴이 추워서 빨개지시고 있는 것 같은데 …"
      ],
      [
        18649,
        "여러분, 대한민국의 건국이념 홍익인간, 홍익대학교 모셔 보겠습니다."
      ]
    ]
  },
  {
    "key": "rally-18670",
    "school": "홍익대",
    "who": "제61대 총학생회장 · 김빈",
    "start": 18670,
    "end": 18773,
    "stage": "여의도",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        18671,
        "안녕, 안녕, 안녕하십니까! 저는"
      ],
      [
        18676,
        "홍익대학교의 일원이자 홍익대학교의 제61대 총학생회장 김빈이라고 합니다 저는"
      ],
      [
        18690,
        "이 자리에 오르기 전에 저 스스로에게 질문을 한번 던져봤습니다 나는 왜 이 자리에 섰을까 그 답을 찾는 데까지는 멀리 걸리지 않았습니다 저희 홍익대학교 학우들은 이미"
      ],
      [
        18703,
        "저에게 많은 의견들을 주었고 많은 의견들을 각자 서로 토론하면서 지내고 있었습니다 총학생 회장으로서 네 의견을 절대 묵수하라고 지나칠 수 없었습니다 여기"
      ],
      [
        18716,
        "계신 여러분들도 마찬가지라고 생각을 합니다 이 추운 날, 특히 누구보다 연말을 즐기셔야 하는 오늘 여러분들께서 누가 시키지도 않았고 여러분들이 자발적으로 이 자리에 나가오신 거 저는"
      ],
      [
        18729,
        "그것이 바로 단결이라고 생각합니다 홍익대학교는 힘을 합칠 때 단결홍익이라는 이름을 사용하는데요 홍익은 세상을 널리 이롭게 한다는 의미를 가지고 있는데요 저희는"
      ],
      [
        18742,
        "단순하게 이 자리에서 모이는 것 뿐만 아니라 여러분들께서 모여주신 이 힘을 세상을 널리 이롭게 하는 데 쓰도록 하겠습니다 근데 저는 지금까지 단결"
      ],
      [
        18755,
        "홍익이라는 외침만 했었는데 저는 오늘 이 자리에선 단결 한 곡을 외치고 싶습니다 제가 단결을 하면 여러분들은 한 곡을 외쳐주시기 바랍니다 단결!"
      ],
      [
        18770,
        "감사합니다"
      ]
    ]
  },
  {
    "key": "rally-18782",
    "school": "",
    "who": "공동사회자 · 서울대 소개",
    "start": 18782,
    "end": 18816,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        18782,
        "네, 다음으로는 저희 방금 이제 … 사회자분께서 대한민국의 어떤 건국이념, 홍익인간을 말을 해 주셨는데,"
      ],
      [
        18793,
        "저는 이번에 사실상 되게 많은 … 사실 제가 되게 좋아하는 학교예요."
      ],
      [
        18800,
        "고려대 말고 고려대 다음으로 두 번째로 좋아하는 학교인데, 여러분들 혹시 대한민국의 수도가 어딘지 알고 계신가요?"
      ],
      [
        18808,
        "뭐라고, 잘 안 들려요. 뭐라고요?"
      ],
      [
        18811,
        "서울대학교 모셔 보도록 하겠습니다. 큰 박수 부탁드리겠습니다."
      ]
    ]
  },
  {
    "key": "rally-18822",
    "school": "서울대",
    "who": "단과대학생회장연석회의 의장 · 박인겸",
    "start": 18822,
    "end": 18972,
    "stage": "여의도",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        18824,
        "안녕하세요. 2027 서울대학교 총학생회 단과대학생회장 연석회의 의장 박인겸입니다."
      ],
      [
        18837,
        "다들 이렇게 추운 겨울에 자리해주셔서 정말 감사하다는 말씀 드리겠습니다. 어제 서울대학교에서는 국회의 대법원장 탄핵소추 규탄 여부에 관한 전체 학생총회가 개최되었습니다."
      ],
      [
        18850,
        "다양한 의견과 정치적 성향을 가진 학우분들께서 무려 2,000명이 넘게 모여주셔서 하나의 목소리를 내주셨습니다."
      ],
      [
        18858,
        "그리고 그 목소리는 명확했습니다. 학우분들께서는 이번 탄핵소추를 규탄하는 데 의견을 모아주셨고 또 후속행동의 권한을 저희 연석회의 운영위원회에게 위임하셨습니다."
      ],
      [
        18871,
        "그렇게 학우분들의 총의를 확인하여 오늘 제가 이 자리에 섰습니다. 탄핵소추는 헌법에 보장된 입법부의 권한이고 이번 탄핵소추안은 합법적 절차를 거쳐 가결되었습니다."
      ],
      [
        18884,
        "하지만 지난 12월 13일 게시된 서울대학교 성명문 민주주의는 절제 위에 선다에서 밝혔듯이 합법적 권한 행사일지라도 그 제도의 취지는 충분히 고려되었어야 합니다."
      ],
      [
        18897,
        "제도적 자제는 바로 이것을 촉구하는 미덕입니다. 제도적 자제가 있어야 우리 민주주의는 형식에 그치지 않고 실질적인 의미를 가질 수 있습니다."
      ],
      [
        18907,
        "그러나 이 탄핵소추는 사유와 무관한 효과를 노리고 추진되었으며 그 사유 중에는 다수당의 단합도 포함되어 있었습니다."
      ],
      [
        18918,
        "이는 헌법 수호의 최후 수단인 탄핵을 다수당의 정치적 도구로 전락시킨 것입니다."
      ],
      [
        18925,
        "서울대학교뿐만 아니라 전국의 수많은 대학에서 오신 분들이 학생들의 총인을 모아 오늘 이 자리에 함께 있습니다."
      ],
      [
        18932,
        "저는 이번 탄핵소추가 우리 헌정질서를 위협하는 중대한 문제라는 데에 공감대가 형성되었다고 생각합니다."
      ],
      [
        18940,
        "모두 함께 모여 목소리를 보태주시면 감사드립니다. 우리의 목소리가 이 사안에 대한 단순한 찬성 반대로 분류되지 않기를 바랍니다."
      ],
      [
        18950,
        "정파적 논리로 대학생들의 문제제기가 이해되지 않기를 바랍니다."
      ],
      [
        18956,
        "또한 정치권에 촉구합니다. 헌정질서를 지키기 위한 우리의 진심을 고쾌하지 말아주십시오."
      ],
      [
        18963,
        "우리의 목소리에 귀 기울여 주시고 우리의 문제의식을 진지하게 받아들여 주십시오. 감사합니다."
      ]
    ]
  },
  {
    "key": "rally-18975",
    "school": "",
    "who": "사회자 · 동국대 소개",
    "start": 18975,
    "end": 18996,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        18975,
        "네, 좋습니다. 다음 대학은 동국대입니다!"
      ],
      [
        18983,
        "아, 멋있게 하고 나오시네요."
      ],
      [
        18992,
        "여러분, 큰 박수 다시 한번 부탁드리겠습니다."
      ]
    ]
  },
  {
    "key": "rally-18999",
    "school": "동국대",
    "who": "총학생회 비상대책위원장 · 조승우",
    "start": 18999,
    "end": 19124,
    "stage": "여의도",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        19000,
        "안녕하세요 동국대학교 총학생회 비상대책위원장 철학과 다니고 있는 조승우라고 합니다 여러분 정말 많이 오셨네요 날씨가 좀 궂은데도 불구하고"
      ],
      [
        19014,
        "일단 민주당 김민석 대표께서 말씀하셨습니다. 대법원장 탄핵은 민주주의의 성장통이라고 때린 사람이 맞은 사람에게 그건 성장통이라 말하지 않습니다."
      ],
      [
        19025,
        "그리고 이런 말도 들려옵니다. 학생들이 잘 몰라서 그렇다. 우리는 이미 잘 알고 있습니다."
      ],
      [
        19032,
        "탄핵소추가 국회의 권한이라는 것 이미 잘 알고 있습니다. 대법원장도 잘못함에 책임져야 한다는 것 우리는 이미 잘 알고 있습니다."
      ],
      [
        19040,
        "그러나 그 무거운 권한을 중대성이 부재한 빈약한 사유로 발의 하루 만에 졸속으로 표결했다는 것도 이미 잘 알고 있습니다."
      ],
      [
        19050,
        "오늘 만든 전례가 어떤 결과를 초래할지 이미 잘 알고 있습니다. 몰라서 나온 게 아닙니다."
      ],
      [
        19056,
        "잘 알아서 그래서 나온 겁니다. 저도 계엄을 비난했습니다. 계엄에 반대할 때는 깨어있는 청년이고 대법원장 탄핵에 반대하면 뭘 모르는 청년입니까?"
      ],
      [
        19070,
        "청년은 박수 칠 때만 시민입니까? 이 시국을 가장 오래 살아갈 사람은 우리 청년 대학생입니다."
      ],
      [
        19080,
        "그래서 이 이야기는 우리가 시작했고 우리가 이어갈 겁니다."
      ],
      [
        19087,
        "민주당 김민석 대표님 학생들을 만나겠다고 하셨습니다. 좋습니다."
      ],
      [
        19094,
        "설명하러 오지 말고 들으러 오십시오."
      ],
      [
        19102,
        "그리고 그 어떠한 정당 또는 정파 세력도 우리를 이용하려 들지 마십시오. 청년은 도구가 아닙니다."
      ],
      [
        19110,
        "우리는 이미 잘 알고 있습니다. 이제 제도권이 할 차례입니다. 동국대학교 학우 여러분 26일 학생총회에 꼭 참석해 주십시오 우리 모두 국민주권의 등불이 됩시다 감사합니다"
      ]
    ]
  },
  {
    "key": "rally-19139",
    "school": "",
    "who": "사회자 · 경희대 소개",
    "start": 19139,
    "end": 19154,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        19139,
        "제가 외대인데 외대는 동대문구에 있습니다. 그리고 고려대 상징 동물은 뭐죠?"
      ],
      [
        19145,
        "호랑이죠, 호랑이. 저희 둘의 라이벌이 있는데요. 바로 동대문의 사자 경희대를 모셔 보겠습니다."
      ]
    ]
  },
  {
    "key": "rally-19163",
    "school": "경희대",
    "who": "서울캠퍼스 총학생회장",
    "start": 19163,
    "end": 19365,
    "stage": "여의도",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        19165,
        "안녕하십니까 경희대학교 서울캠퍼스 총학생회장 …입니다 반갑습니다"
      ],
      [
        19178,
        "여러분 저희 한가지 상상을 해봅시다 여러분께서 국가로부터 억울한 일을 당해서 여러분의 기본권이 침해되고 그 침해를"
      ],
      [
        19191,
        "보상받기 위해서 법원을 찾아갔습니다 근데 그 법원의 재판관들이 권력의 눈치를 보는 재판관이라면 여러분들은 어디에 기댈 수 있을까요?"
      ],
      [
        19205,
        "여러분 … 탄핵소추안에는 사법부는 국민의 기본권을 수호하는 최후의 보루라고 명시되어 있습니다."
      ],
      [
        19219,
        "그들도 알고 있습니다. 사법부가 국민의 기본권을 수호하는 최후의 보루인 이유는 그 어떤 권력 앞에서도 그 어떤"
      ],
      [
        19232,
        "힘 앞에서도 눈치 보지 않고 온전히 증거에 기반해서 온전히 법관의 양심에 기반해 판결해야 하기 때문입니다."
      ],
      [
        19242,
        "맞지 않습니까?"
      ],
      [
        19251,
        "그러한 점에서 우리 청년들은 우리 국민들은 사법부가 국가의 권력에 눈치를 보지 않게 될까 우려하는 것입니다."
      ],
      [
        19261,
        "맞습니까?"
      ],
      [
        19267,
        "여러분 국회에서 쓸 수 있는 합법적인 권한을 썼다고들 합니다."
      ],
      [
        19274,
        "그러나 우리가 언제 국가 권력이 합법적으로 쓰였다고 해서 그거에 대해서 목소리도 낼 수 없게 됐습니까?"
      ],
      [
        19284,
        "우리는 국가 권력이 합법적으로 쓰였든 불법적으로 쓰였든 그것이 우리가 생각하기에 맞지 않는다고 생각된다면 잘못됐다고 생각된다면 우리는 거기에 대해서 잘못됐다고"
      ],
      [
        19298,
        "목소리 … 수 있어야 합니다, 여러분!"
      ],
      [
        19307,
        "경희대학교는 어제 학생총회에서 대법원장 탄핵소추안 가결에 대한 규탄을 경희대학교 학생사회의 공식 입장으로"
      ],
      [
        19320,
        "정의 내렸습니다. 이제 경희대학교를 대표하는 목소리로서 공식적으로 이야기하겠습니다."
      ],
      [
        19330,
        "국회의 대법원장 탄핵소추안 가결 행태는 매우 매우 잘못되었습니다."
      ],
      [
        19346,
        "여러분 이 자리에 모으셨고 앞으로도 더 많은 분들이 모으실 거라고 믿습니다. 우리 계속해서 이 국가 권력의 부당한 사용을 막을 수 있도록 이 국가 권력이 국민의 견제 없이"
      ],
      [
        19359,
        "사용되는 것을 막을 수 있도록 끝까지 싸웁시다. 감사합니다."
      ]
    ]
  },
  {
    "key": "rally-19371",
    "school": "",
    "who": "사회자 · 다음 연사 확인과 서울시립대 소개",
    "start": 19371,
    "end": 19404,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        19371,
        "저 혹시 다음으로 연설하실 총학생회장님 대기 중이실까요?"
      ],
      [
        19389,
        "저희 이렇게 계속해서 뜨거운 열기를 지치지 말고 이어가시죠."
      ],
      [
        19394,
        "저희 굳이 불필요한 사회 다 빼고 바로바로 소개해 드리겠습니다."
      ],
      [
        19398,
        "다음 학교는 서울시립대에서 발언해 주시겠습니다. 큰 박수 부탁드리겠습니다."
      ]
    ]
  },
  {
    "key": "rally-19412",
    "school": "서울시립대",
    "who": "제62대 총학생회장",
    "start": 19412,
    "end": 19631,
    "stage": "여의도",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        19415,
        "여러분 시민 여러분 반갑습니다 서울시립대학교 제62대 총학생회장 …입니다 반갑습니다 단 6월 10일 우리"
      ],
      [
        19428,
        "학우들은 전문관 앞에 모였습니다 투표소까지 가고도 투표용지의 한장을 받지 못한 시민들이 있었기 때문입니다."
      ],
      [
        19436,
        "그날 우리는 서울의 국립대학으로서 시민의 한 표를 지키려고 요구했습니다."
      ],
      [
        19442,
        "그리고 금요일 아침 10시에 서울시립대학교 대강당 학우분들이 다시 모여주셨습니다."
      ],
      [
        19450,
        "제가 발의한 결의안에 찬성하는 학우도 반대하는 학우도 단상에 섰습니다. 서로의 말을 끝까지 듣고 포결한 결과 서울시립대학교 전체 학생총회는 국회의 대법원장 탄핵소추를"
      ],
      [
        19463,
        "교탄하기로 결의했습니다. 저는 그 뜻을 전하러 학우들과 함께 신촌을 거쳐 이곳 국회 앞까지 왔습니다."
      ],
      [
        19479,
        "우리 대학뿐만 아닙니다. 전국에 있는 모든 총학생회는 공약 사업 하나를 할 때도 학우들에게 설문을 돌립니다."
      ],
      [
        19489,
        "그 공약을 내골고 당선된 저 역시 다시 붙습니다. 학우분들께 정말 필요한 사업인지 제가 놓친 점은 없는지 그 답을 듣고 나면 다시 공약으로 내건 사업조차"
      ],
      [
        19502,
        "할지 말지 다시 논의하게 됩니다. 국회의원 여러분 국회는 그랬습니까?"
      ],
      [
        19510,
        "대법원장의 어떤 헌법행위가 헌법이나 법률을 위반했다고 판단하셨습니까?"
      ],
      [
        19516,
        "사법부 수상의 권한을 멈출만큼 그 위반이 중대하다고 본 이유를 이번 소추에 반대하는 국민에게도 충분히 설명했다고 과연 자신할 수 있습니까?"
      ],
      [
        19529,
        "법관의 중립성 사법부의 중립성이라는 것은 그 자체로 존재하는 가치입니다 대법원장에게 위법이 있다면 구체적인 근거 들어 책임을 물으십시오."
      ],
      [
        19543,
        "어느 정당이 유리한 판결이 나왔느냐를 기준으로 법관의 중립을 재단한다면 다음 선거에서 다수당이 바뀌는 날 법전의 기준도 바뀌어야 합니까?"
      ],
      [
        19557,
        "우리 시대하고 여러분 우리의 교훈 진리창조봉사를 계약하실 것입니다."
      ],
      [
        19564,
        "권력이 답을 정해놓은 곳에 진리는 없습니다. 다른 목소리를 막는 곳에 창조는 없습니다."
      ],
      [
        19572,
        "시민의 권리를 외면하는 국립대학의 봉사는 없습니다 지난 6월 투표소에 섰던 그 시민이 내일은 국가를 상대로 홀로 법정에 설 수 있습니다."
      ],
      [
        19585,
        "그날 그 시민이 무엇을 믿고 법정에 서겠습니까?"
      ],
      [
        19589,
        "누가 권력을 쥐고 있든 법원이 자신의 말을 듣고 법과 증거에 따라 판단해 주리라는 그 하나의 믿음 때문입니다."
      ],
      [
        19597,
        "국회의원 여러분 이번 탄핵소추의 근거를 그 시민 앞에 똑똑히 명확히 밝히십시오 오늘의 다수당도 오늘의 대법원장도 언젠가는"
      ],
      [
        19610,
        "바뀝니다 그 뒤에도 시민이 공정한 재판을 받을 권리는 온전히 남아야 합니다."
      ],
      [
        19619,
        "시대의 이름으로 고합니다. 권력은 유한하나 헌법의 가치는 영속하여야 합니다."
      ],
      [
        19628,
        "감사합니다."
      ]
    ]
  },
  {
    "key": "rally-19632",
    "school": "",
    "who": "사회자 · 한국외대 소개",
    "start": 19632,
    "end": 19642,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        19632,
        "네, 감사합니다. 다음은 한국외국어대학교 모시겠습니다."
      ],
      [
        19638,
        "… 학생총회 끝내고 시립대랑 외대 둘 다 모셨습니다."
      ]
    ]
  },
  {
    "key": "rally-19646",
    "school": "한국외대",
    "who": "서울캠퍼스 총학생회장",
    "start": 19646,
    "end": 19922,
    "stage": "여의도",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        19648,
        "안녕하십니까. 서울캠퍼스 제60대 총학생회장 …입니다."
      ],
      [
        19657,
        "네 사실 이렇게 중요한 자리인 줄 모르고 제가 학생총회 준비에 여념이 없어서 미처 어떤 발언을 할 부분을 준비하지 못했습니다 여러분 여기 다 계신가요?"
      ],
      [
        19670,
        "여러분 학생총회 오셨나 했습니다 뭔지 아시죠 여러분?"
      ],
      [
        19678,
        "여러분 외쳐주셔야 됩니다 아 작아요 작아 다시 하겠습니다 여러분 뒤에 있는"
      ],
      [
        19691,
        "아 잘 안 들리시는 것 같습니다 그럼 앞에 있는 분들이 더 크게 외쳐주셔야 돼요 앞에 계신 두 분 크게 외쳐주세요"
      ],
      [
        19706,
        "저희도 오늘 이 구호를 학생총회에서 시간이 끝날 때마다 그리고 자유발언 넘어갈 때마다 계속 외쳤습니다."
      ],
      [
        19714,
        "왜냐? 우리는 하나이기 때문인데요. 학생총회라는 의미가 무엇입니까? 우리 학우들의 총회를 하나로 모아서 수기와 토론을 거쳐서 하나의 의견으로 모아가는 과정입니다."
      ],
      [
        19725,
        "국회는 과연 그 과정을 거쳤습니까? 오늘 외대는 오전 10시에 시작해서 오후 5시에 학생총회가 끝났습니다."
      ],
      [
        19733,
        "7시간 동안 그 중 5시간은 개회를 기다리며 각자의 의견을 나누는 자유발언 진행하였고 2시간 동안 표결을 진행했습니다."
      ],
      [
        19745,
        "6시간 동안의 수기에 학원들 지치시기도 했고 또 중간에 저희가 비가 많이 와서 다들 담요를 덮으면서 또 비가 그치기를 함께 기다렸었는데요."
      ],
      [
        19756,
        "과연 국회는 그리고 법 여권은 야당과 이런 수기의 과정 거칠 노력 들으셨습니까?"
      ],
      [
        19764,
        "과연 우리 오늘 학생총회 진행한 외대만큼 들으셨습니까? 저는 정말 직접적으로 물어보고 싶었습니다."
      ],
      [
        19774,
        "이러한 물음들 이제는 국회가 답할 차례라고 생각합니다. 국회의사당 앞에서 이런 말을 하는 게 사실 굉장히 마음이 쉽지 않은데요."
      ],
      [
        19783,
        "그럼에도 불구하고 국민들에게 분명히 답해야 되는 부분들은 분명히 답하십시오. 총학생의 대표들과 만난다고 해서 해결된 문제가 아닙니다."
      ],
      [
        19792,
        "전국 대학생들이 복붙 혹은 생각 없는 대학생들이라는 표현에 큰 상처받았고 사과한다고 끝날 문제가 아닙니다."
      ],
      [
        19801,
        "근본부터 개혁하십시오. 오늘 이 부분을 이 지적을 학생총회의 결의를 다지면서 규탄 결의안에 대한 피드백으로 받았습니다."
      ],
      [
        19811,
        "정치인들이 대학생들을 국민으로 보고 있지 않은데 이런 부분에 대한 규탄이 필요하지 않겠느냐 그런 부분은 정말 전적으로 동감했지만 바뀌실이라 믿고 오늘의 목소리를"
      ],
      [
        19824,
        "오늘 이 자리에 모인 대학생들의 열정과 뜨거움을 보고 근본적으로 개혁해 나가시리라고 굳게 믿고 해당 부분은 규탄 결의안에 반영하지 않았습니다 이제부터"
      ],
      [
        19837,
        "개혁하십시오 국회뿐만 아니라 사법부 헌법재판소 모두 국민이 똑똑히 보고 있다는 사실 인지하고 부끄러운 행동 하지 마십시오"
      ],
      [
        19850,
        "제가 정말 말 그대로 프리스타일이기 때문에 마지막으로 한마디만 드리겠습니다 전국 각지에서"
      ],
      [
        19863,
        "이렇게 모여주셨는데 대학생이라고 통칭할 수 있겠습니다. 대학생 여러분 권력이 바뀔 때마다 헌법의 기준이 바뀌는 나라에서 살아가지 맙시다 이들에게 우리 오늘 분명하게"
      ],
      [
        19876,
        "말합시다. … 임기가 있고 당신들이 쥔 권력에도 임기가 있습니다 우리가 지킬 헌법은 당신의 임기보다 오래갑니다 맞습니까?"
      ],
      [
        19896,
        "한국의 대학생 사회는 똑똑히 오늘 결의했습니다 대법원장 탄핵소추 문제 있습니다 규탄하는 바입니다 이 부분 국회에서 반드시 다시 논의해야 할 부분이고"
      ],
      [
        19909,
        "여권뿐만 아니라 야당에서도 그리고 사법부도 헌법재판소도 모두 이 사안을 좌시하지 말으셔야 할 것입니다."
      ],
      [
        19918,
        "이상으로 마치겠습니다. 감사합니다."
      ]
    ]
  },
  {
    "key": "rally-19925",
    "school": "",
    "who": "사회자 · 광주과학기술원 소개",
    "start": 19925,
    "end": 19944,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        19925,
        "네, 정말 방금 발언에서도 들었던 것처럼 오늘 정말 전국 각지에서 많은 대학생분들이 이곳에 함께하기 위해 찾아오셨는데요."
      ],
      [
        19934,
        "정말 멀리서 오셨습니다. 다음으로 모실 대표자분께서는 지스트에서 찾아주셨습니다. 큰 박수로 맞이해 주시길 바랍니다."
      ]
    ]
  },
  {
    "key": "rally-19947",
    "school": "광주과학기술원",
    "who": "학부 총학생회 비상대책위원장 · 김연우",
    "start": 19947,
    "end": 20119,
    "stage": "여의도",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        19948,
        "안녕하십니까 지스트 광주과학기술원 학부 총학생회 비상대책위원장 김연우입니다."
      ],
      [
        19958,
        "국회에서 대법원장 탄핵소추안이 가결되었습니다. 헌정사의 중대한 의미를 갖는 이번 결정에 충분한 논의와 숙의가 이루어졌는지 사법부의 독립이라는 헌법적 가치가"
      ],
      [
        19971,
        "충분히 고려되었는지 우리는 묻지 않을 수 없습니다. 전국 각지에서 묵묵히 학문을 탐구하고 연구에 매진하던 과학기술 특성화 대학의 학생들도 목소리를"
      ],
      [
        19984,
        "내기 위해 일어서고 있습니다 대한민국의 미래를 연구하던 학생들이 오늘은 대한민국의 미래를 걱정하며 이 자리에 섰습니다 우리는 과학을 공부하고"
      ],
      [
        19997,
        "연구하는 사람들입니다 과학자에게 자신의 가설이 틀렸다는 사실은 실패가 아닙니다 진실에 한 걸음 더 가까워졌다는 뜻입니다 아무리 위대한 학자의 이론이라도"
      ],
      [
        20010,
        "우리는 그 근거에 의문을 제기할 수 있습니다. 오랜 시간 공들인 연구에서 자신의 가설과 다른 결과가 나온다면 바꾸어야 할 것은 연구의 결과가 아니라 자신의"
      ],
      [
        20023,
        "생각입니다. 과학은 그렇게 발전해 왔습니다. 자신이 틀릴 수도 있음을 인정하는 사람들 끊임없이 질문하는 사람들 그리고 그 질문을 기꺼이"
      ],
      [
        20036,
        "받아들이는 사람들에 의해서 말입니다. 이러한 태도는 강의실과 연구실의 문을 나서는 순간에도 달라져서는 안 됩니다."
      ],
      [
        20046,
        "대학생 청년 여러분 저는 우리의 관심이 이번 사안으로 끝나지 않았으면 합니다."
      ],
      [
        20053,
        "오늘의 외침이 끝나고 각자의 일상으로 돌아가더라도 우리나라에서 어떤 법이 만들어지고 있는지 그 법이 어떠한 논의를 거쳐 만들어지는지 우리가 부여한 권한이 어떻게"
      ],
      [
        20066,
        "행사되고 있는지 끊임없이 관심을 기울입시다. 우리가 학문을 탐구하는데 쏟는 열정만큼 우리가 살아갈 세상에도 관심을 가집시다 민주주의는 위기의 순간에만"
      ],
      [
        20079,
        "지켜야 하는 것이 아닙니다 평범한 일상 속에서도 끊임없이 관심을 가지고 지켜나가야 민주주의 체제가 유지가 됩니다 오늘 우리가 이 자리에 모인"
      ],
      [
        20092,
        "의미가 오늘 하루만으로 끝나지 않기를 진심으로 바랍니다 그리고 마지막으로 사랑하는 광주과학기술원 학우 여러분 광주에서부터 이곳까지 결코 가깝지 않은 길을 함께 해주셔서 너무너무"
      ],
      [
        20105,
        "감사합니다 우리 학교는 단과대 규모로 작지만 우리가 세상을 향해 내는 목소리까지 작을 필요는 없습니다 여러분을 대표하여 이 자리에 설 수 있다는 사실이 정말로 자랑스럽습니다 감사합니다"
      ]
    ]
  },
  {
    "key": "rally-20122",
    "school": "",
    "who": "사회자 · 건국대 부총학생회장 소개",
    "start": 20122,
    "end": 20140,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        20122,
        "멀리서 이렇게 함께해 주신 분들께 또다시 깊은 감사를 드리겠습니다."
      ],
      [
        20128,
        "다음으로는 저희 건국대학교에서 발언을, 부총학생회장님께서 발언을 준비해 주시겠습니다."
      ],
      [
        20137,
        "큰 박수 부탁드리겠습니다."
      ]
    ]
  },
  {
    "key": "rally-20144",
    "school": "건국대",
    "who": "부총학생회장",
    "start": 20144,
    "end": 20240,
    "stage": "여의도",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        20145,
        "안녕하십니까 건국대학교 제58대 총학생회 부총학생회장 …입니다 먼저"
      ],
      [
        20158,
        "현재 건국대학교가 학생총회에 진행 중이기에 준비할 여력 없이 급하게 무대에 오른 점 양해 부탁드립니다."
      ],
      [
        20165,
        "오늘 저는 탄핵의 찬반을 넘어 이 자리에 모인 대학생들의 목소리가 과연 누구를 위해 사용되고 있는지를 묻고자 합니다."
      ],
      [
        20173,
        "대학생들의 연대는 그 자태로 존중받아야 합니다. 그러나 그 연대가 누군가의 정치적 영향력을 확대하기 위한 수단이 되어서는 안 됩니다."
      ],
      [
        20183,
        "학생사회의 이름으로 참여를 요구하고 그에 따른 책임과 부담을 각 대학에 떠넘기면서 정작 그 성과와 명분은 소수의 개인에게 돌아가는 구조가 되지 않도록 우리는 노력해야 합니다."
      ],
      [
        20195,
        "학생대표라는 직함은 개인의 정치적 미래를 위한 발판이 아닙니다. 학생들의 신뢰를 빌려 자신의 이름을 알리고 학생자치를 정치적 경력의 수단으로 일삼으려는 태도를 우리는"
      ],
      [
        20208,
        "이제는 경계해야 합니다. 정치인과 언론에도 말씀드리겠습니다 대학생들의 목소리를 특정 진역의 이해관계에 따라 해석하거나 자신들의 정치적 목적을 위해 소비하지 마십시오 우리는"
      ],
      [
        20221,
        "누군가의 정치적 성공을 위해 이 자리에 선 것이 아닙니다 학생사회의 주인은 학생이지 학생사회를 대표하는 몇몇 개인이 아닙니다 오늘 이 자리가 누군가의 이름을 남기는 자리가 아니라 대학생"
      ],
      [
        20234,
        "스스로의 목소리를 남기는 자리가 되기를 간절히 바랍니다. 감사합니다."
      ]
    ]
  },
  {
    "key": "rally-20245",
    "school": "",
    "who": "사회자 · 마지막 대표 발언 서강대 소개",
    "start": 20245,
    "end": 20258,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        20245,
        "저희 마지막으로 발언을 해 주실 대표자분을 모셔 보겠습니다."
      ],
      [
        20250,
        "여러분들 마지막인 만큼 그 어느 때보다도 큰 박수 부탁드리겠습니다."
      ],
      [
        20255,
        "서강대에서 발언 준비해 주시겠습니다."
      ]
    ]
  },
  {
    "key": "rally-20260",
    "school": "서강대",
    "who": "제54대 총학생회장",
    "start": 20260,
    "end": 20340,
    "stage": "여의도",
    "flag": "",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        20260,
        "안녕하십니까. 서강대학교 제54대 총학생회장 진효준입니다."
      ],
      [
        20265,
        "어제 서강대학교의 최고 의결기구인 전체학생총회에서 대법원장 탄핵소추안 통과에 대한 규탄 결의가 91.45%로 가결되었습니다."
      ],
      [
        20276,
        "충분한 숙의를 거쳐 모아진 청년서강 학우들의 의견을 전달드립니다."
      ],
      [
        20282,
        "정치권은 대학의 학생사회를 정치적 수단으로 활용하지 마십시오."
      ],
      [
        20286,
        "우리는 사법부의 편도 민주당과 국민의힘의 편도 아닙니다."
      ],
      [
        20291,
        "민주주의 국가에서 마땅히 지켜져야 할 원칙을 요구하는 바입니다."
      ],
      [
        20296,
        "숙의를 요구하는 것이 어떻게 진보와 보수를 구분하는 기준이 될 수 있습니까?"
      ],
      [
        20300,
        "숙의는 민주주의의 본질입니다."
      ],
      [
        20303,
        "정치권에 요구합니다. 양극단으로 … 구태정치를 멈추십시오."
      ],
      [
        20308,
        "자신의 기득권과 자리가 아닌 서민과 청년을 바라보고 대한민국의 미래를 바라보는 정치를 하십시오."
      ],
      [
        20315,
        "우리는 어떠한 권력도 대변할 생각이 없습니다."
      ],
      [
        20319,
        "헌법재판소에도 요구합니다. 어떠한 정치적 압력에도 흔들리지 말고 오직 헌법의 원칙에 입각하여 판단하십시오."
      ],
      [
        20328,
        "2024년 12월과 오늘 우리의 원칙은 달라지지 않았습니다."
      ],
      [
        20333,
        "우리가 지키고자 하는 것은 대한민국의 민주주의입니다. 감사합니다."
      ]
    ]
  },
  {
    "key": "rally-20348",
    "school": "",
    "who": "사회자 · 대표 발언 종료와 마지막 구호 예고",
    "start": 20348,
    "end": 20364,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        20348,
        "네, 이렇게 모든 대표자분들의 발언이 끝이 났습니다."
      ],
      [
        20356,
        "이제 우리가 마지막으로 구호를 외칠 수 있는 기회입니다. 학우 여러분, 크게 외치실 준비 되셨습니까?"
      ]
    ]
  },
  {
    "key": "rally-20364",
    "school": "",
    "who": "참가자 · 구호 준비 응답",
    "start": 20364,
    "end": 20365,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        20364,
        "[참가자] 네!"
      ]
    ]
  },
  {
    "key": "rally-20365",
    "school": "",
    "who": "사회자 · 준비 여부 재확인",
    "start": 20365,
    "end": 20368,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        20365,
        "진짜 되셨습니까?"
      ]
    ]
  },
  {
    "key": "rally-20368",
    "school": "",
    "who": "참가자 · 준비 재확인에 대한 응답",
    "start": 20368,
    "end": 20369,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        20368,
        "[참가자] 네!"
      ]
    ]
  },
  {
    "key": "rally-20369",
    "school": "",
    "who": "사회자 · 삼권분립과 헌정질서 구호 선창",
    "start": 20369,
    "end": 20373,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        20369,
        "흔들리는 삼권분립 헌정질서 수호하자!"
      ]
    ]
  },
  {
    "key": "rally-20373",
    "school": "",
    "who": "참가자 · 헌정질서 수호 구호 응답",
    "start": 20373,
    "end": 20376,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        20373,
        "[참가자] 수호하자! 수호하자! 수호하자!"
      ]
    ]
  },
  {
    "key": "rally-20376",
    "school": "",
    "who": "사회자 · 사법 압박 중단 구호 선창",
    "start": 20376,
    "end": 20380,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        20376,
        "사법 압박 중단하고 법과 양심 존중하라!"
      ]
    ]
  },
  {
    "key": "rally-20380",
    "school": "",
    "who": "참가자 · 법과 양심 존중 구호 응답",
    "start": 20380,
    "end": 20383,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        20380,
        "[참가자] 존중하라! 존중하라! 존중하라!"
      ]
    ]
  },
  {
    "key": "rally-20383",
    "school": "",
    "who": "사회자 · 탄핵소추 반대 구호 선창",
    "start": 20383,
    "end": 20388,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        20383,
        "판결 불복 정치 보복 탄핵소추 반대한다!"
      ]
    ]
  },
  {
    "key": "rally-20388",
    "school": "",
    "who": "참가자 · 탄핵소추 반대 구호 응답",
    "start": 20388,
    "end": 20391,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        20388,
        "[참가자] 반대한다! 반대한다! 반대한다!"
      ]
    ]
  },
  {
    "key": "rally-20391",
    "school": "",
    "who": "사회자 · 집권 세력 규탄 구호 선창",
    "start": 20391,
    "end": 20398,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        20391,
        "헌정질서 파괴하는 집권 세력 규탄한다! …"
      ]
    ]
  },
  {
    "key": "rally-20398",
    "school": "",
    "who": "사회자 · 서로를 향한 혐오를 멈추자는 발언",
    "start": 20398,
    "end": 20534,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        20398,
        "네, 고생 많으셨습니다. 저희 사회자들이 드리고 싶은 말씀이 좀 있는데 드려도 될까요?"
      ],
      [
        20406,
        "학우 여러분, 오늘 너무 추운 날에 고생 많으셨습니다. 이제 우리 사회에 만연한 이 혐오의 시대를 종식합시다."
      ],
      [
        20417,
        "탄핵에 반대한다고 해서 미워하지 말아 주십시오. 우리 역시 탄핵에 찬성한다고 해서 그들을 미워하지 맙시다."
      ],
      [
        20424,
        "어른들께서는 여러분과 다른 목소리를 내는 대학생들을 미워하지 말아 주십시오. 우리 대학생들 역시 우리를 이해 못하는 어른들을 미워하지 맙시다."
      ],
      [
        20433,
        "서로가 살아온 시대가 다르고 경험해 온 역사가 다르기에 대한민국을 걱정하는 마음이 서로 다른 결론에 도달할 수 있다는 사실을 인정합시다."
      ],
      [
        20442,
        "오늘 이곳에 모인 우리도 우리와 정반대의 목소리를 내는 이들도 내일이면 다시 같은 강의실에서 만나고 같은 직장에서 일하며 같은 식탁에 마주 앉아야 할 사람들입니다."
      ],
      [
        20456,
        "정치가 우리를 이용해 먹고 갈라놓더라도 우리가 서로를 포기하지는 맙시다."
      ],
      [
        20462,
        "그리고 언젠가 우리보다 더 젊은 세대가 우리의 잘못을 지적하며 거리로 나섰을 때 그들에게 설명이 부족했다고 내로남불하지 맙시다."
      ],
      [
        20476,
        "우리 자신에게 자신감 있는 어른이 됩시다."
      ],
      [
        20482,
        "민주주의에는 주인이 따로 없습니다. 민주화의 역사에도 독점적인 계승자는 없습니다."
      ],
      [
        20489,
        "1987년의 대학생들에게 그들만의 시대적 사명이 있었듯이 2026년의 대학생들에게도 우리만의 시대적 사명이 있으리라 믿습니다."
      ],
      [
        20500,
        "권력의 오만에 맞서 민주 헌정 질서를 지켜 내는 일, 그리고 서로를 향한 혐오를 걷어내고 무너진 공론장을 다시 세우는 일, 그리고 우리가 서로 사랑하는 일."
      ],
      [
        20513,
        "저는 그것이 오늘날 우리 세대가 감당해야 할 이 민주화의 과업이라고 굳게, 정말 굳게 믿습니다."
      ],
      [
        20523,
        "우리의 신념은 굳건하되 서로를 향한 마음만큼은 따뜻한 대한민국을 만들어 갑시다."
      ]
    ]
  },
  {
    "key": "rally-20534",
    "school": "",
    "who": "사회자 · 단체 사진 제안",
    "start": 20534,
    "end": 20557,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        20534,
        "이렇게까지 좋은 말씀을 전달해 드렸으니까 오늘만큼 … 따뜻한 대한민국은 없지 않을까라고 생각을 하거든요."
      ],
      [
        20543,
        "그래서 이렇게 모인 저희 대학생분들과 다 같이 사진으로 한번 오늘의 현장을 기록을 해 주는 것이 어떨까 싶은데 어떻게 생각하시나요?"
      ],
      [
        20555,
        "다들 사진 같이 찍어 주실 건가요?"
      ]
    ]
  },
  {
    "key": "rally-20557",
    "school": "",
    "who": "참가자 · 단체 사진 제안에 대한 응답",
    "start": 20557,
    "end": 20558,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        20557,
        "[참가자] 네."
      ]
    ]
  },
  {
    "key": "rally-20558",
    "school": "",
    "who": "사회자 · 시민에게도 촬영 참여 요청",
    "start": 20558,
    "end": 20561,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        20558,
        "우리 밖에 있는 시민분들도 같이 사진 찍어 주실 건가요?"
      ]
    ]
  },
  {
    "key": "rally-20561",
    "school": "",
    "who": "참가자 · 촬영 참여 요청에 대한 응답",
    "start": 20561,
    "end": 20562,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        20561,
        "[참가자] 네."
      ]
    ]
  },
  {
    "key": "rally-20562",
    "school": "",
    "who": "사회자 · 피켓을 들고 대표자도 대열에 서도록 안내",
    "start": 20562,
    "end": 20598,
    "stage": "여의도",
    "flag": "소속 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        20562,
        "감사합니다. 여러분 피켓을 높게 들어 올려 주세요."
      ],
      [
        20565,
        "여기 뒤에 끝까지 다 잘 보이니까 뒤에 앉아 계신 대학생분들 다 같이 함께 참여해 주시기 바랍니다."
      ],
      [
        20581,
        "옆에서 발언하시느라고 빠져 계셨던 대표자분들도 앞에 … 오셔서 다 같이 함께 사진 찍는 것이 좋을 것 같습니다."
      ]
    ]
  },
  {
    "key": "rally-20598",
    "school": "",
    "who": "현장 안내 · 촬영 거리와 대표자 위치",
    "start": 20598,
    "end": 20621,
    "stage": "여의도",
    "flag": "화자 확인 중",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        20598,
        "여러분들 너무 가까이서 찍지 말아 주십시오."
      ],
      [
        20613,
        "대표자분들은 저기 아래 같이 가서 사진 같이 찍으시죠."
      ]
    ]
  },
  {
    "key": "rally-20621",
    "school": "",
    "who": "진행 안내 · 촬영 대열 정리",
    "start": 20621,
    "end": 20658,
    "stage": "여의도",
    "flag": "다시보기 종료로 뒷부분 미확인",
    "video": "5aCQTV3MoW0",
    "lines": [
      [
        20621,
        "네, 저희 너무 딜레이가 되면 안 되니까 빠르게 제자리를 찾아서 이동해 주시면 감사드리겠습니다."
      ],
      [
        20634,
        "저희 … 빠르게 이동을 해 드릴게요."
      ],
      [
        20637,
        "… 빠르게 앞쪽으로 가서 같이 사진 남겨 주시기 바랍니다."
      ],
      [
        20642,
        "… 흔들리니까 더 이상 올라오지 마시고 …"
      ],
      [
        20649,
        "다들 모여 주셨나요?"
      ],
      [
        20656,
        "저희 대학생분들 다시 한번 피켓을 …"
      ]
    ]
  }
];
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

function rallySpeeches(active=''){
 const host=el('detail').querySelector('.jointDetail');if(!host)return;
 const panel=document.createElement('section');panel.className='rallyTalks';
 const names=[...new Set(rallyRecords.map(r=>r.school).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ko'));
 panel.innerHTML='<h3>총궐기 현장 발언</h3><p>현재 '+names.length+'개 대학의 발언 '+rallyRecords.filter(r=>r.school).length+'건과 소속 확인 중인 '+rallyRecords.filter(r=>!r.school).length+'건을 실었습니다. 교내 총회와 따로 집계합니다.</p><p>공동행동 공식 전체 영상은 확인 중입니다. KBS 현장 중계에서 들리는 대목을 자동 전사해 이름과 단어가 잘못 적혔을 수 있습니다. <a href="https://www.youtube.com/watch?v='+rallyVideos.march.video+'" target="_blank" rel="noopener">채널A 행진·국회 집회 재방송 ↗</a></p><label>학교별로 보기　<select id="rallySchool"><option value="">전체</option>'+names.map(n=>'<option value="'+esc(n)+'">'+esc(n)+' '+rallyRecords.filter(r=>r.school===n).length+'건</option>').join('')+'<option value="-">소속 확인 중</option></select></label><label>정렬　<select id="talkOrder"><option value="">진행순</option><option value="likes">좋아요 많은 순</option></select></label><small id="talkExplanation" role="status"></small><div class="talkRows"></div>';
 host.prepend(panel);
 const sel=el('rallySchool'),list=panel.querySelector('.talkRows');
 function renderTalks(){
  const subset=rallyRecords.filter(r=>!sel.value||(r.school||'-')===sel.value);
  list.innerHTML=['신촌','여의도'].map(stage=>{
   const group=subset.filter(r=>r.stage===stage);
   const rows=el('talkOrder').value==='likes'?hearts.order(group,r=>r.key):group;
   if(!rows.length)return '';
   return '<h4>'+stage+' · '+rows.length+'건</h4>'+rows.map(r=>'<details id="talk-'+r.key+'"><summary>'+esc(r.school||'소속 확인 중')+' · '+esc(r.who)+'<small>KBS '+stamp(r.start)+(r.flag?'　'+r.flag:'')+'</small></summary><div class="talkPlayer"></div>'+voiceActions(r.key,(r.school||'총궐기')+' 발언')+'<a href="https://www.youtube.com/watch?v='+r.video+'&amp;t='+r.start+'s" target="_blank" rel="noopener">유튜브에서 보기 ↗</a><div class="rlText">'+r.lines.map(([t,x])=>'<p><a href="https://www.youtube.com/watch?v='+r.video+'&amp;t='+t+'s" target="_blank" rel="noopener">'+stamp(t)+'</a>'+esc(x)+'</p>').join('')+'</div></details>').join('')
  }).join('');
  list.querySelectorAll('details').forEach(d=>d.ontoggle=()=>{
   const player=d.querySelector('.talkPlayer');
   if(!d.open){player.replaceChildren();return}
   list.querySelectorAll('details[open]').forEach(e=>{if(d!==e)e.open=false});
   const r=subset.find(r=>'talk-'+r.key===d.id);
   player.innerHTML='<iframe title="'+esc((r.school||stageLabel(r))+' 총궐기 발언')+'" src="https://www.youtube-nocookie.com/embed/'+r.video+'?start='+r.start+'&amp;end='+r.end+'&amp;playsinline=1" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe>';
  })
 }
 function stageLabel(r){return r.stage}
 const order=el('talkOrder');
 order.onchange=async()=>{
  if(order.value==='likes'){const pending=hearts.refresh();el('talkExplanation').textContent=hearts.description(true);await pending}
  if(!order.isConnected)return;
  el('talkExplanation').textContent=order.value==='likes'?hearts.description(true):'';
  renderTalks()
 };
 sel.onchange=renderTalks;renderTalks();
 const d=active&&el('talk-'+active);
 if(d){d.open=true;requestAnimationFrame(()=>d.scrollIntoView({block:'start'}))}
}
function companionSource(s,r){
 const v=s.clips?.[r.id];if(!v)return '';
 const alt=v.backup||v.officialView;
 return alt?'<p class="extraFilm"><a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v='+alt.video+'&amp;t='+(r.start-alt.offset)+'s">'+esc(alt.source)+(v.backup?' 보완 영상':' 공식본 같은 시각')+' ↗</a></p>':''
}

const fmtNum=x=>x==null?'—':x.toLocaleString('ko-KR');
const searchCache=new WeakMap();
function foldedText(v){
 return String(v).toLowerCase().normalize('NFKC').replace(/[^가-힣a-z0-9]/g,'').replace(/남녀|젠더|성별/g,'성별').replace(/끊어냅시다|끝내자|끝냅시다|끊어내자/g,'끝내자').replace(/대학교/g,'대')
}
function matchingSpeech(r,q){
 let data=searchCache.get(r);
 if(!data){data=foldedText([group(r),byId[r.s].name,attribution(r),r.tag||'자유발언',r.kind?floorTitle(r):'',r.id,r.note,...r.lines.map(x=>x[1])].join(' '));searchCache.set(r,data)}
 if(data.includes(foldedText(q)))return true;
 return q.trim().split(/[\s·,]+/).every(word=>{
  const z=foldedText(word);
  if(!z||data.includes(z))return true;
  if(['학생','학우','발언'].includes(z)&&q.trim().split(/\s+/).some(x=>foldedText(x)===foldedText(byId[r.s].name)))return true;
  const bare=z.replace(/(에서|으로|이랑|과|와|의|를|을|은|는|에|인데|이라던|이라고|라던|던)$/,'');
  return bare.length>=2&&data.includes(bare)
 })
}
function quickFind(){
 const input=el('allQuery');
 el('findSpeech').onsubmit=e=>{
  e.preventDefault();const query=input.value.trim();if(!query)return;
  const dest='#records?q='+encodeURIComponent(query);
  if(location.hash===dest)openCampus();else location.hash=dest;
  requestAnimationFrame(()=>el('q')?.scrollIntoView({block:'center'}))
 }
}
function rallyMatches(q){
 const wrap=el('extraMatches');
 if(!wrap)return;
 wrap.replaceChildren();
 if(!q||!foldedText(q))return;
 const rr=rallyRecords.filter(r=>{
   const t=foldedText(['전국 대학생 총궐기',r.stage,r.school,r.who,...r.lines.map(x=>x[1])].join(' '));
   return q.split(/\s+/).every(z=>t.includes(foldedText(z)))
 });
 if(rr.length)wrap.innerHTML='<details class="moreTalks" '+(rr.length<4?'open':'')+'><summary>전국 대학생 총궐기에서도 '+rr.length+'건 찾았습니다</summary>'+rr.map(r=>'<a href="#'+r.key+'">'+esc([r.stage,r.school,r.who].filter(Boolean).join(' · '))+'　↗</a>').join('')+'</details>';
}

const shareBase='https://henryhjna.github.io/student-voices/share/';
const shareURL=key=>shareBase+key+'.html';
const calendarKey=c=>'campus-'+Array.from(c.name+'-'+(c.campus||''),x=>x.codePointAt(0).toString(16).padStart(4,'0')).join('');
const campusKey=c=>c.videoKey||calendarKey(c);
const attribution=r=>[r.dept,r.anonymous?'익명':r.person||(r.captionName?r.captionName+' (철자 미확인)':''),r.speaker].filter(Boolean).join(' · ');
const siteHome=shareBase.slice(0,-6);
const shareIcon='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 14.5l5-5M8.5 9.5l-3 3a4.25 4.25 0 0 0 6 6l3-3M15.5 14.5l3-3a4.25 4.25 0 0 0-6-6l-3 3"/></svg>';
const shareButton=(k,label,caption='링크 복사')=>'<button type="button" class="shareLink" data-share="'+esc(k)+'" aria-label="'+esc(label)+' 링크 복사" title="'+esc(label)+' 링크 복사">'+shareIcon+'<span>'+esc(caption)+'</span></button>';
function copyDestination(b){
 const key=b.dataset.share;
 if(key==='home')return siteHome;
 const params=new URLSearchParams();
 if(b.closest('#calendar')&&['calendar','videos','live','pendingSchools'].includes(key)&&selectedDay){
  if(key==='calendar')params.set('day',selectedDay);
  if(el('stageFilter').value)params.set('phase',el('stageFilter').value)
 }
 if(key==='votes'&&el('votes').dataset.mode!=='summary'){
  params.set('view',el('votes').dataset.mode);
  if(el('resultArea').value)params.set('area',el('resultArea').value);
  if(el('resultOrder').value!=='date')params.set('order',el('resultOrder').value)
 }
 if(key==='sources'&&el('sourceSchool').value)params.set('school',el('sourceSchool').value);
 if(b.closest('#archive')&&!b.closest('article,.piece')&&['topics','compare','records','words','phrases','predicates','methods'].includes(key)){
  if(chosen.length!==ready.length)params.set('schools',chosen.map(i=>events[i].key).join(','));
  if(tab===1)params.set('kind',kind);
  if(axis&&tab===1)params.set('axis','1');
  if(!order&&[0,1].includes(tab))params.set('sort','speeches');
  if(kind===3&&!mergeVerbs)params.set('merge','no');
  if(tab===3&&focusTheme)params.set('theme',focusTheme);
  if(tab===0&&focusWord)params.set('word',focusWord);
  if(tab===2)for(const id of ['camp','stagePick','recordOrder','term','theme','number','q']){
   const val=el(id)?.value;
   if(val)params.set(id,val);
  }
 }
 if(b.closest('.shareCollection')){
  if(b.dataset.popup)params.set('popup',b.dataset.popup);
  const within=labels.indexOf(b.dataset.within);
  const selected=within>=0?[within]:chosen;
  if(selected.length<ready.length)params.set('schools',selected.map(i=>events[i].key).join(','));
 }
 const qs=params.toString();
 return shareURL(key)+(qs?'?'+qs:'');
}
function restoreSection(key,params){
 if(['calendar','videos','pendingSchools','regional','live'].includes(key)){
  reveal('schedule');
  const d=key==='videos'?'films':key==='live'?'live':key==='calendar'?params.get('day'):'pending';
  if([...dayKeys,'all','films','pending','live'].includes(d)||isArea(d))pickDay(d);else pickDay('all');
  if(Object.hasOwn(phaseNames,params.get('phase'))){
   el('stageFilter').value=params.get('phase');refreshListing()
  }
  el('calendar').scrollIntoView({block:'start'});return true
 }
 if(key==='sources'||key==='ledger'){
  reveal('methods');
  if(key==='ledger')el('ledger').open=true;
  if(key==='sources'&&Object.hasOwn(byId,params.get('school'))){sourceSchool.value=params.get('school');showSource()}
  el(key).scrollIntoView({block:'start'});return true
 }
 if(!['topics','compare','words','phrases','predicates','records','methods','archive'].includes(key))return false;
 ready=['records','archive'].includes(key)?recordReady:freeReady;
 const ids=(params.get('schools')||'').split(',');
 let picks=ids.map(k=>ready.find(i=>events[i].key===k)).filter(i=>i!==undefined);
 if(key==='records'&&params.get('camp')&&labels.includes(params.get('camp')))picks=[labels.indexOf(params.get('camp'))];
 chosen=picks.length?[...new Set(picks)]:ready.slice();
 tab=['words','phrases','predicates'].includes(key)?0:key==='compare'?1:['records','archive'].includes(key)?2:3;
 clearFilters();order=params.get('sort')==='speeches'?0:1;
 axis=key==='methods'||params.get('axis')==='1'?1:0;
 wordKind=key==='predicates'?3:key==='phrases'?1:0;
 compareKind=['0','1','2','3'].includes(params.get('kind'))?Number(params.get('kind')):2;
 mergeVerbs=params.get('merge')!=='no';
 if(tab===3&&Object.hasOwn(rules.axes[axis],params.get('theme')))focusTheme=params.get('theme');
 if(tab===0&&pools[wordKind].includes(params.get('word')))focusWord=params.get('word');
 render();
 if(tab===2){
  for(const id of ['camp','stagePick','recordOrder','term','theme','number','q']){
   const v=params.get(id),field=el(id);
   if(id!=='camp'&&v&&field&&(id==='q'||Array.from(field.options).some(o=>o.value===v))){
    field.value=v;field.dispatchEvent(new Event(id==='q'?'input':'change',{bubbles:true}))
   }
  }
 }
 const target=tab===3&&focusTheme?el('story'):tab===0&&focusWord?el('context'):null;
 (target||el('archive')).scrollIntoView({block:'start'});
 const popup=params.get('popup');
 if(popup&&(words.includes(popup)||topics.includes(popup)))drill(popup,chosen.length===1?labels[chosen[0]]:'');
 return true;
}
function shareSection(){
 const k=tab===3?(axis?'methods':'topics'):tab===1?'compare':tab===2?'records':kind===3?'predicates':kind===1?'phrases':'words';
 const labels={topics:'주제별 발언',methods:'발언 방식',compare:'학교별 비교',records:'발언 기록',words:'명사',phrases:'구절과 표현',predicates:'동사와 형용사'};
 el('tabShare').innerHTML=shareButton(k,labels[k],labels[k]+' 링크 복사');
}
function shareCalendar(){
 const k=selectedDay==='films'?'videos':selectedDay==='pending'?'pendingSchools':selectedDay==='live'?'live':'calendar';
 const label=isArea(selectedDay)?'지역':({videos:'영상 목록',pendingSchools:'날짜 미정',live:'생중계',calendar:'현황'})[k];
 el('dateShare').innerHTML=shareButton(k,label,label+' 링크 복사');
}
function shareSiteDialog(){
 if(!siteDialog.open)return;
 if(el('detail').querySelector('.youthDetail')){el('siteShare').innerHTML=shareButton('youth',youthEvent.title);return}
 const c=el('detail').querySelector('.jointDetail')?null:currentSite;
 const title=c?c.name+' 학생총회':'총궐기 집회';
 el('siteShare').innerHTML=shareButton(c?campusKey(c):'rally',title);
}
function initSharing(){
 const home=document.querySelector('#mast .homeLink');
 if(home&&location.protocol==='file:')home.href=location.href.split(/[?#]/)[0];
 document.querySelector('header h1').insertAdjacentHTML('afterend',shareButton('home','전체 페이지','전체 링크 복사'));
 document.querySelector('#sourcesList .sourcePicker').insertAdjacentHTML('beforeend',shareButton('sources','자료 출처와 집계 방법','출처 링크 복사'));
 const ledger=el('ledger');
 ledger.querySelector('summary')?.insertAdjacentHTML('afterend',shareButton('ledger','집계 보정 내역','보정 내역 링크 복사'));
 siteDialog.addEventListener('toggle',shareSiteDialog);
}
function copyFeedback(b){
 clearTimeout(b.resetShare);
 b.classList.add('copied');
 let live=document.getElementById('copyFeedback');
 if(!live){
  live=document.createElement('span');live.id='copyFeedback';live.setAttribute('role','status');live.setAttribute('aria-live','polite')
 }
 (b.closest('dialog')||document.body).append(live);
 live.textContent='링크를 복사했습니다';
 clearTimeout(live.timer);
 live.timer=setTimeout(()=>live.remove(),1900);
 b.resetShare=setTimeout(()=>b.classList.remove('copied'),1800)
}

const voiceActions=(id,label)=>'<span class="voiceActions">'+hearts.button(id,label)+shareButton(id,label)+'</span>';
const shareSpeech=r=>voiceActions(rowKey(r),[byId[r.s].name,r.person,r.kind?floorTitle(r):ordinal(r),stamp(r.start)].filter(Boolean).join(' '));
function recordAddress(dialog,r){
 const hash='#'+rowKey(r),old=location.hash===hash?'#records':location.hash;
 if(location.protocol==='file:')return;
 history.replaceState(history.state,'',hash);
 dialog.addEventListener('close',()=>{
  if(!dialog.open&&location.hash===hash)history.replaceState(history.state,'',location.pathname+location.search+old);
 },{once:true});
}
document.addEventListener('click',async event=>{
 const b=event.target.closest('[data-share]');
 if(!b)return;
 event.preventDefault();
 const url=copyDestination(b);
 try{await navigator.clipboard.writeText(url)}
 catch{
  const t=document.createElement('textarea');
  t.value=url;t.style.cssText='position:fixed;left:0;top:0;opacity:0';(b.closest('dialog')||document.body).append(t);
  let ok=false;try{t.select();ok=document.execCommand('copy')}catch{}finally{t.remove();b.focus({preventScroll:true})}
  if(!ok){window.prompt('아래 링크를 복사하세요.',url);return}
 }
 copyFeedback(b);
});

function speechPreview(r,w,text,full=false,at=r.start,query=""){
 const s=byId[r.s],key=rowKey(r),[v,sec]=recording(s,r,at);
 const action=archivedCue(s,r,at)?(r.lines.length?'원문만 보기':'기록 보기'):(r.kind==='link'?'영상 위치 보기':'원문 보기');
 const label=[s.name,ordinal(r),attribution(r),action].filter(Boolean).join(' ');
 const extra=rules.floorFrames?.[key];
 const credit=(!r.kind||extra?.[2]!=null)&&['Xf2ID6Ey8PQ','nB8tfQ-MoOc'].includes(v.video)?'<small class="stillCredit">서강대학교 방송국 SGBS</small>':'';
 if(key==='sogang-20261222-F32'&&full)text='“이제 우리 이 갈등, 우리 세대에서 끊어냅시다.” 지역·남녀·세대 갈등을 두고 한 말이다.';
 const poster=!!r.kind&&extra?.[2]==null;
 const path=r.kind?(extra?'media/'+extra[0]:'https://i.ytimg.com/vi/'+v.video+'/mqdefault.jpg'):'media/'+key+'.webp';
 const cell=extra?' class="frameTile" style="left:-'+(extra[1]%4)*100+'%;top:-'+Math.floor(extra[1]/4)*100+'%"':'';
 const badge=poster?'<small class="stillCredit">대표 화면</small>':credit;
 const thumb='<span class="frameShot"><img'+cell+' loading="lazy" decoding="async" width="320" height="180" src="'+esc(path)+'" alt=""><time>'+stamp(sec)+'</time>'+badge+'</span>';
 const meta='<span class="previewMeta">'+tag(s)+'<small>'+(r.kind?'<span class="floorType">'+esc(floorTitle(r))+(full?' · '+esc(s.date):'')+'</span>':(full?'자유발언 · '+esc(s.date)+' · ':'')+'<span class="recordOrdinal">'+ordinal(r)+'</span>')+'</small>'+(attribution(r)?'<b class="person">'+esc(attribution(r))+'</b>':'')+'</span>';
 return '<button class="speechRow'+(r.kind?' floorOpen':'')+'" type="button" data-query="'+esc(query)+'" data-at="'+at+'" data-record="'+esc(key)+'" data-from="'+esc(w)+'" aria-label="'+esc(label)+'" aria-haspopup="dialog">'+thumb+meta+
 '<span class="excerpt">'+esc(text)+'</span><span class="readMore">'+action+' <span aria-hidden="true">→</span></span></button>'
}
// Keep the two list views identical. Build the full transcript and player only on demand.
function recordPreview(r,term,topic,query){
 const q=foldedText(query);
 const match=r.kind&&q?r.lines.find(([,x])=>foldedText(x).includes(q)):null;
 const at=match?.[0]??(term?hit(r,term)[0]:null)??r.start;
 const sample=(match?.[1]||r.note||'').trim();
 const clipped=r.kind&&!r.title&&!match&&sample.length>=110;
 const text=sample.replace(/([.!?])(?=[가-힣])/g,'$1 ')+(clipped?'…':'');
 return '<article class="recordPreview"><div class="recordBody">'+
   speechPreview(r,term||topic,text,true,at,query)+shareSpeech(r)+'</div></article>'
}
function openRecord(b){
 const found=archiveRows.find(x=>rowKey(x)===b.dataset.record);
 const link=location.hash, turn=++readingTurn;
 if(found&&VoiceData.ensure([found],()=>openRecord(b),()=>readingTurn===turn&&location.hash===link&&b.isConnected))return;
 const r=archiveRows.find(item=>rowKey(item)===b.dataset.record),w=b.dataset.from||'',title=detailHeading(r);
 const bucket={keys:new Set([rowKey(r)]),at:Number(b.dataset.at),query:b.dataset.query,title};
 if(!reader.open){drill(w,group(r),bucket);return}
 playerStop();
 const dialog=document.createElement('dialog');dialog.className='singleSpeech';dialog.setAttribute('aria-label',title);
 dialog.innerHTML='<div class="readerHead between"><h2>'+esc(title)+'</h2><form method="dialog"><button autofocus>목록으로 ×</button></form></div><div class="soloBody"></div>';
 document.body.append(dialog);
 markSpeechTitle(dialog.querySelector('h2'),r);
 mountRecords(dialog.querySelector('.soloBody'),archiveRows,w,group(r),bucket);
 dialog.addEventListener('close',()=>{dialog.remove();if(b.isConnected)b.focus({preventScroll:true})},{once:true});
 dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const a=dialog.getBoundingClientRect();if(e.clientX<a.left||e.clientX>a.right||e.clientY<a.top||e.clientY>a.bottom)dialog.close()});
 dialog.showModal();recordAddress(dialog,r)
}

// Preserve original wording and the cue used for playback. Expand only within this speech.
function excerptAt(r,w,i){
 const text=r.lines.map(l=>l[1]).join(' ');
 const evidence=tagged(r,w)?r.marks[w][1].replace(/^…|…$/g,''):'';
 if(i<0)return evidence;
 const cue=r.lines.slice(0,i).reduce((n,l)=>n+l[1].length+1,0);
 const found=evidence?text.indexOf(evidence,Math.max(0,cue-100)):-1;
 const a=found<0?cue:found,b=found<0?cue+r.lines[i][1].length:found+evidence.length;
 const cuts=[0,...Array.from(text.matchAll(/[.!?。！？]+[”’"']?(?:\s+|$)/gu),m=>m.index+m[0].length),text.length];
 let left=cuts.filter(n=>n<=a).at(-1),right=cuts.find(n=>n>=b);
 if(right-left<45&&right<text.length){
  const next=cuts.find(n=>n>right);if(next-left<190)right=next
 }
 if(a-left>115)left=text.lastIndexOf(' ',a-86)+1;
 if(right-b>130){const at=text.indexOf(' ',b+95);if(at>0)right=at}
 return (left&&!cuts.includes(left)?'…':'')+text.slice(left,right).trim()+(!cuts.includes(right)?'…':'')
}
function piece(r,w){
 const s=byId[r.s],t=tagged(r,w)?r.marks[w][0]:hit(r,w)[0];
 const i=r.lines.findIndex(l=>l[0]===t);
 const quote=excerptAt(r,w,i);
 return '<div class="piece">'+speechPreview(r,w,quote,false,t)+shareSpeech(r)+(tagged(r,w)?'':fixes(r,t))+'</div>'
}
function proof(r,topic){
 if(r.kind)return '';
 const entries=Object.entries(r.marks);
 if(!entries.length)return '<p class="hint">분류 기준에 해당하는 대목이 없어 별도 주제를 붙이지 않았다.</p>';
 const line=([w,[t,q]])=>'<div><b>'+esc(w)+'</b>　'+transcriptLink(byId[r.s],r,t)+'<p>'+esc(q)+'</p></div>';
 return (topic&&tagged(r,topic)?'<div class="proof">'+line([topic,r.marks[topic]])+'</div>':'')+
 '<details class="proof"><summary>주제와 발언 방식 · 근거 '+entries.length+'개 보기</summary>'+[0,1].map(i=>{const group=entries.filter(([w])=>Object.hasOwn(rules.axes[i],w));return group.length?'<h4>'+axisNames[i]+'</h4>'+group.map(line).join(''):''}).join('')+'</details>'
}

function setupLedger(){
 const rs=all.filter(r=>r.fixes.length);
 el('ledger').innerHTML='<summary>집계에서 고친 표기와 영상 확인하기</summary><p>왼쪽은 원문, 오른쪽은 분석에 쓴 표기다. 시각을 누르면 해당 자막이 시작되는 지점으로 이동한다. 발음이 불분명해 문맥도 참고한 경우는 따로 표시했다.</p>'+rs.map(r=>'<div class="ledgerRow">'+tag(byId[r.s])+ordinal(r)+fixes(r)+'</div>').join('')
}
setupLedger();
function stories(rows){
 const data=makeList(rows,2);
 const d=data.find(x=>x.w===focusTheme);
 const few=d?sample(rows.filter(r=>tagged(r,d.w))):[];
 const ewha=rows.some(r=>r.s==='ewha-20261222');
 const lead=(rows.some(r=>r.s===kuKey)?'학생과 동문이':'학생들이')+' 총회에서 한 자유발언을 모았다.'+(ewha||rows.some(r=>r.s==='snu-20261222'||r.s==='hanyang-20261223')?' 정회나 성원 대기 중 발언도 포함했다.':'');
 view.innerHTML='<div class="storyLayout"><div class="lead"><h2>어떤 이야기가 오갔나</h2><p class="storyLead">'+lead+'</p><p class="hint">'+(axis?'발언 방식을':'주제를')+' 누르면 발언 원문과 영상을 볼 수 있다.</p><div class="flex"><a href="#sources">출처와 집계 방법</a><button class="small" id="save">주제별 집계 CSV 저장</button></div></div><div class="tally">'+axesBar(rows)+'<div class="between chartHeading"><span>'+(axis?'발언 방식':'주제')+'별 발언 수</span><span>전체 '+rows.length+'건 중</span></div><p class="multiNote">한 발언에 여러 '+(axis?'방식이':'주제가')+' 나올 수 있습니다.</p>'+
 '<div class="split unselected"><div>'+data.map(x=>'<button class="rank" aria-pressed="'+(d?.w===x.w)+'" aria-expanded="'+(d?.w===x.w)+'" data-theme="'+esc(x.w)+'"><b>'+esc(x.w)+'</b><span class="track" aria-hidden="true"><em style="width:'+pct(x.p)+'"></em></span><strong>'+x.n+'건</strong><span class="share">'+pct(x.p)+'</span></button>').join('')+'</div>'+
 (d?'<section class="reading" id="story"><div class="between"><h3>'+esc(d.w)+'</h3><button class="plain" data-dismiss="theme">닫기 ×</button></div><p>'+esc(rules.axes[axis][d.w])+'</p>'+(d.n?'<p class="hint">'+sampling()+'</p>'+few.map(r=>piece(r,d.w)).join('')+button(d.w,'발언 '+d.n+'건 모두 보기 →'):'<p>해당 발언이 없습니다.</p>')+'</section>':'')+'</div></div></div>';
 organizeNotes();
 if(d)view.querySelector('.rank[aria-expanded=true]').after(el('story'));
 exportRows=[['선택 학교','분류 기준','항목','정의','해당 발언 수','전체 발언 수','비율'],...data.map(x=>[chosen.map(i=>labels[i]).join(' / '),axisNames[axis],x.w,rules.axes[axis][x.w],x.n,x.N,pct(x.p)])];el('save').textContent=axis?'발언 방식별 CSV 저장':'주제별 CSV 저장';el('save').onclick=save
}
function overview(rows){
 const data=makeList(rows,kind),N=rows.length,ku=isKorea(rows);
 const head=[field(),order?'총횟수 ↓':'발언 수 ↓',order?'발언 수':'총횟수'];
 const val=x=>order?x.c:x.n,max=data.length?val(data[0]):1;
 const d=data.find(x=>x.w===focusWord);
 const body=visible(data).map(x=>'<tr class="'+(x.w===d?.w?'picked':'')+'"><td><button data-word="'+esc(x.w)+'" aria-expanded="'+(x.w===d?.w)+'" aria-label="'+esc(x.w)+'">'+labelWord(x.w)+'</button></td><td><span aria-hidden="true" class="bar"><i style="width:'+pct(val(x)/max)+'"></i></span><b>'+val(x)+(order?'회':'건')+'</b></td><td>'+(order?x.n+'건':x.c+'회')+'</td></tr>').join('');
 exportRows=[['학교·캠퍼스','전체 자유발언 수',field(),'총횟수','발언 수','통합 표기'],...data.map(d=>[chosen.map(i=>labels[i]).join(' / '),N,d.w,d.c,d.n,formsOf(d.w)])];
 const intro=(kind===1?'원문에서 같은 구절이나 활용형을 함께 찾았다. ':kind===3?(mergeVerbs?'‘현장에 오다’는 총회나 집회에 오거나 발언하러 나오는 경우를 묶었다. ‘눈이 오다’나 ‘판결이 나오다’는 따로 셌다. ':'‘말했다’와 ‘말하면’은 ‘말하다’로 세고, ‘이야기하다’는 따로 센다. '):'')+'한 발언에서 같은 말을 세 번 하면 총 3회, 발언 1건으로 셉니다. 표현을 누르면 그 말이 나온 대목을 볼 수 있습니다.';
 let panel='';
 if(d){
 const matches=rows.filter(r=>hit(r,d.w).length);
 const excerpts='<p class="hint">'+sampling()+'</p>'+sample(matches).map(r=>piece(r,d.w)).join('');
 panel='<div id="context" class="reading"><div class="between"><h3>‘'+esc(d.w)+'’</h3><button class="plain" data-dismiss="word">닫기 ×</button></div><p class="summaryline">발언 '+d.n+'건에서 모두 '+d.c+'회</p>'+familyLine(d.w,rows)+excerpts+(d.n?button(d.w,'발언 '+d.n+'건 모두 보기 →'):'<p>선택한 학교의 발언 원문에는 이 표현이 없습니다.</p>')+'</div>';
 }
 view.innerHTML='<div class="between"><h2>'+(kind===1?'구절과 표현':kind===3?'동사와 형용사':'자주 나온 명사')+'</h2>'+tools()+'</div><p class="intro">'+intro+'</p>'+groupInfo()+'<div id="add"></div><div class="plot unselected"><div><div class="scroll"><table class="wordList">'+tableHead(head)+'<tbody>'+body+'</tbody></table></div>'+moreRows(data)+'</div>'+panel+'</div>';
 if(d){
   const row=view.querySelector('tr.picked');
   const expansion=row.parentElement.insertRow(row.sectionRowIndex+1);
   expansion.className='expansion';
   const cell=expansion.insertCell();cell.colSpan=3;cell.append(el('context'))
 }
 control()
}
function compare(rows){
 const cols=chosen.slice().sort((a,b)=>a-b),data=makeList(rows,kind),themes=kind===2;
 const metric=themes||!order?'발언 수':'총횟수';
 const explanation=(cols.length===1?'위에서 학교를 한 곳 더 선택하면 두 학교를 비교할 수 있다. ':'')+'선택한 학교에서 '+metric+'가 많은 순으로 나열했다. 색이 진할수록 해당 학교에서 '+(themes?'그 항목에 속한':'그 말이 나온')+' 발언의 비율이 높다.';
 const caution=cols.length>1?'<p class="hint">비율은 해당 발언 수를 그 학교의 전체 발언 수로 나눈 값이다. 학교마다 신청 방식과 발언 시간이 달라 전체 학생의 의견으로 보기는 어렵다.</p>':'';
 exportRows=[[themes?axisNames[axis]:field(),...(themes?['정의']:(kind===0||kind===3)?['통합 표기']:[]),'합계 '+metric,...cols.flatMap(i=>['해당 발언 수','전체 자유발언 수','비율',...(themes?[]:['총횟수'])].map(t=>labels[i]+' '+t))]];
 const guide='<details class="compareGuide"><summary>표 읽는 법'+(themes?'과 분류 기준':'')+'</summary><p>'+explanation+'</p>'+caution+'</details>';
 const brief=cols.length===1?'비교할 학교를 위에서 더 선택하세요.':'색이 진할수록 '+(themes?(axis?'그 방식으로 말한':'그 주제를 다룬'):'그 표현이 나온')+' 발언의 비율이 높습니다.';
 const shown=new Set(visible(data));
 const body=data.map(d=>{
   const total=themes||!order?d.n:d.c;
   const line=[d.w,...(themes?[rules.axes[axis][d.w]]:(kind===0||kind===3)?[formsOf(d.w)]:[]),total],cells=cols.map(i=>{
    const z=stat(sets[i],d.w);
    line.push(z.n,z.N,pct(z.p),...(themes?[]:[z.c]));
    return '<td style="background:rgba(37,72,179,'+(.015+.34*z.p)+')">'+button(d.w,'<span class="rate">'+pct(z.p)+'</span><small class="cellCounts"><span class="fullCount">'+z.N+'건 중 '+z.n+'건</span><span class="shortCount">'+z.n+' / '+z.N+'</span>'+(themes?'':'<br>총 '+z.c+'회')+'</small>',labels[i])+'</td>'
   }).join('');
   exportRows.push(line);if(!shown.has(d))return '';return '<tr><td>'+button(d.w,labelWord(d.w)+'<small class="sum">합계 '+total+(themes||!order?'건':'회')+'</small>')+'</td>'+cells+'</tr>'
 }).join('');
 view.innerHTML='<div class="between"><h2>학교별 '+(themes?(axis?'발언 방식':'주제'):'단어와 표현')+' 비교</h2>'+tools()+'</div>'+(themes?axesBar(rows):'')+'<p class="matrixKey">'+brief+'</p>'+guide+groupInfo()+'<div id="add"></div><div class="scroll"><table class="matrix" data-metric="'+metric+'" style="--cols:'+cols.length+'">'+'<thead><tr><th scope="col">'+esc(themes?(axis?'발언 방식':'주제'):field())+'</th>'+cols.map(i=>'<th scope="col">'+schoolMark(byId[sets[i][0].s].name,'column')+'<span class="fullCount">'+esc(labels[i])+'</span><span class="shortCount">'+esc(byId[sets[i][0].s].name)+'</span><small class="schoolSize">'+sets[i].length+'건</small></th>').join('')+'</tr></thead>'+'<tbody>'+body+'</tbody></table></div>'+moreRows(data);
 sizeComparison(view.querySelector('table.matrix'));
 const guideBox=view.querySelector('.compareGuide');
 if(themes){
  const criteria=view.querySelector('.criteria');
  guideBox.append(criteria.previousElementSibling,criteria)
 }
 for(const td of view.querySelectorAll('.matrix td:not(:first-child)')){
  const b=td.querySelector('button');
  b.setAttribute('aria-label',[b.dataset.label,b.dataset.pick,b.querySelector('.rate').textContent,b.querySelector('.fullCount').textContent,'발언 보기'].join(' '))
 }
 control()
}
function library(rows){mountRecords(view,archiveRows.filter(r=>chosen.includes(labels.indexOf(group(r)))))}
const reader=el('reader');
let returnTo=null;
let readingTurn=0;
function drill(w,l='',subset=null){
 const need=subset?archiveRows.filter(row=>subset.keys.has(rowKey(row))):base();
 const link=location.hash,turn=++readingTurn;
 if(VoiceData.ensure(need,()=>drill(w,l,subset),()=>readingTurn===turn&&location.hash===link))return;
 playerStop();
 const single=subset?.keys.size===1;
 returnTo=document.activeElement;
 el('readerTitle').textContent=subset?.title||(l?l+' · ':'')+(w?'‘'+w+'’ 관련 발언':'발언 기록');
 mountRecords(el('readerBody'),subset?archiveRows:base(),w,l,subset);
 if(!single&&(w||l)&&(!subset?.keys||l&&subset.keys.size===sets[labels.indexOf(l)]?.length)){
  const shareKey=topics.includes(w)?'topics':w?'words':'records';
  el('readerBody').insertAdjacentHTML('afterbegin','<div class="shareCollection">'+shareButton(shareKey,'관련 발언','관련 발언 링크 복사')+'</div>');
  const c=el('readerBody').querySelector('[data-share]');c.dataset.popup=w;c.dataset.within=l;
 }
 reader.showModal();reader.scrollTop=0;
}
reader.addEventListener('close',()=>{
 if(reader.open)return; // An adjacent record can reopen the same dialog before this queued event.
 el('readerBody').replaceChildren();
 if(returnTo?.isConnected)returnTo.focus({preventScroll:true});
 returnTo=null
});
reader.addEventListener('click',e=>{
 if(e.target!==reader)return;
 const rect=reader.getBoundingClientRect();
 if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)reader.close()
});
function mountRecords(target,source,w='',l='',bucket=null){
 const prefix=target===view?'':'popup-';
 const el=id=>target.querySelector('#'+prefix+id);
 let number='',filtered=[];
 let term=words.includes(w)?w:'',topic=topics.includes(w)?w:'',q='',within=l,downloadRows=[];
 if(bucket?.keys.size===1){
   const r=source.find(row=>bucket.keys.has(rowKey(row)));
   target.innerHTML=article(r,'');if(target===document.getElementById('readerBody')){document.getElementById('readerTitle').textContent=detailHeading(r);markSpeechTitle(document.getElementById('readerTitle'),r);recordAddress(reader,r)}return
 }
 const timeline=!prefix||source.some(r=>r.kind&&(!bucket||bucket.keys.has(rowKey(r))));
 const form=(timeline?recordFilters(source):'')+'<div id="familyCounts"></div>'+(prefix?'':'<div id="extraMatches"></div>')+'<p class="intro">썸네일이나 요약을 누르면 발언 원문과 영상이 열립니다.</p>'+
 '<div class="tools filters"><div class="searchLine"><input id="q" type="search" placeholder="이름·학과·본문 검색" aria-label="이름, 학과, 요약과 원문 검색"><button type="button" class="filterSwitch" id="filterSwitch" aria-expanded="false" aria-controls="'+prefix+'options">상세 검색</button><button id="clear">초기화</button></div><div class="filterOptions" id="options"><select aria-label="캠퍼스" id="camp" '+(!prefix||chosen.length===1||bucket?'hidden':'')+'><option value="">선택한 학교 전체</option>'+opt(chosen.map(i=>labels[i]),within)+'</select><select aria-label="표현" id="term"><option value="">모든 표현</option>'+opt(words.filter(visibleForm).sort((a,b)=>a.localeCompare(b,'ko')),term)+'</select><select aria-label="주제" id="theme"><option value="">모든 주제·방식</option>'+rules.axes.map((a,i)=>'<optgroup label="'+axisNames[i]+'">'+opt(Object.keys(a),topic)+'</optgroup>').join('')+'</select><select id="number" class="recordNumber" aria-label="발언 번호"><option value="">발언 번호</option></select></div><div class="activeFilters" id="activeFilters"></div></div>'+
 (prefix?'':orderControls())+'<div id="reportMatches"></div><div class="between" id="results"><b id="count" aria-live="polite"></b><div class="flex"><button class="small" id="speechSave">요약 CSV</button><button class="small" id="rawSave">원문 CSV</button></div></div><div id="list"></div><div id="pages"></div>';

 target.innerHTML=form.replaceAll(' id="',' id="'+prefix);
 el('camp').value=within;
 const switcher=el('filterSwitch');
 switcher.onclick=()=>switcher.setAttribute('aria-expanded',String(switcher.getAttribute('aria-expanded')!=='true'));
 function showFilters(){
   const active=el('activeFilters');active.replaceChildren();
   for(const id of ['camp','term','theme','number']){
    const input=el(id);
    if(!input.value||input.hidden)continue;
    const remove=document.createElement('button'),label=input.selectedOptions[0].text;
    remove.textContent=label+' ×';remove.setAttribute('aria-label',label+' 조건 삭제');
    remove.onclick=()=>{input.value='';update();switcher.focus({preventScroll:true})};active.append(remove)
   }
 }
 function numbers(){
  const ids=new Set(source.filter(r=>!r.kind&&(!bucket||bucket.keys.has(rowKey(r)))&&(!within||group(r)===within)).map(r=>displayNumber(r)));
  el('number').innerHTML='<option value="">발언 번호</option>'+[...ids].sort().map(id=>'<option value="'+esc(id)+'">'+Number(id.slice(1))+'번째</option>').join('');
 }
 numbers();
 function update(){
   if(within!==el('camp').value){within=el('camp').value;numbers()}
   number=el('number').value;term=el('term').value;topic=el('theme').value;q=el('q').value;list()
 }
 for(const id of ['camp','term','theme','number'])el(id).onchange=update;
 if(timeline){
   const pick=el('stagePick');
   pick.onchange=update;
   el('stageTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{pick.value=b.dataset.stage;update()})
 }
 if(!prefix){
   const order=el('recordOrder'),refresh=target.querySelector('.heartRefresh');
   order.onchange=()=>{if(order.value==='likes')hearts.refresh();update()};
   order.addEventListener('voices-ranked',()=>list(el('list').childElementCount));
   hearts.refresh(false);
   refresh.onclick=()=>hearts.refresh();
 }
 el('q').oninput=update;
 el('clear').onclick=()=>{
   for(const id of ['term','theme','q','number'])el(id).value='';
   if(timeline)el('stagePick').value='';
   if(!prefix){el('recordOrder').value='likes';hearts.refresh(false)}
   if(!bucket)el('camp').value='';
   update()
 };
 const fileSchool=()=>new Set(filtered.map(group)).size===1?group(filtered[0]):'';
 function saveRows(button,save){
   const rows=filtered,done=()=>{if(button.isConnected&&rows===filtered)save()};
   if(!VoiceData.ensure(rows,done,()=>button.isConnected&&rows===filtered))done()
 }
 el('speechSave').onclick=e=>saveRows(e.currentTarget,()=>downloadCSV(downloadRows(),2,fileSchool()));
 el('rawSave').onclick=e=>saveRows(e.currentTarget,()=>downloadCSV([['학교','캠퍼스','발언 번호','자막 순서','영상 출처','영상 시각','원문','영상 링크','발언자','학과·소속','공유 링크','발언 종류','안건','자료 구분','자기소개 전사(철자 미확인)'],...filtered.flatMap(r=>{
    const s=byId[r.s];return (r.lines.length?r.lines:[[r.start,'']]).map(([t,x],j)=>{const [v,sec]=recording(s,r,t);return [s.name,s.campus,ordinal(r),j+1,v.source,stamp(sec),x,clipURL(s,r,t),r.person||'',r.dept||'',shareURL(rowKey(r)),...rowInfo(r)]})
 })],4,fileSchool()));
 function list(keep=null){
 if(prefix&&!bucket)document.getElementById('readerTitle').textContent=(within?within+' · ':'')+([term,topic].filter(Boolean).map(x=>'‘'+x+'’').join(' · ')||'자유발언');
 const stage=timeline?el('stagePick').value:'';
 if(timeline)el('stageTabs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(stage===b.dataset.stage)));
 const query=q.trim().toLowerCase();
 const form=el('q');
 const requested=()=>form.isConnected&&form.value.trim().toLowerCase()===query;
 if((query||term||topic)&&VoiceData.ensure(source.filter(r=>!within||group(r)===within),()=>update(),requested)){
   el('speechSave').disabled=el('rawSave').disabled=true;
   el('count').textContent='원문을 찾고 있습니다.';
   el('list').replaceChildren();el('pages').replaceChildren();return
 }
 el('speechSave').disabled=el('rawSave').disabled=false;
 const matches=source.filter(r=>stageMatches(r,stage)&&(!number||displayNumber(r)===number)&&(!bucket||bucket.keys.has(rowKey(r)))&&(!within||group(r)===within)&&(!term||hit(r,term).length)&&(!topic||tagged(r,topic))&&(!query||matchingSpeech(r,query)));
 const rows=prefix?matches:arrangeRecords(matches,el('recordOrder').value,query);
 if(!prefix)target.querySelector('.heartRefresh').hidden=el('recordOrder').value!=='likes';
 if(!prefix)el('orderExplanation').textContent=explainOrder(el('recordOrder').value,query);
 if(keep!==null&&rows.length===filtered.length&&rows.every((r,i)=>r===filtered[i]))return;
 filtered=rows;showFilters();if(!prefix){
   rallyMatches(query);
   el('reportMatches').innerHTML=term||topic||number?'':pressResults(query,stage);
 }
 el('familyCounts').innerHTML=familyLine(term,rows);
 el('count').textContent=term?'발언 '+rows.length+'건에서 ‘'+term+'’ '+rows.reduce((t,r)=>t+hit(r,term).length,0)+'회':recordCount(rows);
 downloadRows=()=>[['학교','캠퍼스','행사일','발언 ID','시작','발언자','학과·소속','비고','공유 링크','주제','발언 방식','분류 근거와 영상','집계 보정','요약','영상','선택 표현','언급 횟수','해당 시각','발언 종류','안건','자료 구분','자기소개 전사(철자 미확인)'],...rows.map(r=>{
  const s=byId[r.s];return [s.name,s.campus,s.date,r.s+'-'+r.id,clipTime(s,r,r.start),r.person||'',r.dept||'',r.speaker||'',shareURL(rowKey(r)),byAxis(r,0).join(' / '),byAxis(r,1).join(' / '),Object.entries(r.marks).map(([w,[t,x]])=>w+' '+x+' '+clipURL(s,r,t)).join('\n'),r.fixes.map(([t,x,y])=>stamp(t)+' '+x+' → '+y).join(' / '),r.note,clipURL(s,r,r.start),term,term?hit(r,term).length:'',term?hit(r,term).map(t=>clipTime(s,r,t)).join(' / '):'',...rowInfo(r)]
 })];

  const batch=!prefix&&chosen.length>1?Math.max(12,new Set(chosen.map(i=>events[i].name)).size):12;
  const list=el('list'),pages=el('pages');
  list.replaceChildren();pages.replaceChildren();
  if(!rows.length){
   if(!prefix&&el('reportMatches').childElementCount){
    el('results').hidden=true;return
   }
   el('results').hidden=false;
   list.innerHTML='<p class="empty">조건에 맞는 발언이 없습니다.</p>';return
  }
  el('results').hidden=false;
  let shown=0;
  const more=document.createElement('button');more.className='more';
  pages.append(more);
  function append(){
    const portion=rows.slice(shown,shown?shown+batch:Math.max(batch,keep));
    list.insertAdjacentHTML('beforeend',portion.map(r=>recordPreview(r,term,topic,query)).join(''));
    shown+=portion.length;
    more.hidden=shown===rows.length;
    more.textContent='발언 더 보기　('+shown+' / '+rows.length+')'
  }
  more.onclick=()=>{const last=list.lastElementChild;append();const first=last.nextElementSibling;
    first.tabIndex=-1;first.focus({preventScroll:true})};
  append()
 }
 function article(r,query){
 if(r.kind)return floorArticle(r,query,bucket);
 const s=byId[r.s],times=term?[...new Set(hit(r,term))]:[];
 const ref=times.length?'<div><small class="match">'+esc(term)+' '+hit(r,term).length+'회　</small>'+times.map(t=>transcriptLink(s,r,t)).join('')+'</div>':'';
 const blocks=[];
 const point=bucket?.at;
 if(bucket?.query)query=bucket.query;
 for(const [t,x] of r.lines){
   const prev=blocks.at(-1);
   if(!prev||r.correction||t===point||recording(s,r,t)[0]!==recording(s,r,prev.start)[0]||t-prev.start>=32||(t-prev.start>=16&&prev.end))blocks.push({start:t,parts:[]});
   const block=blocks.at(-1);
   block.parts.push(times.includes(t)||(query&&foldedText(x).includes(foldedText(query)))?'<mark>'+esc(x)+'</mark>':esc(x));
   block.end=/[.?!]$/.test(x.trim())
 }
 const text=blocks.map(b=>'<p data-block="'+b.start+'">'+transcriptLink(s,r,b.start)+'<span>'+b.parts.join(' ')+'</span>'+'</p>').join('');
 const caption=(r.s===cauKey?'UBS 중계 음성을 자동으로 옮겼습니다.'+(r.id==='F09'?' 중계가 끊긴 끝부분은 뉴스핌TV 영상으로 보완했습니다.':'')+(r.id==='F14'?' 말이 겹쳐 알아듣기 어려운 부분은 생략했습니다.':''):r.s===kuKey?'유튜브 자동 자막입니다.':s.name==='부산대'?'채널PNU 중계 음성을 자동으로 옮겼습니다.':s.name!=='연세대'?(s.clips?.[r.id]?.backup?.source||s.clips?.[r.id]?.source||s.source)+' 중계 음성을 자동으로 옮겼습니다.': 'YBS 중계 음성을 자동으로 옮겼습니다.'+(r.lines.some(([t])=>s.overrides?.[t]!=null)?' 소리가 끊긴 구간은 유재명 채널의 보완 중계로 연결됩니다.':''))+' 이름이나 단어가 잘못 적혔을 수 있습니다.';
 const earlier=r.correction?'<details class="previousText"><summary>수정 전 자동 자막</summary>'+r.correction.original.map(([t,x])=>'<p>'+esc(x)+'</p>').join('')+'</details>':'';
 const info=r.correction?r.correction.source+' 영상과 대조해 자막을 바로잡았습니다.':caption;
 return recordDetail(r,bucket,info,r.correction?'<div class="listenText">'+text+'</div>':text,ref,earlier+fixes(r)+proof(r,''))

 }
 list()
}
let viewTurn=0;
function render(){
 const ticket=++viewTurn;
 const wasAll=chosen.length===ready.length&&ready.every(i=>chosen.includes(i));
 ready=tab===2?recordReady:freeReady;
 chosen=chosen.filter(i=>ready.includes(i));
 if(wasAll||!chosen.length)chosen=ready.slice();
 el("compareMethod").hidden=ready.length<2;
 const compareTab=document.querySelector('nav [data-tab="1"]');
 compareTab.hidden=ready.length<2;
 if(compareTab.hidden&&tab===1)tab=3;
 scope.hidden=ready.length===1;

 const rows=base();
 const nSchools=new Set(chosen.map(i=>events[i].name)).size;
 el('metrics').innerHTML=(tab===2?'학생총회 발언 기록':'자유발언 분석')+' <span>'+esc(chosen.length===1?labels[chosen[0]]:nSchools+'개 대학')+(tab===2?'':' · '+rows.length+'건')+'</span>';
 const partial=events.filter(s=>s.partial&&chosen.includes(labels.indexOf(label(s)))&&eventRows(s).length);
 const notice=el('progressNote');
 notice.hidden=tab!==2&&!partial.length;
 notice.textContent=!partial.length?'':chosen.length===1?'이 학교의 발언을 추가로 확인하고 있습니다.':new Set(partial.map(s=>s.name)).size+'개 대학의 발언을 추가로 확인하고 있습니다.';
 if(tab===2)notice.textContent='영상과 자막 대조 중';
 scope.style.setProperty('--schoolRows',Math.ceil(ready.length/2));
 scope.innerHTML=(ready.length>1?'<div class="flex"><button data-school="-1" aria-pressed="'+(chosen.length===ready.length)+'">전체</button>'+ready.map(i=>'<button data-school="'+i+'" aria-pressed="'+(chosen.length<ready.length&&chosen.includes(i))+'">'+esc(labels[i])+' '+(tab===2?recordSets[i].length:sets[i].length)+'건</button>').join('')+'</div>':'')+
 '';
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.tab===tab));
 updatePicker();
 kind=tab===1?compareKind:wordKind;
 if(tab!==2&&VoiceData.ensure(rows,()=>render(),()=>viewTurn===ticket)){
  view.innerHTML='<p role="status">분석 자료를 불러오고 있습니다.</p>';return
 }
 [overview,compare,library,stories][tab](rows);
 shareSection();
 const detail=view.querySelector('#story h3,#context h3');
 if(detail)detail.insertAdjacentHTML('afterend',shareButton(el('tabShare').firstChild.dataset.share,detail.textContent));
}
function clearFilters(){limit=30;focusTheme='';focusWord=''}
function keepControl(control,previousTop){
 if(!control)return;
 const dy=control.getBoundingClientRect().top-previousTop;
 if(Math.abs(dy)>0.5)window.scrollBy({top:dy,behavior:'instant'});
 control.focus({preventScroll:true})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(('schoolonly' in d||'archive' in d)&&siteDialog.open)leaveSite();
 if('cue' in d){
   const article=b.closest('article'),details=article.querySelector('.original');
   details.open=true;
   const block=details.querySelector('[data-block="'+d.cue+'"]');
   if(block){block.scrollIntoView({block:'center'});block.querySelector('a')?.focus({preventScroll:true})}
 }else if('axis' in d){
   if(axis===+d.axis)return;
   const top=b.getBoundingClientRect().top;axis=+d.axis;focusTheme='';render();keepControl(view.querySelector('[data-axis="'+axis+'"]'),top)
 }else if('school' in d){
   const i=+d.school;
   if(tab!==1)chosen=i<0?ready.slice():[i];
   else if(i<0)chosen=ready.slice();
   else if(chosen.length===ready.length)chosen=[i];
   else if(chosen.includes(i))chosen=chosen.length===1?ready.slice():chosen.filter(j=>j!==i);
   else chosen.push(i);
   const sorting=tab===2?el('recordOrder')?.value:'';
   const stageFilter=tab===2?el('stagePick')?.value:'';
   const search=tab===2?el('q')?.value:'';
   clearFilters();render();
   if(sorting&&el('recordOrder')){el('recordOrder').value=sorting;el('recordOrder').dispatchEvent(new Event('change'))}
   if(stageFilter&&el('stagePick')&&Array.from(el('stagePick').options).some(o=>o.value===stageFilter)){el('stagePick').value=stageFilter;el('stagePick').dispatchEvent(new Event('change'))}
   if(search&&el('q')){el('q').value=search;el('q').dispatchEvent(new Event('input'))}
   if(tab!==1)closePicker();
 }else if('site' in d){
   showSite(+d.site)
 }else if('close' in d){leaveSite()}
 else if('schoolonly' in d){chosen=[+d.schoolonly];tab=3;clearFilters();render();const nav=document.querySelector('nav');
   if(nav.getBoundingClientRect().top<0||nav.getBoundingClientRect().bottom>innerHeight-90)nav.scrollIntoView({block:'start'})}
 else if('archive' in d){const dest='#records?schools='+encodeURIComponent(d.archive);if(location.hash===dest)openCampus();else location.hash=dest}
 else if('tab' in d){if(tab===+d.tab)return;tab=+d.tab;limit=30;focusWord="";if(tab!==1&&chosen.length>1)chosen=ready.slice();render()}
 else if('record' in d)openRecord(b)
 else if('theme' in d||'word' in d||'dismiss' in d){
   const isTheme='theme' in d||d.dismiss==='theme',attr=isTheme?'theme':'word';
   const prev=isTheme?focusTheme:focusWord;
   const origin='dismiss' in d?view.querySelector('[data-'+attr+'][aria-expanded=true]'):b;
   const top=Math.max(8,origin.getBoundingClientRect().top);
   const next=d[attr]===prev?'':d[attr]||'';
   if(isTheme)focusTheme=next;else focusWord=next;
   render();
   const active=[...view.querySelectorAll('[data-'+attr+']')].find(x=>x.dataset[attr]===(next||prev));
   keepControl(active,top);
 }
 else if('pick' in d)drill(d.pick,d.label)
});
const schoolNotes={
 'ku-seoul-20261217':s=>'12월 17일 저녁 고려대 중앙광장에서 개회 정족수 2,000명을 기다리며 '+link(s,9170,'사회자가 자유발언을 제안했다')+'. 내일 시험인데 공부를 못 했다는 얘기도 좋다고 했다. 학생과 동문이 마이크를 잡았다. '+link(s,23681,'총회는 이튿날 새벽 1시 4분에 시작됐다')+'. KUTV 영상의 유튜브 자동 자막을 썼다.',
 'cau-seoul-20261221':s=>'개회를 기다리며 '+link(s,1213,'사전 신청자에게 3분씩')+' 발언 기회를 줬다. 17번째 학생 뒤에 이어진 '+link(s,5206,'단위별 연설')+'은 뺐다. UBS 중계 세 편 사이에는 공백이 있다. 9번째 발언 끝부분은 뉴스핌TV 중계로 보완했다. 14번째 발언에서 목소리가 겹쳐 들리지 않는 부분은 생략했다.',
 'pnu-busan-20261221':s=>'발언 신청은 '+link(s,9175,'현장에서 받았다')+'. <a href="https://channelpnu.pusan.ac.kr/news/articleView.html?idxno=39946" target="_blank" rel="noopener">채널PNU가 보도한 발언자 39명</a>의 발언에 재발언 두 차례를 더해 41건으로 셌다.',
 'yonsei-seoul-20261222':s=>link(s,509,'공동기획단 두 명')+'이 먼저 발언한 뒤 신청 순서대로 마이크를 넘겼다. 사회자가 자유발언으로 소개한 두 명도 집계에 포함했다. YBS에서 소리가 끊긴 5번째와 36번째 발언 일부와 37번째 발언은 유재명 채널의 현장 중계에서 옮겼다.',
 'sogang-20261222':()=> '좌폭이의 우회전 시즌2 현장 중계는 Whisper large-v3-turbo로 옮겼다. 24~25번째 기록에는 교내 방송국의 유튜브 자동 자막을 썼다.',
 'khu-20261222':()=> '50~67번째 발언은 교내 방송국의 유튜브 자동 자막을 바탕으로 옮겼다.'
};
function schoolContext(s){
 const parts=[esc(s.coverage||''),schoolNotes[s.key]?.(s),esc(s.transcriptionNote||'')];
 if(['cau-seoul-20261221','pnu-busan-20261221','yonsei-seoul-20261222'].includes(s.key))
  parts.push('중계 음성을 Whisper large-v3-turbo로 옮기고 일부 구간은 직접 들어 보완했다. 12월 22일 오전 공식 중계의 한국어 자동 자막과 대조했다. 공식 중계에서 빠진 부분은 다른 중계로 보완했다.');
 if(['ewha-20261222','dankook-20261222','hufs-20261223','uos-20261223','seoultech-20261223','hanyang-20261223'].includes(s.key))
  parts.push('중계 음성은 Whisper large-v3-turbo로 옮겼다.');
 return parts.filter(Boolean).map(p=>'<p>'+p+'</p>').join('');
}
const sourceSchool=el('sourceSchool');
const sourceOrder=events.slice().sort((a,b)=>label(a).localeCompare(label(b),'ko'));
sourceSchool.innerHTML='<option value="">학교 선택</option>'+sourceOrder.map(s=>{
 const n=eventRows(s).length;
 return '<option value="'+esc(s.key)+'">'+esc(label(s))+(n?'　'+n+'건'+(s.partial?' (집계 중)':''):'')+'</option>'
}).join('');
function showSource(){
 const s=byId[sourceSchool.value];
 const n=s?eventRows(s).length:0;
 el('sourceNotes').innerHTML=s?'<div class="sources"><div class="sourceHead">'+tag(s)+'<time>'+esc(s.date)+'</time><b>'+(n?(s.partial?'집계 중 · ':'')+n+'건':streamLabel(s,true))+'</b></div><div class="sourceFilms">'+mediaLinks(s)+'</div>'+schoolContext(s)+'</div>':'';
}
sourceSchool.addEventListener('change',showSource);
const narrow=matchMedia('(max-width:740px)');
const expanded=new Set();
function setupFold(id,title,header=title){
 if(!title)return;
 let body=el(id+'Panel');
 if(!body){
  body=document.createElement('div');body.id=id+'Panel';body.className='foldBody';
  while(header.nextElementSibling&&!header.nextElementSibling.matches('.credit'))body.append(header.nextElementSibling);
  header.after(body);header.classList.add('foldHead');
 }
 let toggle=title.querySelector('.foldToggle');
 if(id!=='methods'&&!narrow.matches){
  if(toggle)title.textContent=toggle.textContent;
  body.hidden=false;return
 }
 if(!toggle){
  toggle=document.createElement('button');toggle.type='button';toggle.className='foldToggle';
  toggle.textContent=title.textContent;toggle.setAttribute('aria-controls',body.id);
  title.replaceChildren(toggle);
  toggle.addEventListener('click',()=>{
   if(body.hidden)expanded.add(id);else expanded.delete(id);
   setupFold(id,title,header)
  })
 }
 body.hidden=!expanded.has(id);
 toggle.setAttribute('aria-expanded',String(!body.hidden));
}
function organizeNotes(){
 const head=view.querySelector('.lead h2'),tally=view.querySelector('.tally');
 if(head&&tally){
  const box=head.parentElement;
  if(!head.dataset.title)head.dataset.title=head.textContent;
  if(!head.querySelector('button'))head.textContent=narrow.matches?'자유발언 배경과 분류 기준':head.dataset.title;
  setupFold('intro',head);
  const detail=view.querySelector('details.criteria');
  if(!narrow.matches)head.textContent=head.dataset.title;
  if(detail){
   if(narrow.matches)el('introPanel').append(detail.previousElementSibling,detail);
   else tally.querySelector('.axis').after(detail.previousElementSibling,detail)
  }
 }
}
function setupFolds(){
 const h=el('calendarTitle');setupFold('schedule',h,h.parentElement);
 organizeNotes();
 setupFold('methods',document.querySelector('#sources > h3'))
}
function reveal(id){
 if(id==='methods'||narrow.matches){expanded.add(id);setupFolds()}
}
narrow.addEventListener('change',setupFolds);
document.addEventListener('click',event=>{
 const anchor=event.target.closest('a[href^="#"]');
 if(!anchor)return;
 if(anchor.hash==='#sources'&&chosen.length===1){
  sourceSchool.value=events.find(s=>label(s)===labels[chosen[0]]&&eventRows(s).length)?.key||'';
  showSource();
 }
 if(['#ledger','#sources'].includes(anchor.hash))reveal('methods');
 if(anchor.hash==='#ledger')el('ledger').open=true
});
const routeAliases={"campus-ace0b824b300002dc11cc6b8":"ku-seoul-20261217","campus-c911c559b300002dc11cc6b8":"cau-seoul-20261221","campus-bd80c0b0b300002dbd80c0b0":"pnu-busan-20261221","campus-c5f0c138b300002dc11cc6b8":"yonsei-seoul-20261222","campus-b2e8ad6db300002dc8fdc804":"dankook-20261222","campus-c11cac15b300002dc11cc6b8":"sogang-20261222","campus-c11cc6b8b300002dad00c545":"snu-20261222","campus-c774d654c5ecb300002dc11cc6b8":"ewha-20261222","campus-acbdd76cb300002dc11cc6b8":"khu-20261222","campus-c11cc6b8c2dcb9bdb300002dc11cc6b8":"uos-20261223","campus-d55cad6dc678b300002dc11cc6b8":"hufs-20261223","campus-d55cc591b300002dc11cc6b8":"hanyang-20261223","campus-c131ade0ad00b300002dc11cc6b8":"skku-20261223","campus-c11cc6b8acfcd559ae30c220b300002dc11cc6b8":"seoultech-20261223","campus-c804b0a8b300002dad11c8fc":"jnu-20261223","campus-c804b0a8b300002dc5ecc218":"jnu-yeosu-20261223","campus-ac74ad6db300002dc11cc6b8":"konkuk-20261223","campus-c544c8fcb300002dc218c6d0":"ajou-20261223","campus-acbdae30b300002dc218c6d000b7c11cc6b8":"kyonggi-20261223","campus-c81cc8fcb300002dc544b77c":"jeju-20261223","campus-c22dc2e4b300002dc11cc6b8":"soongsil-20261223","campus-d3ecc2a4d14d002dd3ecd56d":"postech-20261223","campus-00440047004900530054002db300ad6c":"dgist-20261226","campus-b3d9ad6db300002dc11cc6b8":"dongguk-seoul-20261226","campus-ace0b824b300002dc138c885":"ku-sejong-20261227","campus-b3d9c544b300002dc2b9d559":"donga-20261227","campus-cc28c758acfcd559b300002dd3eccc9c":"cha-20261227","campus-d55cad6dad50d1b5b300002dc758c655":"knut-uiwang-20261227","campus-d55cb3d9b300002dd3ecd56d":"handong-20261227","campus-c138c885b300002dc11cc6b8":"sejong-seoul-20261228","campus-c601b0a8b300002dacbdc0b0":"yu-gyeongsan-20261228","campus-d55cad6dc678b300002dae00b85cbc8c":"hufs-global-20261228","campus-ad6db9bdbaa9d3ecb300002dbb34c548":"mokpo-muan-20261228","campus-ba85c9c0b300002dc790c5f0":"mju-natural-20261228","campus-c6a9c778b300002d":"yongin-20261228","campus-ac15c6d0b300002dac15b989":"kangwon-gangneung-20261228","campus-ac74ad6db300002dae00b85cceec":"konkuk-glocal-20261228","campus-d55cb9bcb300002d":"hallym-20261228","campus-c0bcc721b300002d":"syu-20261228","campus-c870c120b300002dad11c8fc":"chosun-gwangju-20261228","campus-c5f0c138b300002dbbf8b798":"yonsei-mirae-20261228","campus-d55cc131b300002dc11cc6b8":"hansung-seoul-20261228","campus-b3d9c758b300002d":"deu-20261228","campus-ad11c6b4b300002d":"kwangwoon-20261228","campus-d55cad6dae30c220ad50c721b300002d":"koreatech-20261228","campus-004b0041004900530054002db300c804":"kaist-daejeon-20261228","campus-c804bd81b300002dc804c8fc":"jbnu-jeonju-20261228","campus-ad6db9bdbd80acbdb300002db300c5f0":"pknu-daeyeon-20261228","campus-ac15c6d0b300002dcd98cc9c":"kangwon-chuncheon-20261228","campus-cd1dc2e0b300002dc0acb2f9":"chongshin-sadang-20261228","campus-b3d9ba85b300002d":"tu-busan-20261228","campus-ad6db9bdae08c624acf5b300002dad6cbbf8":"kumoh-gumi-20261228","campus-c11cacbdb300002d":"sku-seoul-20261228","campus-acbdc131b300002d":"ks-20261228","campus-ac15c6d0b300002dc6d0c8fc":"kangwon-wonju-20261228","campus-c778c81cb300002dae40d574":"inje-gimhae-20261228","campus-ac15c6d0b300002dc0bccc9900b7b3c4acc4":"kangwon-samcheok-20261228","campus-b300ad6cb300002dacbdc0b0":"daegu-gyeongsan-20261228","campus-d55cad6dacf5d559b300002d":"tukorea-20261228","campus-acbdbd81b300002db300ad6c":"knu-daegu-20261228","campus-c0c1ba85b300002dc11cc6b8":"smu-seoul-20261228","campus-c778cc9cb300002d":"inu-20261228","campus-c0c1ba85b300002dcc9cc548":"smu-cheonan-20261228","campus-bd80c0b0ac00d1a8b9adb300002dc9c0c0b0":"cup-jisan-20261228","campus-d55cad6dad50c6d0b300002dccadc8fc":"knue-cheongju-20261228","campus-acc4ba85b300002db300ad6c":"keimyung-daegu-20261229","campus-cda9bd81b300002d":"cbnu-20261229","campus-d64dc775b300002dc138c885":"hongik-sejong-20261229","campus-ac00cc9cb300002dae00b85cbc8c00b7ba54b514ceec":"gachon-20261229","campus-c2e0d55cb300002dc758c815bd80":"shinhan-uijeongbu-20261229","campus-ba85c9c0b300002dc778bb38":"mju-humanities-20261229","campus-d55cc591b300002d00450052004900430041":"hanyang-erica-20261229","campus-ad6dbbfcb300002dc11cc6b8":"kookmin-seoul-20261229","campus-cda9b0a8b300002d":"cnu-20261229","campus-ad6db9bdd55cbc2db300002db300c804":"hanbat-daejeon-20261229","campus-c9c4c8fcad50b300002d":"cue-20261229","campus-ad6db9bdacbdad6db300002d":"gknu-20261229","campus-d55cad6dd56dacf5b300002d":"kau-20261229","campus-ac00d1a8b9adb300002d":"cuk-20261229","campus-d64dc775b300002dc11cc6b8":"hongik-seoul-20261229","campus-0055004e004900530054002d":"unist-20261229","campus-c778d558b300002dc778cc9c":"inha-20261229","campus-c218c6d0b300002d":"suwon-20261230","campus-b300c804b300002d":"dju-20261230","campus-ad6db9bdcc3dc6d0b300002d":"changwon-20261230","campus-ad6db9bdacf5c8fcb300002dacf5c8fc":"kongju-20261230","campus-b300ad6cac00d1a8b9adb300002d":"dcu-20261230","campus-d55cb0a8b300002d":"hannam-20261229","campus-c21ccc9cd5a5b300002d":"sch-20261230","campus-acbdc0c1ad6db9bdb300002d":"gnu-20261230","campus-acbdd76cb300002dad6dc81c":"khu-global-20261228","campus-c744c9c0b300002d":"eulji-20270102","campus-c6d0ad11b300002d":"wku-20261230","campus-c11cc6b8ad50b300002d":"snue-20261229","campus-ad6db9bdd55cad6dd574c591b300002dbd80c0b0":"kmou-busan-20261230","campus-c6b8c0b0b300002dc6b8c0b0":"ulsan-20261229","campus-d55cc138b300002dad70d3ec":"hansei-20261229","campus-ad6db9bdc21ccc9cb300002dc21ccc9c":"scnu-suncheon-20261230","campus-bd80c0b0c678b300002dbd80c0b0":"bufs-20261229","campus-baa9c6d0b300002d":"mokwon-20261230","campus-b3d9ad6db300002d0057004900530045":"dongguk-wise-20261230","campus-b3d9c544bc29c1a1c608c220b300002d":"dima-20261230","campus-b300ad6cd55cc758b300002d":"dhu-20261228","campus-b300ad6cbcf4ac74b300002d":"dhc-20270102","campus-bd80c0b0ad50b300002d":"bnue-20261230","campus-bd80c0b0ad50b300002d0032cc28":"bnue-second-20261230","campus-ad11c8fcad50b300002d":"gnue-20261228","campus-c81cc8fcb300002dc544b77c002000b700200033cc28":"jeju-20261229","campus-ad6db9bdd55cbc2db300002d":"hanbat-daejeon-20261229","campus-d55cad6dad50d1b5b300002dcda9c8fc":"knut-uiwang-20261227"};
document.querySelector('.routeDirectory')?.addEventListener('click',e=>{
 const a=e.target.closest('[data-campus-route]');
 if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return;
 e.preventDefault();
 if(location.hash==='#'+a.dataset.campusRoute)openCampus();
 else location.hash=a.dataset.campusRoute
});
function openCampus(){
 if(siteDialog.open)leaveSite();
 if(reader.open)reader.close();
 const [requested,query='']=location.hash.slice(1).split('?');
 const pageKey=Object.hasOwn(routeAliases,requested)?routeAliases[requested]:requested;
 if(pageKey==='votes'){reveal('schedule');const q=new URLSearchParams(query);el('votes').setMode(q.get('view')||'attendance',q.get('area'),q.get('order'));el('calendar').scrollIntoView();return}
 if(rallyRecords.some(r=>r.key===pageKey)){showRally(pageKey);return}
 if(restoreSection(pageKey,new URLSearchParams(query)))return;
 if(pageKey==='youth'){reveal('schedule');pickDay(youthEvent.date);showYouth();return}
 if(pageKey==='rally'){reveal('schedule');pickDay(rally.date);el('calendar').scrollIntoView({block:'start'});showRally();return}
 if(location.hash==='#videos'){reveal('schedule');pickDay('films');el('calendar').scrollIntoView({block:'start'});return}
 const record=archiveRows.find(r=>rowKey(r)===pageKey);
 if(record){
  chosen=[labels.indexOf(group(record))];tab=2;clearFilters();render();
  el('archive').scrollIntoView({block:'start'});
  drill('',group(record),{keys:new Set([rowKey(record)]),title:group(record)+' · '+ordinal(record)});return
 }
 const i=sites.findIndex(c=>campusKey(c)===pageKey||calendarKey(c)===pageKey);
 if(location.hash.startsWith('#words/')){
  let term='';try{term=decodeURIComponent(location.hash.slice(7))}catch{}
  if(mergeVerbs&&verbRep.has(term))term=verbRep.get(term);
  const mode=pools.findIndex(pool=>pool.includes(term));
  if(mode>=0){if(groupOnly.has(term))mergeVerbs=true;chosen=ready.slice();tab=0;wordKind=mode;clearFilters();render();el('archive').scrollIntoView({block:'start'});drill(term);return}
 }
 if(i<0)return;
 reveal('schedule');pickDay(dated(sites[i])||'pending');showSite(i);
 const k=sites[i].e?labels.indexOf(label(sites[i].e)):-1;
 if(recordReady.includes(k)){chosen=[k];tab=2;clearFilters();render()}
 if(document.querySelector('[data-site="'+i+'"]').classList.contains('afterFold'))limitCalendar(true);
 document.querySelector('[data-site="'+i+'"]').scrollIntoView({block:'start'})
}
calendar();attendance();statsView();initExplore();quickFind();render();setupFolds();initSharing();openCampus();
window.addEventListener('hashchange',openCampus);
