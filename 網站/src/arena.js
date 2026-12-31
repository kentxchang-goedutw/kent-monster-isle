/* 怪獸鬥場：老師開場，學生進場後各自答題，合力打倒大怪獸。
   場次存在 obj（kind=arena），每位學生的成績存在自己的 st.ar，所以每次答題只寫自己的一列 */
import{R,fail,findQ,qView,score,addBox,nextBox,monsAll,itemOf}from'./game.js';
const{shuf,ansText,mlv}=R,PRIZE=globalThis.LAND_DATA.ARENA;
export const NICK=['狂暴','巨無霸','暴走','超級','霧化'];
const num=(v,a,b,d)=>{v=Math.floor(+v);return Number.isFinite(v)?Math.max(a,Math.min(b,v)):d};
export const inside=(S,A)=>[...S.stu.values()].filter(u=>u.st.ar?.id==A.id);
const out=(A,u)=>u.st.ar.no>=A.max;
export const canArena=(S,A,u)=>!A.who||(A.who.c?!!S.classes.get(A.who.c)?.ids.includes(u.id):A.who.g==u.info.g);
/* 一場有 3 隻大怪獸輪流上場，隨機挑，不和最近幾場重複。m、nk 是現在這一隻，mi 是第幾隻 */
const WAVES=3;
export const newMon=S=>{const used=new Set([...S.arenas.values()].flatMap(A=>A.ms?A.ms.map(x=>x[0]):[A.m])),L=shuf(monsAll()).sort((a,b)=>used.has(a.id)-used.has(b.id)),K=shuf(NICK),ms=L.slice(0,WAVES).map((x,i)=>[x.id,K[i]]);return{ms,mi:0,m:ms[0][0],nk:ms[0][1]}};
const turn=(A,i)=>{A.mi=i;[A.m,A.nk]=A.ms[i]};
/* 老師的設定。沒填的用預設值 */
export const conf=(b,banks)=>{const ids=[...new Set(Array.isArray(b.banks)?b.banks:[])].filter(i=>banks.has(i));if(!ids.length)fail('請至少選一份題庫');return{banks:ids.slice(0,100),min:num(b.min,1,60,5),mode:b.mode=='ok'?'ok':'net',goal:num(b.goal,1,9999,100),cap:num(b.cap,0,500,0),max:num(b.max,1,999,10)}};
/* 出題：把全校在這些題庫答錯最多次的題目排前面，最多 60 題；常錯題不到 20 題時，用其他題目補 */
export function pool(S,A){const w=new Map(),K=A.banks.map(i=>S.banks.get(i)).filter(Boolean).flatMap(b=>b.qs.map(q=>b.id+':'+q.id));for(const k of K)w.set(k,[0,0]);
 for(const u of S.stu.values())for(const k in u.rec.q){const x=w.get(k);if(x){x[0]+=u.rec.q[k].n-u.rec.q[k].ok;x[1]+=u.rec.q[k].n}}
 const bad=K.filter(k=>w.get(k)[0]).sort((a,b)=>w.get(b)[0]-w.get(a)[0]||w.get(b)[0]/w.get(b)[1]-w.get(a)[0]/w.get(a)[1]).slice(0,60),more=shuf(K.filter(k=>!w.get(k)[0])).slice(0,Math.max(0,20-bad.length));return{keys:[...bad,...more],hard:bad.length}}
export const total=(S,A)=>{let ok=0,no=0;for(const u of inside(S,A)){ok+=u.st.ar.ok;no+=u.st.ar.no}return{ok,no,sc:A.mode=='ok'?ok:ok-no}};
/* 每次有人連進來就檢查：達標、時間到、或全部的人都不能再答 */
export function tick(S,A){if(A.st!='on')return;const P=inside(S,A),t=total(S,A);if(t.sc>=A.goal)end(S,A,true);else if(Date.now()>=A.end||P.length&&P.every(u=>out(A,u)))end(S,A,false);else if(A.ms){const i=Math.min(A.ms.length-1,Math.floor(Math.max(0,t.sc)/A.goal*A.ms.length));if(i>A.mi){turn(A,i);S.put('arena',A)}}}
/* 結算：依答對題數分獎品。最多的人金級，前四成銀級，其他有答對的人銅級，同題數同一級 */
export function end(S,A,win){const P=inside(S,A).sort((a,b)=>b.st.ar.ok-a.st.ar.ok||a.st.ar.no-b.st.ar.no),t=total(S,A);A.st='end';A.win=win;if(win&&A.ms)turn(A,A.ms.length-1);A.at=Date.now();A.sum=t;
 const oks=P.map(u=>u.st.ar.ok);A.rank=P.map(u=>{const st=u.st,k=st.ar.ok,pos=oks.filter(x=>x>k).length,q=!win||!k?0:!pos?3:pos<Math.ceil(P.length*.4)?2:1,r={u:u.id,n:u.info.nick,p:st.partner,pe:st.mons[st.partner],ok:k,no:st.ar.no,q};
  if(q){const L=PRIZE[q],N=L.filter(i=>!st.inv[i]),i=shuf(N.length?N:L)[0];st.inv[i]=(st.inv[i]||0)+1;r.i=i;addBox(st,q)}else if(!win&&k>=5){addBox(st,1);r.b=1}
  nextBox(S.C(),u);st.ar=null;S.saveStu(u);return r});
 S.put('arena',A);S.ver++;
 const old=[...S.arenas.values()].filter(x=>x.st=='end').sort((a,b)=>b.at-a.at).slice(20);for(const x of old){S.arenas.delete(x.id);S.drop(x.id)}}
