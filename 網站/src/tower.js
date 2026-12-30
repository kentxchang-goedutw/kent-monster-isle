/* 知識塔：答對一題爬一層，三顆愛心，每 5 層選一個幫手。獎勵每週各拿一次 */
import{R,fail,findQ,qView,score,addBox,nextBox,levelUp,openBanks,okN}from'./game.js';
import{week,addEgg,check,flush}from'./daily.js';
const{shuf,ansText,gradeOf,lvOf}=R,{TPRIZE,TOWER,REWARDS}=globalThis.LAND_DATA,HELP=['hp','cut','skip'],MAX=5;
const wk=st=>{const w=week()[0];if(st.tww?.w!=w)st.tww={w,b:0,g:[]};return st.tww};
/* 出題：適合這個年級的題目，低樓層先出熟的，越高越陌生；最近 40 題不重複 */
function pick(c,u,t){const g=gradeOf(u.info.g),B=openBanks(c,u),N=g<0?B:B.filter(b=>R.GR.indexOf(b.g)<=g),K=(N.length?N:B).flatMap(b=>b.qs.map(q=>b.id+':'+q.id));if(!K.length)fail('目前沒有題目可以爬塔');
 let L=K.filter(k=>!t.used.includes(k));if(!L.length){t.used=[];L=K}const s=shuf(L).slice(0,6).sort((a,b)=>okN(u,b)-okN(u,a));t.k=s[t.f<10?0:t.f<20?Math.floor(s.length/2):s.length-1];t.used=[...t.used,t.k].slice(-40);t.x=[];t.i++}
export function view(c,u){const t=u.st.tw;if(!t)return null;let q=findQ(c,t.k);if(!q){pick(c,u,t);q=findQ(c,t.k)}const v=qView(q);if(v.o&&t.x.length)v.o=v.o.filter(o=>!t.x.includes(o));return{f:t.f,hp:t.hp,it:t.it,i:t.i,ch:t.ch,cut:!!t.x.length,xp:t.xp,q:t.ch?null:v}}
export const brief=u=>{const w=u.st.tww?.w==week()[0]?u.st.tww:{b:0,g:[]};return{on:u.st.tw?u.st.tw.f+1:0,b:u.st.tb||0,wb:w.b,g:w.g}};
/* 同分組的同學這週爬到哪，只看得到爬過 3 層以上的 */
export const mates=(S,u)=>[...S.stu.values()].filter(x=>!x.info.off&&x.info.nick&&x.st.partner&&x.info.g==u.info.g&&brief(x).wb>=3).map(x=>({n:x.info.nick,p:x.st.partner,pe:x.st.mons[x.st.partner],b:brief(x).wb,me:x==u||undefined})).sort((a,b)=>b.b-a.b).slice(0,12);
export function start(c,u){const st=u.st;if(!st.tw){st.tw={f:0,hp:3,it:{cut:1,skip:1},i:0,used:[],x:[],xp:0,ch:null,lv:lvOf(st.xp).l,m:[]};pick(c,u,st.tw)}return view(c,u)}
const need=(u,b)=>{const t=u.st.tw;if(!t)fail('先開始爬塔吧');if(b&&t.i!=b.i)fail('這一題已經作答過了',409);return t};
export function answer(c,u,b){const st=u.st;if(st.twl&&st.twl.i===b.i&&st.twl.id===b.id)return st.twl.r;const t=need(u,b);if(t.ch)fail('先選一個幫手');const q=findQ(c,t.k);if(!q)fail('這一題剛剛被老師移除了，請重新整理');
 const z=score(c,u,q,b.a);st.xp+=z.x;t.xp+=z.x;const r={ok:z.ok,ans:ansText(q),e:q.e||'',g:z.x};
 if(z.ok){t.f++;const w=wk(st);if(st.dq){st.dq.c.w=Math.max(st.dq.c.w||0,t.f);check(u,addBox)}w.b=Math.max(w.b,t.f);st.tb=Math.max(st.tb||0,t.f);
  for(const p of TPRIZE)if(t.f>=p.f&&!w.g.includes(p.f)){w.g.push(p.f);if(p.egg)addEgg(st);else addBox(st,...p.box);r.pz=p.n;t.m.push(`第 ${p.f} 層：${p.n}`)}
  const h=TOWER.find(h=>h.n==t.f&&st.tb==t.f);if(h&&!t.m.some(m=>m.includes(h.ti))){t.m.push(`得到稱號「${h.ti}」`);if(!st.tt)st.tt=h.id}
  if(t.f%5==0)t.ch=HELP}
 else t.hp--;
 if(t.hp<=0)r.end=finish(c,u);else{pick(c,u,t);r.v=view(c,u)}r.xp=st.xp;r.pe=st.mons[st.partner];st.twl={id:b.id,i:b.i,r};return r}
export function help(c,u,b){const t=need(u);if(b.pick){if(!t.ch?.includes(b.pick))fail('現在不能選幫手');if(b.pick=='hp')t.hp=Math.min(MAX,t.hp+1);else t.it[b.pick]=Math.min(5,t.it[b.pick]+1);t.ch=null;return view(c,u)}
 need(u,b);if(t.ch||!HELP.includes(b.use)||!(t.it[b.use]>0))fail('沒有這個幫手了');if(b.use=='cut'){const q=findQ(c,t.k);if(q?.t!='選擇'||q.o.length<3||t.x.length)fail('這一題不能用望遠鏡');t.x=shuf(q.o.filter(o=>o!=q.a)).slice(0,q.o.length>3?2:1)}else pick(c,u,t);t.it[b.use]--;return view(c,u)}
export function finish(c,u){const st=u.st,t=need(u),msg=[...t.m,...flush(u)],up=levelUp(u,t.lv);if(up){addBox(st,3);msg.unshift(up)}nextBox(c,u);st.tw=null;return{f:t.f,b:st.tb||0,wb:wk(st).b,xp:t.xp,msg}}
