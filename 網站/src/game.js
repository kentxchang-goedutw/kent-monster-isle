/* 遊戲規則：全部在伺服器計算，學生的瀏覽器拿不到答案 */
import '../public/monsters.js';import '../public/items.js';import '../public/rules.js';import{daily,dueKeys,track,flush,viewDaily,EGG,addEgg}from'./daily.js';
const{shuf,norm,ansText,ymd,lvOf,mlv,form,needOf,STARTER}=globalThis.RULES,MON=globalThis.MON_DATA,ITEMS=globalThis.ITEM_DATA,{SHAPES,BG,SETS,REWARDS,GUARD,BRUSH,TOWER,LVT,sizeOf,isleN}=globalThis.LAND_DATA;
export const R=globalThis.RULES;
export const fail=(m,c=400)=>{throw Object.assign(new Error(m),{user:1,code:c})};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
export const newState=()=>({xp:0,mons:{},partner:null,lost:[],near:{},saved:0,paid:{},pend:null,run:null,
 inv:{i綠葉樹:2,i紅頂小屋:1,i白柵欄:2,i小雛菊:3,i木長椅:1,i草地:1,i晴天:1},land:{g:'i草地',s:'i晴天',put:[{i:'i紅頂小屋',x:330,y:340,s:1.5},{i:'i綠葉樹',x:790,y:330,s:1.2}]}});
