/* 每日遊戲時間：畫面上方的進度，和時間用完時的畫面。真正的時間記在伺服器 */
let TMA={q:0,i:0},tmL=0,tmSent=0,tmBusy=false,LK='',lkAt=0,tmWarn={},tmDay='';
const tmReset=()=>{TMA={q:0,i:0};LK='';tmWarn={};tmSent=Date.now();$('#tmr').hidden=true};
const tmIn=()=>S.tm.cl>0&&Date.now()<S.tm.ce;
/* 收到伺服器的時間 */
const tmSet=t=>{if(!t)return;S.tm={...t,ce:Date.now()+t.cl*1000};tmBar()};
const TMI={q:'<path d="M16 3l5 5L9 20l-6 1 1-6Z" fill="currentColor"/>',i:'<path d="M12 10C10 5 6 5 3 8q5-1 8 3Zm0 0c0-6 5-7 9-4q-5-.5-7 4Zm0 0c4-2 8 0 8 5q-3-4-8-4Z" fill="currentColor"/><path d="M12 10q2 5 0 9" stroke="currentColor" stroke-width="2" fill="none"/><path d="M3 21q9-6 18 0Z" fill="currentColor"/>'};
/* 現在算哪一種：q 答題、i 島上、空白是不計時 */
const tmKind=()=>AR||LK?'':G||TW||$('#main .win')||['brush','task','tower'].includes(tab)?'q':'i';
const tmLeft=k=>{const l=S.tm['l'+k];return !l?Infinity:l-S.tm[k]-TMA[k]},tmOver=k=>!tmIn()&&tmLeft(k)<=0;
const tmMin=s=>s==Infinity?'不限時間':s>=60?`${Math.ceil(s/60)} 分鐘`:`${Math.max(0,Math.ceil(s))} 秒`;
function tmBar(){const b=$('#tmr');if(!S?.tm||!S.nick||document.body.classList.contains('out'))return b.hidden=true;let h;
 const one=(k,n)=>{const l=S.tm['l'+k],r=Math.max(0,tmLeft(k));return l?`<span class="tm t-${k} ${r<=300?'low':''}" style="--p:${Math.min(100,r/l*100).toFixed(1)}%" title="${n}"><span class="ti"><svg viewBox="0 0 24 24" aria-hidden="true">${TMI[k]}</svg></span><b>${n}</b><span class="tb"><i></i></span><small>${r?tmMin(r).replace(' 分鐘','<u> 分鐘</u>'):'用完了'}</small></span>`:''};
 if(tmIn())h=`<span class="tm cls"><b>上課時間</b><small>還有 ${tmMin((S.tm.ce-Date.now())/1000)}</small><u>不算在今天的時間裡</u></span>`;else h=one('q','答題')+one('i','島上');
 b.hidden=!h;if(b.dataset.h!=h){b.dataset.h=h;b.innerHTML=h}}