export const live=S=>{for(const A of[...S.arenas.values()])if(A.st=='on')tick(S,A);else if(A.st=='wait'&&Date.now()-A.t0>108e5)close(S,A);return[...S.arenas.values()].filter(A=>A.st!='end')};
export function close(S,A){for(const u of inside(S,A)){u.st.ar=null;S.saveStu(u)}S.arenas.delete(A.id);S.drop(A.id)}
const base=(S,A)=>{const t=A.sum||total(S,A);return{id:A.id,by:A.by,m:A.m,nk:A.nk,mi:A.mi||0,mn:A.ms?.length||1,st:A.st,min:A.min,mode:A.mode,goal:A.goal,cap:A.cap,max:A.max,now:Date.now(),t1:A.t1,end:A.end,ok:t.ok,no:t.no,sc:t.sc,win:A.win}};
/* 學生看到的：不顯示其他同學答錯幾題 */
function qOf(S,A,u){const a=u.st.ar;for(let k=0;k<200;k++){if(!a.o||a.j>=a.o.length){const last=a.o?.at(-1);a.o=shuf(A.keys.map((_,i)=>i));if(a.o.length>1&&a.o[0]==last)a.o.push(a.o.shift());a.j=0}const q=findQ(S.C(),A.keys[a.o[a.j]]);if(q)return q;a.j++}return null}
export function see(S,A,u,ask=true){const o=base(S,A);if(A.st=='end'){const me=A.rank.find(r=>r.u==u.id);return{...o,n:A.rank.length,top:A.rank.map(({u:i,no,...r})=>({...r,me:i==u.id||undefined})),me:me&&{ok:me.ok,no:me.no,q:me.q,i:me.i,b:me.b}}}
 const P=inside(S,A).sort((a,b)=>b.st.ar.ok-a.st.ar.ok),a=u.st.ar?.id==A.id?u.st.ar:null;o.n=P.length;o.top=P.slice(0,12).map(x=>({n:x.info.nick,p:x.st.partner,pe:x.st.mons[x.st.partner],ok:x.st.ar.ok,me:x==u||undefined}));
 if(a){o.me={ok:a.ok,no:a.no,k:a.k,out:out(A,u)};if(ask&&A.st=='on'&&!o.me.out){const q=qOf(S,A,u);if(q)o.q=qView(q)}}return o}
export const brief=(S,A,u)=>({id:A.id,by:A.by,m:A.m,nk:A.nk,mn:A.ms?.length||1,st:A.st,n:inside(S,A).length,cap:A.cap,min:A.min,goal:A.goal,mode:A.mode,max:A.max,in:u.st.ar?.id==A.id});
/* 老師看到的 */
export function admin(S,A,sees){const o=base(S,A),nm=(id,n)=>{const u=S.stu.get(id);return u&&sees(id)?u.info.label||n:''};
 return{...o,own:A.own,banks:A.banks,who:A.who,hard:A.hard,nq:A.keys?.length,at:A.at,list:A.st=='end'?A.rank.map(r=>({...r,l:nm(r.u,r.n)})):inside(S,A).sort((a,b)=>b.st.ar.ok-a.st.ar.ok).map(u=>({u:u.id,n:u.info.nick,l:nm(u.id,u.info.nick),p:u.st.partner,pe:u.st.mons[u.st.partner],ok:u.st.ar.ok,no:u.st.ar.no,out:out(A,u)}))}}
export function join(S,A,u){if(u.st.ar?.id==A.id)return;if(A.st=='end')fail('這一場已經結束了');if(!canArena(S,A,u))fail('這一場沒有開放給你的分組');if(A.cap&&inside(S,A).length>=A.cap)fail('鬥場已經滿了');u.st.ar={id:A.id,ok:0,no:0,k:0,j:0}}
export function begin(S,A){if(A.st!='wait')fail('這一場已經開始了');if(!inside(S,A).length)fail('還沒有學生進場');const p=pool(S,A);if(!p.keys.length)fail('選的題庫裡沒有題目');A.keys=p.keys;A.hard=p.hard;A.st='on';if(A.ms&&A.goal<A.ms.length)A.ms=A.ms.slice(0,A.goal);A.t1=Date.now()+3500;A.end=A.t1+A.min*6e4;S.put('arena',A)}
/* 作答：k 是這位學生的第幾題，重送時回同一個結果 */
export function hit(S,A,u,b){const a=u.st.ar;if(a?.id!=A.id)fail(A.st=='end'?'這一場已經結束了':'請先進場');if(a.last&&a.last.k===b.k)return a.last.r;if(A.st!='on'||Date.now()<A.t1)fail('還沒開戰');if(out(A,u))fail('你已經用完答錯的機會，幫大家加油吧');if(a.k!==b.k)fail('這一題已經作答過了',409);
 const q=qOf(S,A,u);if(!q)fail('題目已經被移除了');const r=score(S.C(),u,q,b.a);if(r.ok)a.ok++;else a.no++;u.st.xp+=r.x;a.k++;a.j++;const x={ok:r.ok,ans:ansText(q),e:q.e||'',g:r.x,xp:u.st.xp,pe:u.st.mons[u.st.partner]};a.last={k:b.k,r:x};return x}