export const newRec=()=>({q:{},d:{},t:{}});
/* c = {banks:Map, tasks:[], cMon:[], cItem:[], meta:{total,boss}} ； u = {info, st, rec} */
export const monsAll=()=>MON,itemOf0=id=>ITEMS.find(i=>i.id==id);
const mons=c=>[...MON,...c.cMon],monOf=(c,id)=>mons(c).find(m=>m.id==id),items=c=>[...ITEMS,...c.cItem];export const itemOf=(c,id)=>items(c).find(i=>i.id==id);
export const findQ=(c,k)=>{const[b,i]=k.split(':'),B=c.banks.get(b),q=B&&B.qs.find(q=>q.id==i);return q&&{...q,k,s:B.s}};
export const inTask=(t,u,c)=>t.cid?!!c.classes.get(t.cid)?.ids.includes(u.id):t.who=='全校'||t.who==u.info.g;
/* 看得到這份題庫：上架中而且有開放給這位學生。被派到任務的學生，也能複習任務裡答錯的題目 */
export const canBank=(c,u,b)=>R.bankUp(b)&&R.bankTo(b,{id:u.id,g:u.info.g},i=>c.classes.get(i));
const canKey=(c,u,k)=>{const b=c.banks.get(k.split(':')[0]);return !!b&&!!findQ(c,k)&&(canBank(c,u,b)||R.bankUp(b)&&c.tasks.some(t=>t.b==b.id&&inTask(t,u,c)))};
const join=(st,id)=>own(st.mons,id)?false:(st.mons[id]=1,true);
export const openBanks=(c,u)=>[...c.banks.values()].filter(b=>canBank(c,u,b)&&b.qs.length);
export const okN=(u,k)=>u.rec.q[k]?.ok||0;
export function choose(u,id){if(u.st.partner)fail('已經選過夥伴了');if(!STARTER.includes(id))fail('沒有這隻怪獸');u.st.mons[id]=1;u.st.partner=id;u.st.land.put.push({m:id,x:500,y:500,s:1.7})}
/* 任務的題目。t.rnd 是「每位學生隨機抽幾題」，抽到的題目記在 rec.td，之後不會變。老師刪掉的題目不算 */
const live=(c,t,L)=>{const b=c.banks.get(t.b),s=new Set(b?b.qs.map(q=>q.id):[]);return L.filter(i=>s.has(i))};
const drawn=(c,u,t)=>t.rnd?live(c,t,u.rec.td?.[t.id]||[]):live(c,t,t.keys);
export const taskN=(c,u,t)=>drawn(c,u,t).length||(t.rnd?Math.min(t.rnd,live(c,t,t.keys).length):0);
export const taskDone=(c,u,t)=>drawn(c,u,t).filter(i=>u.rec.t[t.id]?.[i]).length;
function taskKeys(c,u,t){let L=drawn(c,u,t);if(t.rnd&&!L.length){L=shuf(live(c,t,t.keys)).slice(0,t.rnd);if(L.length)(u.rec.td||(u.rec.td={}))[t.id]=L}return L}
const pick=(u,b,n)=>shuf(b.qs.map(q=>b.id+':'+q.id)).sort((x,y)=>okN(u,x)-okN(u,y)).slice(0,n);
/* 怪獸考你：先考答錯過的，沒有的話考三天以上沒練的。擺在島上的怪獸每天各考一題，全部最多 5 題，同時最多 3 隻冒問號 */
/* 所有已開放的小島：第 1 座是 land，其他在 more */
export const lands=st=>[st.land,...Array.from({length:isleN(lvOf(st.xp).l)-1},(_,i)=>st.more?.[i]||{g:'i草地',s:'i晴天',put:[]})];
const DAY=R.DAY,asked=u=>u.st.ask?.d==ymd()?u.st.ask.m:[],when=(u,k)=>u.rec.q[k]?.t||0;
const askPool=(c,u)=>{const by=L=>L.filter(k=>canKey(c,u,k)).sort((a,b)=>when(u,a)-when(u,b)),L=by(u.st.lost.slice());return L.length?L:by(Object.keys(u.rec.q).filter(k=>u.rec.q[k].ok&&when(u,k)<Date.now()-3*DAY))};
export function askers(c,u){const no=asked(u),on=[...new Set(lands(u.st).flatMap(l=>l.put).filter(p=>p.m).map(p=>p.m))].filter(m=>!no.includes(m)&&monOf(c,m));return on.length&&no.length<5?on.slice(0,Math.min(3,5-no.length,askPool(c,u).length)):[]}
/* 整份題庫答到一半離開：先收起來，下次選同一份就接著答。最多留 5 份 */
export function hold(u){const st=u.st,g=st.run;if(!g?.bank||g.task||g.brush||g.ask||!g.i||g.i>=g.keys.length)return;const H=st.hold||(st.hold={});delete H[g.bank];H[g.bank]=g;for(const k of Object.keys(H).slice(0,-5))delete H[k]}
/* 老師移除的題目直接跳過 */
const skip=(c,g)=>{while(g.i<g.keys.length&&!findQ(c,g.keys[g.i]))g.keys.splice(g.i,1);return g.i<g.keys.length};
function resume(c,u,id){const st=u.st,g=st.hold&&own(st.hold,id)?st.hold[id]:null;if(!g)return null;delete st.hold[id];if(!skip(c,g))return null;if(g.isNew&&own(st.mons,g.m)||!monOf(c,g.m)){g.isNew=false;g.m=st.partner}g.lv=lvOf(st.xp).l;g.plv=mlv(st.mons[st.partner]);st.run=g;st.last=null;return view(c,u)}
export function start(c,u,r){const st=u.st;if(st.run?.brush)finishB(c,u,st.run);else{hold(u);st.run=null}let keys=[],res=[],boss=false,task=null,ask=null,brush=false,rv=false;const open=[...c.banks.values()].filter(b=>canBank(c,u,b)&&b.qs.length);let bank=null;
 if(r.bank){const b=c.banks.get(String(r.bank));if(!b||!canBank(c,u,b))fail('這份題庫已經下架，或沒有開放給你');const old=resume(c,u,b.id);if(old)return old;bank=b.id;keys=pick(u,b,b.pick||500)}
 else if(r.task){const t=c.tasks.find(t=>t.id==r.task);if(!t||!inTask(t,u,c))fail('找不到這個任務');task=t.id;bank=t.b;/* 一次答完。中途休息的話，答過的排前面，從下一題接著答，答對幾題也接著算 */const T=u.rec.t[t.id]||{},L=taskKeys(c,u,t),A=L.filter(i=>T[i]);if(L.length&&A.length==L.length)fail('這個任務已經完成了');res=A.map(i=>!!T[i][0]);keys=[...A,...L.filter(i=>!T[i])].map(i=>t.b+':'+i)}
 else if(r.brush){const b=c.banks.get(String(r.brush));if(!b||!canBank(c,u,b))fail('這份題庫已經下架，或沒有開放給你');bank=b.id;brush=true;const B=u.rec.b&&own(u.rec.b,b.id)?u.rec.b[b.id]:{};let L=b.qs.filter(q=>!own(B.lap||{},q.id));if(!L.length){delete B.lap;L=b.qs}keys=shuf(L.map(q=>b.id+':'+q.id))}
 else if(r.mix!=null){brush=true;keys=shuf(open.filter(b=>!r.mix||b.s==r.mix).flatMap(b=>pick(u,b,8))).slice(0,20)}
 else if(r.ask){ask=String(r.ask);if(!askers(c,u).includes(ask))fail('牠今天已經考過了，明天再來');keys=askPool(c,u).slice(0,1)}
 else if(r.review){rv=true;keys=due(c,u).slice(0,5)}
 else if(r.lost)keys=st.lost.filter(k=>canKey(c,u,k));
 else if(r.boss){boss=true;const G=R.GR,me=R.gradeOf(u.info.g),near=me<0?open:open.filter(b=>Math.abs(G.indexOf(b.g)-me)<=1);keys=shuf((near.length?near:open).flatMap(b=>pick(u,b,2)))}
 keys=keys.filter(k=>findQ(c,k)).slice(0,brush||r.bank||task?500:5);if(!keys.length)fail('目前沒有題目可以練習');
 const s=findQ(c,keys[0]).s;let m=st.partner,isNew=false;
 if(boss)m=mons(c).some(x=>x.id==r.m)?r.m:shuf(mons(c))[0].id;else if(ask)m=ask;else if(brush)m=st.partner;else{const L=mons(c).filter(x=>x.s==s&&!own(st.mons,x.id));let n=L.find(x=>x.id==st.near[s]);if(!n&&L.length){const x=Math.random(),q=x<.08?3:x<.34?2:1,z=L.filter(y=>y.q==q);n=shuf(z.length?z:L)[0];st.near[s]=n.id}if(n){m=n.id;isNew=true}}
 st.run={id:Date.now().toString(36),keys,i:res.length,res,m,isNew,boss,task,bank,...(rv?{rv:1}:{}),...(brush?{brush:1,base:keys.length,combo:0,best:0,fn:0,fk:0,got:0,lk:false,ms:[]}:{}),...(ask?{ask,old:!st.lost.includes(keys[0])}:{}),xp:0,lv:lvOf(st.xp).l,plv:mlv(st.mons[st.partner])};st.last=null;return view(c,u)}