const tmDlg=()=>{const f=k=>S.tm['l'+k]?`${Math.min(S.tm['l'+k]/60,Math.floor((S.tm[k]+TMA[k])/60))} / ${S.tm['l'+k]/60} 分鐘`:'不限時間';dlg(`<h1>今天的遊戲時間</h1>${[['q','答題用了','刷題、任務、知識塔和各地區的練習都算。','#2f8fd0'],['i','在島上用了','大地圖、我的小島和圖鑑都算。','#3f9a55']].map(([k,n,t,c])=>`<div class="tq tmr1" style="--c:${c}"><div class="row"><i class="sbj"><svg class="ico" viewBox="0 0 24 24" style="color:#fff" aria-hidden="true">${TMI[k]}</svg></i><div class="sp"><h3>${n} ${f(k)}</h3><small>${t}</small></div></div>${S.tm['l'+k]?`<div class="tkb1"><div class="bar"><i style="width:${Math.min(100,(S.tm[k]+TMA[k])/S.tm['l'+k]*100)}%"></i></div></div>`:''}</div>`).join('')}<p>每天半夜 12 點重新計算。老師上課開放時和怪獸鬥場裡不計時。</p>`)};
async function tmSend(){if(tmBusy||!S?.nick)return;tmBusy=true;const me=S.id,x={q:Math.floor(TMA.q),i:Math.floor(TMA.i)};tmSent=Date.now();try{const r=await api('tick',x);if(S?.id!=me)return;TMA.q-=x.q;TMA.i-=x.i;const was=tmIn();tmSet(r.tm);if(LK){if(tmIn()||(LK=='all'?!tmOver('q')||!tmOver('i'):!tmOver(LK)))await tmOpen()}else if(!was&&tmIn())toast('老師開放上課時間了，現在不計時')}catch(e){}finally{tmBusy=false}}
async function tmOpen(){const r=await call('me');if(!r)return;LK='';boot(r);toast(tmIn()?'老師開放了，可以玩了！':'可以玩了！')}
/* 時間用完的畫面。k：q 答題用完、i 島上用完 */
function tmLock(k){phEnd();const all=tmOver('q')&&tmOver('i');LK=all?'all':k;lkAt=Date.now();if(tab=='home')flush();G=null;TW=null;hush();document.body.className='';$('#dlg').close();
 const next=all?'':k=='i'?'<button class="go" data-tab="brush">去刷題</button><button data-tab="task">看任務</button>':'<button class="go" data-tab="home">布置我的小島</button><button data-tab="map">看大地圖</button>';
 $('#main').innerHTML=`<div class="win tlk res r-no">${resBg()}<h1 class="rib">${all?'今天玩滿了，明天見！':k=='q'?'今天的答題時間用完了':'今天的島上時間用完了'}</h1><div class="ped">${drawMon(monOf(S.partner),form(S.mons[S.partner]),'m')}<span class="zz" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></span></div><div class="rr"><p>${all?`${esc(monOf(S.partner).n)}要去睡覺了。答到一半的題目和寶箱都幫你留著。`:k=='q'?`答到一半的題目會留著，明天可以繼續。島上還可以玩 ${tmMin(tmLeft('i'))}。`:`小島已經存好了。還可以答題 ${tmMin(tmLeft('q'))}。`}</p><div class="row" style="justify-content:center">${next}${(S.ar||[]).length?'<button class="go" data-arena>怪獸鬥場開放中</button>':''}<button data-tmre>老師開放了，重新整理</button><button data-tmout>登出</button></div></div></div>`;$('#main').scrollTop=0;navBar('');head();tmBar();tmSend()}
/* 換頁或下一題之前先看時間。回傳 true 表示已經換成時間用完的畫面 */
const tmGate=k=>{if(!S?.tm||!tmOver(k))return false;tmLock(k);return true};
setInterval(()=>{const now=Date.now(),dt=Math.min(5,(now-tmL)/1000);tmL=now;if(!S?.tm||!S.nick||document.hidden||document.body.classList.contains('out'))return;
 const d=ymd();if(tmDay&&d!=tmDay){TMA={q:0,i:0};tmWarn={};tmSend()}tmDay=d;
 const k=tmKind();if(k&&!tmIn()){TMA[k]+=dt;const r=tmLeft(k),m=r<=60?60:300;if(r>0&&r<=m&&S.tm['l'+k]>m&&!tmWarn[k+m]){tmWarn[k+m]=1;toast(`${k=='q'?'答題':'島上'}時間還有 ${m/60} 分鐘`)}
  /* 答題寫到一半不打斷，下一題才停；選禮物不打斷；合照最多多給 5 分鐘 */
  const gift=S.pend&&$('.gift .mon'),wait=k=='i'?PH?300:0:G||TW||$('#main .win')?90:0;if(r<=-wait&&!gift)tmLock(k)}
 tmBar();const gap=!LK?6e4:now-lkAt<9e5?2e4:Infinity;if(now-tmSent>=gap)tmSend()},1000);
/* 離開網頁前，把還沒回報的時間送出去 */
const tmBeacon=()=>{if(!S?.nick||!S.tm)return;const x={q:Math.floor(TMA.q),i:Math.floor(TMA.i)};if(x.q+x.i<1)return;TMA.q-=x.q;TMA.i-=x.i;S.tm.q+=x.q;S.tm.i+=x.i;navigator.sendBeacon('/api/tick',new Blob([JSON.stringify(x)],{type:'application/json'}))};
document.addEventListener('visibilitychange',()=>{if(document.hidden)tmBeacon();else{tmL=Date.now();if(S?.nick&&Date.now()-tmSent>15e3)tmSend()}});addEventListener('pagehide',tmBeacon);
document.addEventListener('click',async e=>{const t=e.target.closest('[data-tmre],[data-tmout],#tmr');if(!t||!S)return;if(t.id=='tmr')return tmDlg();if(t.dataset.tmre!=null){lkAt=Date.now();await tmSend();if(LK)toast('老師還沒有開放')}else{tmBeacon();try{await api('logout')}catch(x){}phEnd();login()}});