const st0=u=>u.st;
/* 給學生看的題目，不含答案 */
export const qView=q=>{const o={k:q.k,t:q.t,q:q.q,...(q.img?{img:q.img}:{})};if(q.t=='選擇')o.o=shuf(q.o);if(q.t=='配對'){o.l=q.p.map(p=>p[0]);o.r=shuf(q.p.map(p=>p[1]))}return o};
/* 批改一題，並記到這位學生的統計。re 是同一回合重考，ask 是怪獸考你 */
/* 今天可以複習的題目 */
export const due=(c,u)=>dueKeys(u,k=>canKey(c,u,k));
export const today=(c,u)=>u.st.dq?.d==ymd()?u.st.dq:daily(u,{lost:u.st.lost.filter(k=>canKey(c,u,k)).length,ask:askers(c,u).length,due:due(c,u).length});
export function score(c,u,q,v,{re,ask,rv}={}){today(c,u);const st=u.st,rec=u.rec;let ok=false,a='';
 if(q.t=='配對'){const p=Array.isArray(v)?v.slice(0,q.p.length).map(x=>[String(x?.[0]??''),String(x?.[1]??'')]):[];ok=q.p.every(x=>p.some(y=>y[0]==x[0]&&y[1]==x[1]));const w=p.find(y=>!q.p.some(x=>x[0]==y[0]&&x[1]==y[1]));a=w?w.join(' 配 '):ok?'':'沒有配完'}
 else{a=String(v??'').trim().slice(0,40);ok=q.t=='填充'?q.a.some(x=>norm(x)==norm(a)):a===q.a;if(q.t=='是非')a=a=='O'?'○':'✕'}
 const now=Date.now(),d=ymd(now),e=rec.q[q.k]||(rec.q[q.k]={n:0,ok:0}),was=st.lost.includes(q.k);let x=0;
 if(ok){x=re?3:was?15:ask||rv?8:[10,6,3,1][Math.min(e.ok,3)];if(was&&!re){st.saved++;st.lost=st.lost.filter(k=>k!=q.k)}c.meta.total++;c.meta.boss=Math.max(0,c.meta.boss-1);st.mons[st.partner]=(st.mons[st.partner]||0)+1;e.ok++}
 else{if(!was)st.lost.push(q.k);e.w=e.w||{};const key=a||'（空白）';if(own(e.w,key)||Object.keys(e.w).length<4)e.w[key]=(own(e.w,key)?e.w[key]:0)+1;e.a=key}
 e.n++;e.l=ok?1:0;e.t=now;const y=rec.d[d]||(rec.d[d]=[0,0]);y[0]++;if(ok)y[1]++;track(u,{s:q.s||q.k,ok,was:was&&!re,ask,rv},addBox);return{ok,a,x,e,now}}
export function view(c,u){const r=u.st.run;if(!r)return null;const q=findQ(c,r.keys[r.i]);if(!q){u.st.run=null;return null}
 const o=qView(q);
 return{id:r.id,i:r.i,n:r.keys.length,res:r.brush?[]:r.res,...(r.brush?{brush:{combo:r.combo,en:st0(u).en||0,base:r.base,lk:r.lk}}:{}),m:r.m,isNew:r.isNew,boss:r.boss,...(r.ask?{ask:r.old?2:1}:{}),...(r.bank&&!r.brush?{hold:1,...(r.task?{task:r.task}:{bank:r.bank})}:{}),q:o}}
export function answer(c,u,r){const st=u.st,rec=u.rec,g=st.run;
 if(st.last&&st.last.id==r.id&&st.last.i==r.i)return st.last.out; /* 網路重送時不重複計分 */
 if(!g||g.id!=r.id||g.i!=r.i)fail('這一題已經作答過了',409);
 const q=findQ(c,g.keys[g.i]);let ok=false,a='';
 if(q){const z=score(c,u,q,r.a,{re:!!g.brush&&g.i>=g.base,ask:g.ask,rv:g.rv}),{e,now}=z,re=!!g.brush&&g.i>=g.base;let x=z.x;ok=z.ok;a=z.a;
  if(g.task){const t=rec.t[g.task]||(rec.t[g.task]={}),i=q.k.split(':')[1];if(!t[i])t[i]=[ok?1:0,ok?'':a||'（空白）',now]}
  let br;if(g.brush){br=brushStep(u,g,q,ok,e,re);x+=br.plus}
  st.xp+=x;g.xp+=x;var out={ok,ans:ansText(q),e:q.e||'',g:x,...(br?{br}:{})}}else out={ok:false,ans:'老師剛剛移除了這一題',e:'',g:0};
 g.res.push(ok);g.i++;if(!g.brush)skip(c,g);const fin=()=>g.brush?finishB(c,u,g):finish(c,u);if(g.i>=g.keys.length)out.end=fin();else{const v=view(c,u);if(v)out.next=v;else out.end=fin()}
 out.xp=st.xp;out.pe=st.mons[st.partner];st.last={id:r.id,i:r.i,out};return out}
/* ---------- 刷題 ----------
   能量：同一題一天只算一次，幸運題算兩格，滿 10 格開一個寶箱。答錯的題目排到最後再考，每題最多考 3 次 */
export const addBox=(st,...q)=>{const b=st.box||(st.box=[]);b.push(...q);if(b.length>60)b.length=60};
export function nextBox(c,u){const st=u.st;if(!st.pend&&st.box?.length)st.pend=offer(c,u,st.box.shift(),1)}
function brushStep(u,g,q,ok,e,re){const st=u.st,day=Math.floor((Date.now()+288e5)/DAY),o={plus:0,box:0,lucky:g.lk};
 if(!re){g.fn++;if(ok)g.fk++;if(g.bank){const B=u.rec.b||(u.rec.b={}),x=own(B,g.bank)?B[g.bank]:(B[g.bank]={n:0,h:[]});(x.lap||(x.lap={}))[q.id]=ok?1:0}}
 if(ok){g.combo++;g.best=Math.max(g.best,g.combo);
  if(e.bd!=day){e.bd=day;st.en=(st.en||0)+(g.lk?2:1);st.br=(st.br||0)+1;if(g.combo%5==0)o.plus=5;
   const m=BRUSH.find(x=>x.n==st.br);if(m){addBox(st,3);g.ms.push(m.id);if(!st.tt)st.tt=m.id}
   while(st.en>=10){st.en-=10;addBox(st,g.combo>=10?2:1);g.got++;o.box++}}}
 else{g.combo=0;if(g.keys.filter(k=>k==q.k).length<3)g.keys.push(q.k)}
 g.lk=Math.random()<.12;return{...o,combo:g.combo,en:st.en||0,n:g.keys.length}}
/* 升級：發這幾級的獎勵。st.lg 是已經發到第幾級，鬥場裡升的級也會在下一次結算時補發 */
export function levelUp(u,from){const st=u.st,L=lvOf(st.xp).l,a=st.lg||Math.min(from,30);if(L<=a)return'';st.lg=L;const h=REWARDS.filter(h=>h.lv>a&&h.lv<=L);for(const r of h){if(r.k=='item')st.inv[r.id]=(st.inv[r.id]||0)+1;if(r.k=='mon')join(st,r.id);if(r.k=='egg')addEgg(st)}for(let i=a+1;i<L;i++)addBox(st,3);return `你升到第 ${L} 級！${h.length?`等級獎勵：${h.map(h=>h.n).join('、')}`:''}`}
function finishB(c,u,g){const st=u.st,msg=[],b=g.bank&&c.banks.get(g.bank),B=g.bank&&u.rec.b?.[g.bank];let star=0;
 if(b&&B?.lap&&b.qs.every(q=>own(B.lap,q.id))){const n=b.qs.length,k=b.qs.filter(q=>B.lap[q.id]).length;star=k==n?3:k>=n*.8?2:1;delete B.lap;
  for(let s=(B.star||0)+1;s<=star;s++){B.star=s;addBox(st,n<10?Math.min(s,2):s);g.got++;const L=mons(c).filter(x=>x.s==b.s&&!own(st.mons,x.id)),z=L.filter(x=>x.q==s),m=shuf(z.length?z:L)[0];if(m){join(st,m.id);if(st.near[b.s]==m.id)delete st.near[b.s];msg.push(`第 ${s} 顆星，${m.n}來加入你！`)}else msg.push(`得到第 ${s} 顆星！`)}}
 if(B&&(g.fn>=5||star&&g.fn)){B.n++;B.h=[...B.h,[Date.now(),g.fk,g.fn,2]].slice(-20)}else if(B&&!B.n&&!B.lap&&!B.star)delete u.rec.b[g.bank];
 for(const i of g.ms){const m=BRUSH.find(x=>x.id==i);g.got++;msg.push(`累積刷對 ${m.n} 題，得到稱號「${m.ti}」和珍藏寶箱！`)}
 const pl=mlv(st.mons[st.partner]);if(pl>g.plv)msg.push(`夥伴${monOf(c,st.partner)?.n||''}升到第 ${pl} 級！`);
 msg.push(...flush(u));const L=lvOf(st.xp).l,up=levelUp(u,g.lv);if(L>=2&&!st.eg0){st.eg0=1;addEgg(st);msg.push('撿到第一顆怪獸蛋！再答對 25 題，牠就會孵出來')}if(up){addBox(st,3);g.got++;msg.unshift(up)}
 nextBox(c,u);st.run=null;return{title:star?`整份刷完了！`:g.fn?'刷得好，休息一下':'下次再來刷',m:st.partner,ok:g.fk,n:g.fn,xp:g.xp,msg,boss:false,brush:{best:g.best,star,got:g.got,total:st.br||0,rest:b&&B?.lap?b.qs.filter(q=>!own(B.lap,q.id)).length:0}}}
export function stop(c,u){const g=u.st.run;if(!g?.brush)fail('現在沒有在刷題');return finishB(c,u,g)}
/* 三選一的道具 */
function offer(c,u,qv,n){const st=u.st,have=i=>st.inv[i.id]||0,by=q=>shuf(items(c).filter(i=>i.q==q&&!(BG[i.f]&&have(i)))).sort((a,b)=>have(a)-have(b)).slice(0,8),a=shuf(by(1)).slice(0,2),b=shuf(by(qv)).find(x=>!a.includes(x)),W=SETS.find(s=>s.id==st.want),t=W&&shuf(W.its.map(id=>itemOf(c,id)).filter(i=>!have(i)&&i.q<=qv))[0];return{n,ids:shuf([t,b,...a].filter((x,i,l)=>x&&l.indexOf(x)==i).slice(0,3)).map(i=>i.id)}}
function finish(c,u){const st=u.st,g=st.run||u.st.last?.g,n=g.res.length,ok=g.res.filter(Boolean).length,won=!g.ask&&ok>=needOf(n),msg=[],M=monOf(c,g.m)||MON[0];let m=g.m,title;
 /* 每份題庫的練習紀錄：總次數，和最近 20 次的 [時間, 答對, 題數, 是不是任務] */
 if(g.bank){const B=u.rec.b||(u.rec.b={}),x=own(B,g.bank)?B[g.bank]:(B[g.bank]={n:0,h:[]});x.n++;x.h.push([Date.now(),ok,n,g.task?1:0]);x.h=x.h.slice(-20)}
 if(g.boss)title=c.meta.boss<=0?'迷霧散開了！':`全校一起加油，再 ${c.meta.boss} 題就能趕走迷霧`;
 else if(g.ask){st.ask={d:ymd(),m:[...asked(u),g.ask]};if(ok&&own(st.mons,g.ask)){if(g.ask!=st.partner){const b=mlv(st.mons[g.ask]);if(mlv(++st.mons[g.ask])>b)msg.push(`${M.n}升到第 ${b+1} 級！`)}title=`${M.n}好開心，你想起來了！`}else title=`沒關係，${M.n}陪你再記一次`}
 else if(g.isNew){if(ok>=needOf(n)){join(st,m);delete st.near[M.s];title=`${M.n}醒來了，加入你的圖鑑！`}else{title=`${M.n}還有點迷糊，下次會在這裡等你`;msg.push(`這次答對 ${ok} 題，要答對 ${needOf(n)} 題才會醒來`)}}else title='練習完成！';
 const pl=mlv(st.mons[st.partner]);if(pl>g.plv)msg.push(`夥伴${monOf(c,st.partner)?.n||''}升到第 ${pl} 級！${form((pl-1)*3)>form((g.plv-1)*3)?'外形也變了！':''}`);
 if(g.task){const t=c.tasks.find(t=>t.id==g.task);if(t&&taskDone(c,u,t)>=taskN(c,u,t)&&!st.paid[t.id]){st.paid[t.id]=1;st.xp+=30;g.xp+=30;msg.push('老師的任務完成了，額外經驗值 +30');if(join(st,'特別0')){m='特別0';msg.push('珍藏的星塵龍出現了！')}}}
 const d=ymd(),mo=+d.slice(5,7),da=+d.slice(8),days=Object.keys(u.rec.d).length,sp=(x,id,t)=>{if(x&&join(st,id))msg.push(t)};
 sp(c.meta.boss<=0,'特別1','全校合力趕走迷霧，忘忘成為大家的朋友！');
 sp(won&&mo==12,'特別3','十二月限定的雪人阿福來了！');sp(won&&mo==10,'特別4','十月限定的南瓜嘟來了！');sp(won&&(mo==1&&da>=20||mo==2&&da<=20),'特別5','過年限定的年獸寶來了！');
 sp(won&&/六/.test(u.info.g)&&(mo==5||mo==6),'特別6','畢業季限定的畢業鶚來了！');sp(days>=7,'特別7','你練習滿 7 天，全勤蜂來了！');sp(days>=30,'特別2','你練習滿 30 天，生日糕來慶祝了！');
 sp(st.saved>=20,'特別8','你找回 20 隻迷路怪獸，好學魂來了！');sp(Object.keys(st.mons).length>=50,'特別9','集滿 50 種，校長獅來了！');
 msg.push(...flush(u));const L=lvOf(st.xp).l,up=levelUp(u,g.lv);if(L>=2&&!st.eg0){st.eg0=1;addEgg(st);msg.push('撿到第一顆怪獸蛋！再答對 25 題，牠就會孵出來')}if(up){msg.unshift(up);if(!won)addBox(st,3)}
 if(won){const best=ok==n&&n>4,qv=up?3:best?2:1;if(st.pend)addBox(st,qv,...(best?[1]:[]));else st.pend=offer(c,u,qv,best?2:1);if(g.bank){const m=Math.min(5,Math.floor(n/10));if(m){addBox(st,...Array(m).fill(1));msg.push(`題目比較多，多送 ${m} 個寶箱！`)}}}nextBox(c,u);
 st.run=null;return{title,m,ok,n,xp:g.xp,msg,boss:g.boss}}
export function gift(c,u,id){const p=u.st.pend;if(!p||!p.ids.includes(id)||!itemOf(c,id))fail('這個禮物已經領過了');u.st.inv[id]=(u.st.inv[id]||0)+1;p.n--;p.ids=p.ids.filter(i=>i!=id);if(p.n<=0||!p.ids.length)u.st.pend=null;const r=sets(u);nextBox(c,u);return r}
/* 集滿的套組：發獎品，回傳這次完成的 */
function sets(u){const st=u.st,has=st.sets||(st.sets=[]),now=SETS.filter(s=>!has.includes(s.id)&&s.its.every(i=>own(st.inv,i)));for(const s of now){has.push(s.id);st.inv[s.p]=1;st.tt=s.id;if(st.want==s.id)st.want=''}return now.map(s=>s.id)}
export function setPick(u,b){const st=u.st,has=st.sets||[];if(b.want!=null){if(b.want&&(has.includes(b.want)||!SETS.some(s=>s.id==b.want)))fail('沒有這個套組');st.want=String(b.want)}if(b.tt!=null){if(b.tt&&!has.includes(b.tt)&&!BRUSH.some(x=>x.id==b.tt&&(st.br||0)>=x.n)&&!TOWER.some(x=>x.id==b.tt&&(st.tb||0)>=x.n)&&!LVT.some(x=>x.id==b.tt&&lvOf(st.xp).l>=x.n))fail('還沒有這個稱號');st.tt=String(b.tt)}}
export function setLand(c,u,l,at=0){const st=u.st,n={},all=lands(st),cap=sizeOf(lvOf(st.xp).l).cap,num=(v,a,b)=>{v=+v;return Number.isFinite(v)?Math.round(Math.max(a,Math.min(b,v))*100)/100:a},kind=(id,f)=>own(st.inv,id)&&itemOf(c,id)?.f==f;
 at=+at||0;if(!Number.isInteger(at)||at<0||at>=all.length)fail('這座小島還沒開放');if(!l||!Array.isArray(l.put)||l.put.length>cap)fail(`這座島最多擺 ${cap} 樣東西`);
 all.forEach((o,i)=>{if(i!=at)for(const p of o.put){const k=p.m?'m'+p.m:'i'+p.i;n[k]=(n[k]||0)+1}});if(!kind(l.g,'ground')||!kind(l.s,'sky'))fail('沒有這個背景');if(l.w&&!kind(l.w,'sea')||l.e&&!kind(l.e,'fx'))fail('沒有這個背景');const h=l.h&&SHAPES.find(h=>h.id==l.h);if(l.h&&!(h&&lvOf(st.xp).l>=h.lv))fail('這個島形還沒開放');
 const put=l.put.map(p=>{const k=p.m?'m':'i',id=String(p[k]),max=p.m?(own(st.mons,id)?1:0):(own(st.inv,id)&&!BG[itemOf(c,id)?.f]?st.inv[id]:0);n[k+id]=(n[k+id]||0)+1;if(n[k+id]>max)fail('有道具的數量不對，請重新整理');return{[k]:id,x:num(p.x,60,940),y:num(p.y,250,610),s:num(p.s,.5,2.5),...(p.f?{f:1}:{})}});const L={g:l.g,s:l.s,...(l.w?{w:l.w}:{}),...(l.e?{e:l.e}:{}),...(h?{h:h.id}:{}),put};if(at){st.more=all.slice(1);st.more[at-1]=L}else st.land=L}
export function title(st){if(st.tt)return[...SETS,...BRUSH,...TOWER,...LVT].find(s=>s.id==st.tt)?.ti||'新手島主';if(st.saved>=10)return '迷路怪獸救援隊';const n={};for(const k in st.mons){const s=k.replace(/\d+$/,'');n[s]=(n[s]||0)+1}const[t]=Object.entries(n).filter(x=>R.SUBJ.includes(x[0])).sort((a,b)=>b[1]-a[1]);return t&&t[1]>=8?{國語:'書香森林',數學:'方塊山',自然:'彩虹湖',社會:'古城小鎮',英語:'燈塔港'}[t[0]]+'達人':lvOf(st.xp).l>=5?'小島設計師':'新手島主'}
export function pub(u){const st=u.st,need=new Set([st.partner,...(st.guard?[st.guard]:[]),...lands(st).flatMap(l=>l.put).filter(p=>p.m).map(p=>p.m)]),top=Object.entries(st.mons).sort((a,b)=>b[1]-a[1]).filter((x,i)=>i<10||need.has(x[0]));return{id:u.id,n:u.info.nick,g:u.info.g,xp:st.xp,ti:title(st),partner:st.partner,land:st.land,more:lands(st).slice(1),mons:Object.fromEntries(top),nm:Object.keys(st.mons).length,ns:(st.sets||[]).length,guard:st.guard||''}}
export function setGuard(u,id){const st=u.st;if(lvOf(st.xp).l<GUARD)fail(`第 ${GUARD} 級才能選守護獸`);if(id&&!own(st.mons,id))fail('還沒有這隻怪獸');st.guard=id?String(id):''}
/* 孵蛋：得到一隻還沒有的怪獸；全部都有了就換成珍藏寶箱 */
export function hatch(c,u){const st=u.st;if(!st.egg||st.egg.n<EGG)fail('蛋還沒準備好');const L=mons(c).filter(m=>m.s!='特別'&&!own(st.mons,m.id)),x=Math.random(),q=x<.2?3:x<.65?2:1,z=L.filter(m=>m.q==q),m=shuf(z.length?z:L)[0];st.ht=(st.ht||0)+1;st.egg=null;if(st.eggs){st.eggs--;st.egg={n:0}}if(!m){addBox(st,3);nextBox(c,u);return''}join(st,m.id);for(const s in st.near)if(st.near[s]==m.id)delete st.near[s];return m.id}
/* 小島合照開放了沒：全校、分組或班級，回傳最晚的結束時間 */
export const photoEnd=(c,u)=>(c.meta.photo||[]).filter(p=>p.end>Date.now()&&(!p.w||p.w=='g:'+u.info.g||p.w[0]=='c'&&c.classes.get(p.w.slice(2))?.ids.includes(u.id))).reduce((a,p)=>Math.max(a,p.end),0);
export const self=(c,u)=>{today(c,u);const st=u.st,done={};for(const k in u.rec.q)if(u.rec.q[k].ok){const b=k.split(':')[0];done[b]=(done[b]||0)+1}
 return{id:u.id,nick:u.info.nick||'',g:u.info.g,xp:st.xp,mons:st.mons,partner:st.partner,inv:st.inv,land:st.land,more:lands(st).slice(1),near:st.near,lost:st.lost.filter(k=>canKey(c,u,k)).length,pend:st.pend,ask:askers(c,u),due:due(c,u).length,...viewDaily(u),ph:photoEnd(c,u),bd:{ok:Object.values(u.rec.d).reduce((a,x)=>a+x[1],0),day:Object.keys(u.rec.d).length,mon:Object.keys(st.mons).length,inv:Object.keys(st.inv).length,set:(st.sets||[]).length,sav:st.saved||0,tow:st.tb||0,are:ITEMS.reduce((a,i)=>a+(i.s=='鬥場'?st.inv[i.id]||0:0),0),str:Object.values(u.rec.b||{}).filter(b=>b.star==3).length,egg:st.ht||0,stk:st.skn||0,grp:st.gwn||0},sets:st.sets||[],want:st.want||'',tt:st.tt||'',ti:title(st),guard:st.guard||'',en:st.en||0,br:st.br||0,box:(st.box||[]).length,groups:c.meta.groups,run:view(c,u),free:R.isFree(c.meta.free,u.info.g),arId:st.ar?.id||'',total:c.meta.total,boss:c.meta.boss,
 banks:[...c.banks.values()].filter(b=>canBank(c,u,b)).map(b=>({id:b.id,s:b.s,g:b.g,n:b.n,...(b.end?{end:b.end}:{}),p:(({n=0,h=[],star=0,lap}={})=>({n,h,star,lap:lap?b.qs.filter(q=>own(lap,q.id)).length:0,...(st.hold?.[b.id]?{at:st.hold[b.id].i}:{})}))(u.rec.b?.[b.id]),c:b.qs.length,...(b.pick&&b.pick<b.qs.length?{k:b.pick}:{}),d:Math.min(b.qs.length,done[b.id]||0)})),
 tasks:c.tasks.filter(t=>inTask(t,u,c)&&c.banks.get(t.b)).map(t=>({id:t.id,bn:c.banks.get(t.b).n,s:c.banks.get(t.b).s,who:t.cid?c.classes.get(t.cid).n:t.who,due:t.due,n:taskN(c,u,t),d:taskDone(c,u,t),...(t.rnd?{rnd:1}:{})})),cMon:c.cMon,cItem:c.cItem}};
