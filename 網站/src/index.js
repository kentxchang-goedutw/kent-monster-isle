import{R,findQ,hatch,hold,addBox,nextBox,fail,newState,newRec,choose,start,answer,gift,stop,setGuard,setLand,setPick,askers,title,pub,self,photoEnd}from'./game.js';
import{live,tick,end as arEnd,close as arClose,see,brief,admin as arAdmin,join as arJoin,begin as arBegin,hit,conf,newMon,canArena,inside,pool}from'./arena.js';
import{week}from'./daily.js';import*as TM from'./time.js';import*as TW from'./tower.js';
import{nickBad,clean}from'./words.js';
import{Usage}from'./usage.js';import SAMPLE from'./sample.js';
const{GR,SUBJ,parse,pwBad,accBad}=R,te=new TextEncoder(),hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const rnd=(n=16)=>hex(crypto.getRandomValues(new Uint8Array(n))),sha=async s=>hex(await crypto.subtle.digest('SHA-256',te.encode(s)));
const hash=async(pw,salt)=>hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:te.encode(salt),iterations:10000},await crypto.subtle.importKey('raw',te.encode(pw),'PBKDF2',false,['deriveBits']),256));
const same=(a,b)=>{let d=a.length^b.length;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i%Math.max(1,b.length));return!d};
const json=(o,h={},s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...h}});
export default{async fetch(q,env){const u=new URL(q.url);if(!u.pathname.startsWith('/api/'))return env.ASSETS.fetch(q);
 if(u.pathname=='/api/health')return json({app:'monster-isle',ready:!!env.TEACHER_PW});
 return env.SCHOOL.get(env.SCHOOL.idFromName('school'),{locationHint:'apac'}).fetch(q)}};

export class School{
 constructor(ctx,env){this.ctx=ctx;this.env=env;this.sql=this.use=new Usage(ctx.storage.sql);this.fails=new Map();this.ver=Date.now();ctx.blockConcurrencyWhile(async()=>this.load())}
 load(){const s=this.sql;s.exec('CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY,v TEXT) WITHOUT ROWID');s.exec('CREATE TABLE IF NOT EXISTS stu(id TEXT PRIMARY KEY,info TEXT,st TEXT,rec TEXT) WITHOUT ROWID');s.exec('CREATE TABLE IF NOT EXISTS obj(id TEXT PRIMARY KEY,kind TEXT,v TEXT) WITHOUT ROWID');s.exec('CREATE TABLE IF NOT EXISTS sess(h TEXT PRIMARY KEY,sid TEXT,exp INTEGER) WITHOUT ROWID');
  this.meta={total:0,boss:300,words:[],t:null,seeded:0,groups:[...GR]};for(const r of s.exec("SELECT v FROM kv WHERE k='meta'"))Object.assign(this.meta,JSON.parse(r.v));
  this.stu=new Map();for(const r of s.exec('SELECT * FROM stu'))this.stu.set(r.id,{id:r.id,info:JSON.parse(r.info),st:JSON.parse(r.st),rec:JSON.parse(r.rec)});
  this.banks=new Map();this.tasks=[];this.cMon=[];this.cItem=[];this.img=new Map();this.classes=new Map();this.teas=new Map();this.arenas=new Map();this.reps=new Map();this.notes=new Map();
  if(!this.meta.seeded){SAMPLE.forEach((b,i)=>this.put('bank',{id:'s'+(i+1),s:b[1],g:b[2],n:b[3],qs:parse(b[4]).qs.map((q,j)=>({id:'q'+j,...q}))}));this.meta.seeded=1;this.saveMeta()}
  for(const r of s.exec("SELECT * FROM obj WHERE kind<>'pic' ORDER BY id"))this.cache(r.kind,JSON.parse(r.v));this.prunePics(k=>parseInt(k.slice(1,9),36)<Date.now()-864e5);
  this.sess=new Map();for(const r of s.exec('SELECT * FROM sess'))if(r.exp>Date.now())this.sess.set(r.h,r);this.pwOk=null;this.use.load()}
 cache(k,v){if(k=='bank')this.banks.set(v.id,v);else if(k=='task')this.tasks.push(v);else if(k=='cls')this.classes.set(v.id,v);else if(k=='tea')this.teas.set(v.id,v);else if(k=='arena')this.arenas.set(v.id,v);else if(k=='rep')this.reps.set(v.id,v);else if(k=='note')this.notes.set(v.id,v);else{const{img,...m}=v;if(img){this.img.set(v.id,img);m.img='/api/img/'+v.id}(k=='mon'?this.cMon:this.cItem).push(m)}}
 put(k,v){this.sql.exec('INSERT OR REPLACE INTO obj(id,kind,v) VALUES(?,?,?)',v.id,k,JSON.stringify(v))}
 /* 題目的圖片只存在資料庫，不放記憶體。沒有題庫在用的就刪掉 */
 prunePics(old){const use=new Set([...this.banks.values()].flatMap(b=>b.qs.map(q=>q.img)));for(const{id}of[...this.sql.exec("SELECT id FROM obj WHERE kind='pic'")])if(!use.has(id)&&old(id))this.drop(id)}
 hasPic(i){return[...this.sql.exec("SELECT id FROM obj WHERE id=? AND kind='pic'",i)].length>0}
 /* 學生看得到的公告 */
 notesFor(u){const now=Date.now();return[...this.notes.values()].filter(n=>n.end>now&&(!n.c||(n.c[0]=='g'?n.c=='g:'+u.info.g:this.classes.get(n.c)?.ids.includes(u.id)))).map(n=>({id:n.id,t:n.t,by:n.by}))}
 /* 分組每週目標：每人 20 題，看這週全組答對幾題 */
 gw(u){const W=week(),L=[...this.stu.values()].filter(x=>!x.info.off&&x.info.nick&&x.info.g==u.info.g),n=x=>W.reduce((a,d)=>a+(x.rec.d[d]?.[1]||0),0);return{goal:Math.max(30,L.length*20),sum:L.reduce((a,x)=>a+n(x),0),me:n(u),got:u.st.gw==W[0]}}
 gb(u){const L=u.st.gb||[];return{gb:L.slice(-24).reverse().map(g=>({s:g.s,d:g.d,w:g.w,n:this.stu.get(g.u)?.info.nick||'同學'})),gbt:u.st.gbt||0,gbn:L.filter(g=>g.w).length,sk:u.st.sk?.d==R.ymd()?u.st.sk.to:[]}}
 me(u){return{...self(this.C(),u),arId:this.arenas.has(u.st.ar?.id)?u.st.ar.id:'',notes:this.notesFor(u),tm:TM.view(this,u),tw:TW.brief(u),gw:this.gw(u),...this.gb(u)}}
 delStu(u){for(const c of this.classes.values())if(c.ids.includes(u.id)){c.ids=c.ids.filter(i=>i!=u.id);this.put('cls',c)}for(const k of this.banks.values())if(k.to?.u.includes(u.id)){k.to.u=k.to.u.filter(i=>i!=u.id);this.put('bank',k)}this.stu.delete(u.id);this.sql.exec('DELETE FROM stu WHERE id=?',u.id);this.kick(u.id)}
 delReps(f){for(const r of[...this.reps.values()])if(f(r)){this.reps.delete(r.id);this.drop(r.id)}}
 /* 備份：依序列出全部資料，一次大約 1.5 MB，還沒打完的鬥場不備份 */
 bakGet(at){at=at?String(at):'';const s=this.sql,ids=[...[...s.exec('SELECT id FROM stu ORDER BY id')].map(r=>['s',r.id]),...[...s.exec('SELECT id,kind FROM obj ORDER BY id')].filter(r=>r.kind!='arena'||this.arenas.get(r.id)?.st=='end').map(r=>['o',r.id])],out=[];/* 從上次的下一筆接著讀，中間有人新增或刪除也不會漏 */let n=0,i=at?ids.findIndex(([k,d])=>k+d>=at&&k==at[0]||k=='o'&&at[0]=='s'):0;if(i<0)i=ids.length;if(!at)out.push(['m',JSON.stringify({...this.meta,t:null})]);
  for(;i<ids.length&&n<15e5;i++){const[k,id]=ids[i],r=[...s.exec(k=='s'?'SELECT id,info,st,rec FROM stu WHERE id=?':'SELECT id,kind,v FROM obj WHERE id=?',id)][0],a=[k,...Object.values(r)];n+=a.reduce((x,y)=>x+y.length,0);out.push(a)}return{rows:out,next:i<ids.length?ids[i].join(''):null}}
 bakPut(b){const s=this.sql;if(b.first){s.exec('DROP TABLE IF EXISTS bak');s.exec('CREATE TABLE bak(i INTEGER PRIMARY KEY,v TEXT)')}const J=t=>{try{const v=JSON.parse(t);return v&&typeof v=='object'}catch(e){return false}},okId=i=>typeof i=='string'&&/^[A-Za-z0-9:_-]{1,60}$/.test(i);
  for(const r of Array.isArray(b.rows)?b.rows:[]){const k=r?.[0];if(!(k=='m'&&J(r[1])||k=='s'&&okId(r[1])&&J(r[2])&&J(r[3])&&J(r[4])||k=='o'&&okId(r[1])&&(r[2]=='pic'?/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(r[3]):['bank','task','cls','tea','mon','item','arena','rep','note'].includes(r[2])&&J(r[3]))))fail('備份檔的內容不對，沒有還原');s.exec('INSERT INTO bak(v) VALUES(?)',JSON.stringify(r))}
  if(!b.last)return{ok:1};const n=[...s.exec('SELECT COUNT(*) n FROM bak')][0].n;if(n!=b.n||!n)fail('備份檔沒有傳完整，沒有還原');
  this.ctx.storage.transactionSync(()=>{const t=this.meta.t;s.exec('DELETE FROM stu');s.exec('DELETE FROM obj');for(let i=1;i<=n;i++){/* 一筆一筆讀，圖片很多時才不會佔滿記憶體 */const r=JSON.parse([...s.exec('SELECT v FROM bak WHERE i=?',i)][0].v);if(r[0]=='m')s.exec("INSERT OR REPLACE INTO kv VALUES('meta',?)",JSON.stringify({...JSON.parse(r[1]),t,seeded:1}));else if(r[0]=='s'){const st=JSON.parse(r[3]);st.ar=null;s.exec('INSERT OR REPLACE INTO stu VALUES(?,?,?,?)',r[1],r[2],JSON.stringify(st),r[4])}else s.exec('INSERT OR REPLACE INTO obj(id,kind,v) VALUES(?,?,?)',r[1],r[2],r[3])}s.exec('DROP TABLE bak');s.exec("DELETE FROM sess WHERE sid<>'admin'")});
  this.load();this.ver=Date.now();return{ok:1,stu:this.stu.size,banks:this.banks.size}}
 /* 清空重置。mode：year 新學年（留題庫、教師、設定）、term 新學期（再留學生帳號、分組和班級）、all 全部清空。管理者密碼都會留著 */
 reset(mode){const s=this.sql,m=this.meta,clear={total:0,boss:300,tcls:[],photo:[]};this.ctx.storage.transactionSync(()=>{s.exec('DROP TABLE IF EXISTS bak');
   if(mode=='all'){s.exec('DELETE FROM stu');s.exec('DELETE FROM obj');s.exec("DELETE FROM sess WHERE sid<>'admin'");s.exec("INSERT OR REPLACE INTO kv VALUES('meta',?)",JSON.stringify({t:m.t}));return}
   s.exec("DELETE FROM obj WHERE kind IN('task','arena','rep','note')");s.exec("DELETE FROM sess WHERE sid<>'admin' AND sid NOT LIKE 'T%'");s.exec("INSERT OR REPLACE INTO kv VALUES('meta',?)",JSON.stringify({...m,...clear}));
   if(mode=='term'){for(const u of this.stu.values())s.exec('UPDATE stu SET info=?,st=?,rec=? WHERE id=?',JSON.stringify({...u.info,nick:''}),JSON.stringify(newState()),JSON.stringify(newRec()),u.id);return}
   s.exec('DELETE FROM stu');s.exec("DELETE FROM obj WHERE kind='cls'");
   /* 原本只給班級或個別學生的題庫：對象已經不在了，先下架，老師再重新設定 */
   for(const k of this.banks.values())if(k.to&&(k.to.c.length||k.to.u.length)){const v={...k};if(k.to.g.length)v.to={g:k.to.g,c:[],u:[]};else{delete v.to;v.off=1}this.put('bank',v)}});
  this.fails.clear();this.load();this.ver=Date.now();return{ok:1,stu:this.stu.size,banks:this.banks.size,teas:this.teas.size}}
 drop(k){this.sql.exec('DELETE FROM obj WHERE id=?',k)}
 C(){return{banks:this.banks,tasks:this.tasks,cMon:this.cMon,cItem:this.cItem,classes:this.classes,meta:this.meta}}
 saveMeta(){this.sql.exec("INSERT OR REPLACE INTO kv VALUES('meta',?)",JSON.stringify(this.meta))}
 /* 還原或重置後，還沒處理完的舊要求不能把舊資料寫回來 */
 saveStu(u){if(this.stu.get(u.id)!==u)return;this.sql.exec('INSERT OR REPLACE INTO stu VALUES(?,?,?,?)',u.id,JSON.stringify(u.info),JSON.stringify(u.st),JSON.stringify(u.rec))}
 lock(k,max,ms){const f=this.fails.get(k);if(f&&f.until>Date.now())fail(`試太多次了，請等 ${Math.ceil((f.until-Date.now())/1000)} 秒再試`,429);return{bad:()=>{const n=(f?.n||0)+1,over=n%max==0;this.fails.set(k,{n,until:over?Date.now()+Math.min(6e5,ms*2**(n/max-1)):0});if(this.fails.size>5000)this.fails.clear()},ok:()=>this.fails.delete(k)}}
 async login(sid,name,hours,https){const t=rnd(24),h=await sha(t),exp=Date.now()+hours*36e5;for(const[k,v]of this.sess)if(v.exp<Date.now()){this.sess.delete(k);this.sql.exec('DELETE FROM sess WHERE h=?',k)}
  this.sess.set(h,{h,sid,exp});this.sql.exec('INSERT INTO sess VALUES(?,?,?)',h,sid,exp);return{'Set-Cookie':`${name}=${t}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${hours*3600}${https?'; Secure':''}`}}
 kick(sid,keep){for(const[k,v]of this.sess)if(v.sid==sid&&k!=keep){this.sess.delete(k);this.sql.exec('DELETE FROM sess WHERE h=?',k)}}
 async who(q,name){const t=(q.headers.get('Cookie')||'').split(/;\s*/).find(x=>x.startsWith(name+'='))?.slice(name.length+1);if(!t)return null;const h=await sha(t),s=this.sess.get(h);return s&&s.exp>Date.now()?s:null}
 async fetch(q){try{return await this.go(q)}finally{this.use.hit()}}
 async go(q){const url=new URL(q.url),p=url.pathname.slice(5);try{
  if(p.startsWith('img/')){const k=p.slice(4),d=this.img.get(k)||(/^p[a-z0-9]{6,40}$/.test(k)?[...this.sql.exec("SELECT v FROM obj WHERE id=? AND kind='pic'",k)][0]?.v:''),m=d&&/^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(d);if(!m)return new Response('',{status:404});return new Response(Uint8Array.from(atob(m[2]),c=>c.charCodeAt()),{headers:{'Content-Type':m[1],'Cache-Control':'public, max-age=31536000, immutable','X-Content-Type-Options':'nosniff'}})}
  if(q.method!='POST'||!(q.headers.get('Content-Type')||'').startsWith('application/json'))fail('不支援的要求',405);
  const o=q.headers.get('Origin');if(o&&new URL(o).host!=url.host)fail('不支援的要求',403);
  if(+(q.headers.get('Content-Length')||0)>2e6)fail('資料太大了',413);
  const b=await q.json().catch(()=>null);if(!b||typeof b!='object')fail('資料格式不對');
  const r=p.startsWith('t/')?await this.teacher(p.slice(2),b,q,url.protocol=='https:'):await this.student(p,b,q,url.protocol=='https:');
  return r instanceof Response?r:json(r)}catch(e){if(!e.user)console.error(e.stack);return json({err:e.user?e.message:'伺服器出了一點問題，請再試一次'},{},e.user?e.code:500)}}

 /* 開放時間：meta.hr={a:開始,b:結束}，都是「07:00」這種格式，用臺灣時間 */
 shut(){const h=this.meta.hr;if(!h)return'';const t=new Date(Date.now()+288e5).toISOString().slice(11,16),open=h.a<h.b?t>=h.a&&t<h.b:t>=h.a||t<h.b;return open?'':`怪獸們在睡覺了。每天 ${h.a} 到 ${h.b} 開放，到時候再來玩吧！`}
 async student(p,b,q,https){const C=this.C(),zz=p=='logout'||p=='free'||p=='land'?'':this.shut(),open=u=>{if(zz&&!TM.classEnd(this,u))fail(zz,423)};if(zz&&!TM.anyClass(this))fail(zz,423);if(p=='free')return{free:!!this.meta.free,shut:TM.anyClass(this)?'':this.shut()};
  if(p=='login'){const a=String(b.acc||'').trim().toLowerCase(),L=this.lock('s'+a,8,6e4),u=[...this.stu.values()].find(u=>u.info.acc==a),h=await hash(String(b.pw||'').trim().toLowerCase(),u?.info.salt||'x');if(!u||!same(h,u.info.hash)&&!R.isFree(this.meta.free,u.info.g)){L.bad();fail('帳號或密碼不對，請再試一次',403)}if(u.info.off)fail('這個帳號目前停用，請找老師',403);L.ok();open(u);return json(this.me(u),await this.login(u.id,'mi_s',12,https))}
  const s=await this.who(q,'mi_s'),u=s&&this.stu.get(s.sid);
  if(p=='logout'){if(s){this.sess.delete(s.h);this.sql.exec('DELETE FROM sess WHERE h=?',s.h)}return json({ok:1},{'Set-Cookie':'mi_s=; Path=/; Max-Age=0'})}
  if(!u||u.info.off)fail('請先登入',401);open(u);const st=u.st,done=x=>{this.saveStu(u);return x};
  if(p=='tick'){if(TM.spend(this,u,b))this.saveStu(u);return{tm:TM.view(this,u)}}
  if(p=='me')return this.me(u);
  if(['start','tw/start'].includes(p))TM.gate(this,u);if(['answer','tw/ans','tw/help'].includes(p))TM.gate(this,u,120);
  if(p=='nick'){const n=clean(b.nick),e=nickBad(n,this.meta.words,u.info.label);if(e)fail(e);if([...this.stu.values()].some(x=>x!=u&&(x.info.nick||'').toLowerCase()==n.toLowerCase()))fail('這個暱稱已經有人用了，換一個吧');u.info.nick=n;if(b.starter&&!st.partner)choose(u,b.starter);this.ver++;return done(this.me(u))}
  if(p=='pw'){const L=this.lock('p'+u.id,8,6e4);if(!same(await hash(String(b.old||'').trim().toLowerCase(),u.info.salt),u.info.hash)){L.bad();fail('現在的密碼不對')}const n=String(b.pw||'').trim(),e=pwBad(n);if(e)fail(e);u.info.salt=rnd();u.info.hash=await hash(n.toLowerCase(),u.info.salt);this.kick(u.id,s.h);return done({ok:1})}
  if(!u.info.nick||!st.partner)fail('請先取暱稱並選夥伴');
  if(p=='ph')return{ph:photoEnd(C,u)};
  if(p=='world'){const m={ph:photoEnd(C,u),tm:TM.view(this,u),total:this.meta.total,boss:this.meta.boss};m.ar=live(this).filter(A=>canArena(this,A,u)).map(A=>brief(this,A,u));m.notes=this.notesFor(u);m.v=this.ver;return b.v==this.ver?m:{...m,list:[...this.stu.values()].filter(x=>x.info.nick&&x.st.partner&&!x.info.off).map(pub)}}
  if(p.startsWith('ar/')){const A=this.arenas.get(String(b.id));if(!A)fail('這一場已經關閉了',404);tick(this,A);
   if(p=='ar/get')return see(this,A,u,b.k!==u.st.ar?.k);
   if(p=='ar/join'){const a=u.st.ar&&this.arenas.get(u.st.ar.id);if(a&&a!=A&&a.st=='on')fail('你還在另一場戰鬥裡');arJoin(this,A,u);return done(see(this,A,u))}
   if(p=='ar/leave'){if(A.st=='wait'&&st.ar?.id==A.id)st.ar=null;return done({ok:1})}
   if(p=='ar/ans'){const l=R.lvOf(st.xp).l,r=hit(this,A,u,{k:b.k,a:b.a});if(R.lvOf(st.xp).l!=l)this.ver++;this.saveStu(u);this.saveMeta();tick(this,A);return{...r,s:see(this,A,u)}}}
  /* 學生回報題目有問題：只能選固定的原因，一天最多 10 題 */
  if(p=='flag'){const k=String(b.k),w=+b.w,d=R.ymd();if(!Object.hasOwn(u.rec.q,k)||!findQ(C,k)||![0,1,2,3].includes(w))fail('找不到這一題');const f=st.fl?.d==d?st.fl:(st.fl={d,n:0}),i='r'+k,r=this.reps.get(i)||{id:i,k,w:[0,0,0,0],who:[]};if(r.who.includes(u.id))return{ok:1};if(f.n>=10)fail('今天已經回報 10 題了，謝謝你');f.n++;r.who.push(u.id);r.w[w]++;r.t=Date.now();this.reps.set(i,r);this.put('rep',r);return done({ok:1})}
  if(p.startsWith('tw/')){if(p=='tw/get')return{tw:TW.brief(u),mates:TW.mates(this,u)};if(p=='tw/start')return done(TW.start(C,u));if(p=='tw/help')return done(TW.help(C,u,b));if(p=='tw/ans'){const l=R.lvOf(st.xp).l,r=TW.answer(C,u,{id:String(b.id||'').slice(0,20),i:b.i,a:b.a});if(R.lvOf(st.xp).l!=l)this.ver++;this.saveMeta();return done(r)}}
  if(p=='start')return done(start(C,u,b));
  if(p=='stop'){const e=stop(C,u);this.ver++;return done({end:e,me:this.me(u)})}
  if(p=='quit'){if(st.run?.brush)stop(C,u);else hold(u);st.run=null;return done(this.me(u))}
  if(p=='answer'){const l=R.lvOf(st.xp).l,n=Object.keys(st.mons).length,x=answer(C,u,{id:b.id,i:b.i,a:b.a});if(R.lvOf(st.xp).l!=l||Object.keys(st.mons).length!=n)this.ver++;this.saveMeta();return done(x.end?{...x,me:this.me(u)}:x)}
  if(p=='gift'){const n=gift(C,u,String(b.id));if(n.length)this.ver++;return done({inv:st.inv,pend:st.pend,box:(st.box||[]).length,done:n,sets:st.sets,want:st.want||'',tt:st.tt||'',ti:title(st)})}
  /* 送貼圖：固定 8 種圖案，不能打字。同一位同學一天一張，一天最多送 10 張 */
  if(p=='stk'){const v=this.stu.get(String(b.to)),d=R.ymd(),k=st.sk?.d==d?st.sk:(st.sk={d,to:[]}),s=+b.s;if(!v||v==u||v.info.off||!v.info.nick||!v.st.partner)fail('找不到這位同學');if(!Number.isInteger(s)||s<0||s>7)fail('沒有這張貼圖');if(k.to.includes(v.id))fail('今天已經送過這位同學了');if(k.to.length>=10)fail('今天送了 10 張，明天再送吧');
   k.to.push(v.id);st.skn=(st.skn||0)+1;v.st.gb=[...(v.st.gb||[]),{u:u.id,s,d:Number(d.slice(5,7))+'/'+Number(d.slice(8)),w:1}].slice(-30);v.st.gbt=(v.st.gbt||0)+1;this.saveStu(v);return done({sk:k.to})}
  if(p=='stk/seen'){for(const g of st.gb||[])delete g.w;return done({ok:1})}
  if(p=='grp/claim'){const g=this.gw(u);if(g.got)fail('這週已經領過了');if(g.sum<g.goal||g.me<5)fail('還沒達成目標');st.gw=week()[0];st.gwn=(st.gwn||0)+1;addBox(st,2);nextBox(C,u);return done(this.me(u))}
  if(p=='hatch'){const m=hatch(C,u);this.ver++;return done({m,me:this.me(u)})}
  if(p=='sets'){setPick(u,b);this.ver++;return done({want:st.want||'',tt:st.tt||'',ti:title(st)})}
  if(p=='land'){setLand(C,u,b.land,b.n);this.ver++;return done({ok:1,ask:askers(C,u)})}
  if(p=='guard'){setGuard(u,b.id);this.ver++;return done({guard:st.guard})}
  if(p=='partner'){if(!Object.hasOwn(st.mons,b.id))fail('還沒有這隻怪獸');st.partner=b.id;this.ver++;return done({ok:1})}
  fail('沒有這個功能',404)}

 async tpw(pw){const e=this.env.TEACHER_PW||'';if(!e)fail('網站還沒有設定教師密碼，請重新執行部署工具',503);const m=this.meta.t,eh=await sha('env'+e);return m&&m.eh==eh?same(await hash(pw,m.salt),m.hash):same(await sha(pw),await sha(e))}
 async teacher(p,b,q,https){
  if(p=='login'){const a=String(b.acc||'').trim().toLowerCase(),pw=String(b.pw||''),L=this.lock('t'+a,6,2e4),t=[...this.teas.values()].find(t=>t.acc==a),ok=a=='admin'?await this.tpw(pw):same(await hash(pw,t?.salt||'x'),t?.hash||'-');if(!ok){L.bad();fail('帳號或密碼不對',403)}if(t?.off)fail('這個帳號目前停用，請找管理者',403);L.ok();return json({ok:1},await this.login(a=='admin'?'admin':'T'+t.id,'mi_t',10,https))}
  const s=await this.who(q,'mi_t');if(p=='logout'){if(s){this.sess.delete(s.h);this.sql.exec('DELETE FROM sess WHERE h=?',s.h)}return json({ok:1},{'Set-Cookie':'mi_t=; Path=/; Max-Age=0'})}
  const adm=s?.sid=='admin',me=adm?{id:'admin',acc:'admin',n:'管理者'}:s?.sid[0]=='T'&&this.teas.get(s.sid.slice(1));if(!me||me.off)fail('請先登入',401);
  const str=(v,n)=>String(v??'').trim().slice(0,n),isIn=(v,a,m)=>a.includes(v)?v:fail(m),id=()=>Date.now().toString(36)+rnd(3),gone=k=>this.sql.exec('DELETE FROM obj WHERE id=?',k),only=()=>adm||fail('只有管理者可以做這件事',403);
  const myCls=[...this.classes.values()].filter(c=>adm||c.own==me.id),owns=(o,m)=>adm||o.own==me.id||fail(m,403),tName=i=>i=='admin'?'管理者':this.teas.get(i)?.n||'範例';
  /* 小校共用：每位教師都能直接用全校的分組（預設班級），也看得到全校學生的答題紀錄。班級是自己另外組的 */
  if(p=='data')return{me:{id:me.id,acc:me.acc,n:me.n,adm},roster:[...this.stu.values()].map(u=>({id:u.id,acc:u.info.acc,g:u.info.g,label:u.info.label,nick:u.info.nick||'',off:!!u.info.off})),stu:[...this.stu.values()].map(u=>({id:u.id,xp:u.st.xp,nm:Object.keys(u.st.mons).length,partner:u.st.partner,pe:u.st.mons[u.st.partner]||0,tm:(({q,i})=>({q,i}))(TM.used(u)),rec:u.rec})),
   classes:myCls.map(c=>({...c,on:tName(c.own)})),banks:[...this.banks.values()].map(k=>({...k,on:tName(k.own),ed:adm||k.own==me.id})),tasks:this.tasks.filter(t=>adm||t.own==me.id||!t.cid||myCls.some(c=>c.id==t.cid)).map(t=>({...t,on:tName(t.own)})),cMon:this.cMon,cItem:this.cItem,arenas:(live(this),[...this.arenas.values()]).filter(A=>adm||A.own==me.id).sort((a,b)=>b.t0-a.t0).map(A=>({id:A.id,by:A.by,own:A.own,st:A.st,win:A.win,m:A.m,nk:A.nk,at:A.at,t0:A.t0,n:A.rank?A.rank.length:inside(this,A).length,sum:A.sum,goal:A.goal,mode:A.mode})),free:this.meta.free||null,hr:this.meta.hr||null,lim:TM.lim(this),tcls:(this.meta.tcls||[]).filter(x=>x.end>Date.now()&&(adm||x.own==me.id||x.w[0]!='c')),photo:(this.meta.photo||[]).filter(x=>x.end>Date.now()&&(adm||x.own==me.id||x.w[0]!='c')),notes:[...this.notes.values()].filter(n=>n.end>Date.now()&&(adm||n.own==me.id||!n.c||n.c[0]=='g')),reps:[...this.reps.values()].filter(r=>{const k=this.banks.get(r.k.split(':')[0]);return k&&findQ(this.C(),r.k)&&(adm||k.own==me.id)}).map(({who,...r})=>({...r,n:who.length})),groups:this.meta.groups,total:this.meta.total,boss:this.meta.boss,...(adm?{use:this.use.top(),words:this.meta.words,teas:[...this.teas.values()].map(({salt,hash,...t})=>t)}:{})};
  if(p=='rep/del'){const L=Array.isArray(b.ids)?b.ids:[];this.delReps(r=>L.includes(r.id)&&(adm||this.banks.get(r.k.split(':')[0])?.own==me.id));return{ok:1}}
  /* 小島合照：只開放功能，照片都留在學生的平板裡，這裡不收照片 */
  const aimW=(L)=>{const w=String(b.w||'');if(w[0]=='c'?!myCls.some(c=>'c:'+c.id==w):!w&&!adm)fail(w?'這不是您的班級':'只有管理者可以開放給全校',403);if(w&&!/^[cg]:/.test(w))fail('資料格式不對');if(w[0]=='g'&&!this.meta.groups.includes(w.slice(2)))fail('找不到這個分組');L=(L||[]).filter(x=>x.end>Date.now());const old=L.find(x=>x.w==w&&(adm||x.own==me.id));L=L.filter(x=>x!=old);if(L.length>=60)fail('開放的項目太多了，請先關閉一些');return{w,L,old}},shutX=k=>{const x=(this.meta[k]||[]).find(x=>x.id==b.id)||fail('已經關閉了');owns(x,'這不是您開放的');this.meta[k]=this.meta[k].filter(y=>y!=x);this.saveMeta();return{ok:1}};
  if(p=='photo/open'){const{w,L}=aimW(this.meta.photo),d=[1,3,7,14,30].includes(+b.days)?+b.days:7;this.meta.photo=[...L,{id:'f'+id(),w,own:me.id,by:me.n,end:Date.now()+d*864e5}];this.saveMeta();return{ok:1}}
  if(p=='photo/shut')return shutX('photo');
  /* 上課開放：每次 10 或 20 分鐘，不限次數；還沒結束時再按一次，就接著延長 */
  if(p=='time/open'){const{w,L,old}=aimW(this.meta.tcls),m=+b.min==20?20:10,end=Math.max(Date.now(),old?.end||0)+m*6e4;this.meta.tcls=[...L,{id:'k'+id(),w,own:old?.own||me.id,by:old?.by||me.n,end}];this.saveMeta();return{ok:1,end}}
  if(p=='time/shut')return shutX('tcls');
  if(p=='time/lim'){only();const n=v=>[0,10,15,20,30,45,60,90,120].includes(+v)?+v:fail('請選每天的時間');this.meta.lim={q:n(b.q),i:n(b.i)};this.saveMeta();return{ok:1}}
  if(p=='note/save'){const t=str(b.t,120).replace(/\s+/g,' ')||fail('請輸入公告內容'),d=+b.days;const nc=String(b.c||''),ng=nc.startsWith('g:');if(ng?!this.meta.groups.includes(nc.slice(2)):nc?!myCls.some(c=>c.id==nc):!adm)fail(ng?'找不到這個分組':nc?'這不是您的班級':'只有管理者可以對全校公告',403);if([...this.notes.values()].filter(n=>n.end>Date.now()&&n.own==me.id).length>=5)fail('同時最多 5 則公告，請先刪掉舊的');for(const n of[...this.notes.values()])if(n.end<Date.now()){this.notes.delete(n.id);gone(n.id)}
   const n={id:'n'+id(),own:me.id,by:me.n,t,c:nc,end:Date.now()+Math.max(1,Math.min(60,d||7))*864e5};this.notes.set(n.id,n);this.put('note',n);return{id:n.id}}
  if(p=='note/del'){const n=this.notes.get(b.id)||fail('找不到這則公告');owns(n,'這不是您的公告');this.notes.delete(n.id);gone(n.id);return{ok:1}}
  if(p=='bak/get'){only();return this.bakGet(b.at)}
  if(p=='bak/put'){only();return this.bakPut(b)}
  if(p=='use'){only();return this.use.view()}
  if(p=='reset'){only();const m=isIn(b.mode,['year','term','all'],'請選重置的方式');if(b.word!=='重置')fail('請輸入「重置」兩個字');const L=this.lock('reset',5,6e4);if(!await this.tpw(String(b.pw||''))){L.bad();fail('管理者密碼不對，沒有重置',403)}L.ok();return this.reset(m)}
  if(p=='stu/pws'){const L=(Array.isArray(b.list)?b.list:[]).slice(0,20).map(y=>{const u=this.stu.get(y?.id)||fail('找不到這位學生'),pw=str(y.pw,30),e=pwBad(pw);if(e)fail(e);return[u,pw]});for(const[u,pw]of L){u.info.salt=rnd();u.info.hash=await hash(pw.toLowerCase(),u.info.salt);this.kick(u.id);this.fails.delete('s'+u.info.acc);this.saveStu(u)}return{ok:1}}
  if(p=='stu/bulk'){only();const L=[...new Set(Array.isArray(b.ids)?b.ids:[])].map(i=>this.stu.get(i)).filter(Boolean);if(!L.length)fail('請先勾選學生');for(const u of L)if(b.act=='del')this.delStu(u);else{u.info.off=b.act=='off';if(u.info.off)this.kick(u.id);this.saveStu(u)}this.ver++;return{n:L.length}}
  if(p=='task/edit'){const t=this.tasks.find(t=>t.id==b.id)||fail('找不到這個任務');owns(t,'這不是您派的任務');if(!/^\d{4}-\d\d-\d\d$/.test(b.due||''))fail('請選截止日');t.due=b.due;this.put('task',t);return{ok:1}}
  if(p=='tea/add'){only();const L=Array.isArray(b.list)?b.list.slice(0,60):[],err=[],ok=[];for(const[i,x]of L.entries()){const acc=str(x.acc,30).toLowerCase(),pw=str(x.pw,60),e=accBad(acc)||(pw.length<6?'教師密碼至少 6 個字':'')||(acc=='admin'||[...this.teas.values()].some(t=>t.acc==acc)?`帳號 ${acc} 已經有人用了`:'');if(e){err.push({i,e});continue}const salt=rnd(),t={id:'e'+id(),acc,n:str(x.n,20)||acc,salt,hash:await hash(pw,salt)};this.teas.set(t.id,t);this.put('tea',t);ok.push({i,acc,pw})}return{ok,err}}
  if(p=='tea/edit'){only();const t=this.teas.get(b.id)||fail('找不到這位教師');if(b.n!=null)t.n=str(b.n,20)||t.acc;if(b.pw){if(str(b.pw,60).length<6)fail('教師密碼至少 6 個字');t.salt=rnd();t.hash=await hash(str(b.pw,60),t.salt);this.kick('T'+t.id);this.fails.delete('t'+t.acc)}if(b.off!=null){if(b.off){t.off=1;this.kick('T'+t.id)}else delete t.off}this.put('tea',t);return{ok:1}}
  if(p=='tea/del'){only();const t=this.teas.get(b.id)||fail('找不到這位教師');for(const c of this.classes.values())if(c.own==t.id){c.own='admin';this.put('cls',c)}for(const k of[...this.banks.values(),...this.tasks])if(k.own==t.id){k.own='admin';this.put(k.qs?'bank':'task',k)}for(const n of[...this.notes.values()])if(n.own==t.id){this.notes.delete(n.id);gone(n.id)}this.teas.delete(t.id);gone(t.id);this.kick('T'+t.id);return{ok:1}}
  if(p=='cls/save'){const old=b.id&&(this.classes.get(b.id)||fail('找不到這個班級'));if(old)owns(old,'這不是您的班級');const ids=[...new Set(Array.isArray(b.ids)?b.ids:[])].filter(i=>this.stu.has(i));if(!ids.length)fail('請至少選一位學生');const c={id:old?old.id:'k'+id(),n:str(b.n,20)||fail('請輸入班級名稱'),own:old?old.own:me.id,ids};if(adm&&b.own&&(b.own=='admin'||this.teas.has(b.own)))c.own=b.own;this.classes.set(c.id,c);this.put('cls',c);return{id:c.id}}
  if(p=='cls/del'){const c=this.classes.get(b.id)||fail('找不到這個班級');owns(c,'這不是您的班級');for(const k of['photo','tcls'])if(this.meta[k]?.some(x=>x.w=='c:'+c.id)){this.meta[k]=this.meta[k].filter(x=>x.w!='c:'+c.id);this.saveMeta()}for(const n of[...this.notes.values()])if(n.c==c.id){this.notes.delete(n.id);gone(n.id)}this.classes.delete(c.id);gone(c.id);for(const k of this.banks.values())if(k.to?.c.includes(c.id)){k.to.c=k.to.c.filter(i=>i!=c.id);this.put('bank',k)}for(const A of this.arenas.values())if(A.who?.c==c.id&&A.st=='wait')arClose(this,A);for(const t of this.tasks.filter(t=>t.cid==c.id))gone(t.id);this.tasks=this.tasks.filter(t=>t.cid!=c.id);return{ok:1}}
  if(p=='stu/add'){only();const L=Array.isArray(b.list)?b.list.slice(0,60):[],err=[],ok=[],have=new Set([...this.stu.values()].map(u=>u.info.acc));
   for(const[i,x]of L.entries()){const acc=str(x.acc,30).toLowerCase(),pw=str(x.pw,30),g=str(x.g,20),e=R.grpBad(g)||(!this.meta.groups.includes(g)&&this.meta.groups.length>=40?'分組最多 40 個':'')||accBad(acc)||pwBad(pw)||(have.has(acc)?`帳號 ${acc} 已經有人用了`:'');if(e){err.push({i,e});continue}have.add(acc);if(!this.meta.groups.includes(g)){this.meta.groups.push(g);this.saveMeta()}const salt=rnd(),u={id:'u'+id(),info:{acc,g,label:str(x.label,20),nick:'',salt,hash:await hash(pw.toLowerCase(),salt)},st:newState(),rec:newRec()};this.stu.set(u.id,u);this.saveStu(u);ok.push({i,id:u.id,acc,pw})}return{ok,err}}
  /* 分組名單：list 是照順序的 {old 原名, n 新名}。沒列出來的就是刪除，裡面還有學生就不能刪 */
  if(p=='grp/save'){only();const L=(Array.isArray(b.list)?b.list:[]).slice(0,41).map(x=>({old:x.old?String(x.old):'',n:str(x.n,20)})),now=this.meta.groups;if(!L.length)fail('至少要有一個分組');if(L.length>40)fail('分組最多 40 個');for(const x of L){const e=R.grpBad(x.n);if(e)fail(e);if(x.old&&!now.includes(x.old))fail('分組剛剛被改過，請重新整理')}
   if(new Set(L.map(x=>x.n)).size!=L.length)fail('分組名稱不能重複');const kept=L.map(x=>x.old).filter(Boolean),cut=now.filter(g=>!kept.includes(g)),busy=cut.find(g=>[...this.stu.values()].some(u=>u.info.g==g));if(new Set(kept).size!=kept.length)fail('資料格式不對');if(busy)fail(`「${busy}」裡還有學生，請先把學生移到別的分組`);
   const M=new Map(L.filter(x=>x.old&&x.old!=x.n).map(x=>[x.old,x.n])),to=g=>M.get(g)||g;
   for(const u of this.stu.values())if(M.has(u.info.g)){u.info.g=to(u.info.g);this.saveStu(u)}
   for(const k of this.banks.values())if(k.to?.g.some(g=>M.has(g)||cut.includes(g))){k.to.g=k.to.g.filter(g=>!cut.includes(g)).map(to);this.put('bank',k)}
   for(const t of this.tasks)if(cut.includes(t.who)){t.who='已刪除的分組';this.put('task',t)}else if(M.has(t.who)){t.who=to(t.who);this.put('task',t)}
   for(const A of this.arenas.values())if(A.who?.g&&A.st!='end'){if(cut.includes(A.who.g))A.who=null;else A.who.g=to(A.who.g);this.put('arena',A)}
   if(Array.isArray(this.meta.free)){this.meta.free=this.meta.free.filter(g=>!cut.includes(g)).map(to);if(!this.meta.free.length)this.meta.free=null}
   for(const k of['photo','tcls'])if(this.meta[k])this.meta[k]=this.meta[k].filter(x=>!cut.includes(x.w.slice(2))||x.w[0]!='g').map(x=>x.w[0]=='g'?{...x,w:'g:'+to(x.w.slice(2))}:x);
   for(const n of[...this.notes.values()])if(n.c?.[0]=='g'){const g=n.c.slice(2);if(cut.includes(g)){this.notes.delete(n.id);gone(n.id)}else if(M.has(g)){n.c='g:'+to(g);this.put('note',n)}}
   this.meta.groups=L.map(x=>x.n);this.saveMeta();this.ver++;return{ok:1}}
  /* 免密碼登入：'*' 全部學生、分組名單、或 null 關閉 */
  if(p=='free'){only();const g=Array.isArray(b.free)?[...new Set(b.free)].filter(x=>this.meta.groups.includes(x)):null;this.meta.free=b.free=='*'?'*':g?.length?g:null;this.saveMeta();return{free:this.meta.free}}
  if(p.startsWith('ar/')){const sees=()=>true;
   const who=w=>!w?null:w.c?(myCls.some(c=>c.id==w.c)?{c:w.c}:fail('這不是您的班級')):{g:isIn(w.g,this.meta.groups,'沒有這個分組')};
   if(p=='ar/open'){const now=live(this).find(A=>A.own==me.id);if(now)fail('您已經開了一場，請先結束或關閉');const A={id:'a'+id(),own:me.id,by:me.n,...conf(b,this.banks),who:who(b.who),...newMon(this),st:'wait',t0:Date.now()};if(!pool(this,A).keys.length)fail('選的題庫裡沒有題目');this.arenas.set(A.id,A);this.put('arena',A);return arAdmin(this,A,sees)}
   const A=this.arenas.get(b.id)||fail('這一場已經關閉了',404);owns(A,'這不是您開的鬥場');tick(this,A);const wait=()=>A.st=='wait'||fail('已經開戰了，不能再改');
   if(p=='ar/get')return arAdmin(this,A,sees);
   if(p=='ar/set'){wait();Object.assign(A,conf(b,this.banks),{who:who(b.who)});for(const u of inside(this,A))if(!canArena(this,A,u)){u.st.ar=null;this.saveStu(u)}this.put('arena',A)}
   else if(p=='ar/mon'){wait();Object.assign(A,newMon(this));this.put('arena',A)}
   else if(p=='ar/kick'){wait();const u=this.stu.get(b.u);if(u?.st.ar?.id==A.id){u.st.ar=null;this.saveStu(u)}}
   else if(p=='ar/start')arBegin(this,A);
   else if(p=='ar/stop'){if(A.st=='on')arEnd(this,A,false)}
   else if(p=='ar/close'){if(A.st=='on')fail('請先結束戰鬥');arClose(this,A);return{ok:1}}
   else fail('沒有這個功能',404);
   return arAdmin(this,A,sees)}
  if(p=='grp/move'){only();const g=isIn(b.g,this.meta.groups,'沒有這個分組'),L=[...new Set(Array.isArray(b.ids)?b.ids:[])].map(i=>this.stu.get(i)).filter(Boolean);if(!L.length)fail('請先勾選學生');for(const u of L)if(u.info.g!=g){u.info.g=g;this.saveStu(u)}this.ver++;return{n:L.length}}
  if(p=='stu/edit'||p=='stu/del'){const u=this.stu.get(b.id)||fail('找不到這位學生');if(!adm&&p=='stu/del')fail('只有管理者可以刪除學生',403);this.ver++;
   if(p=='stu/del'){this.delStu(u);return{ok:1}}
   if(!adm){delete b.g;delete b.label;delete b.off}if(b.g!=null)u.info.g=isIn(b.g,this.meta.groups,'沒有這個分組');if(b.label!=null)u.info.label=str(b.label,20);if(b.clearNick){u.info.nick=''}
   if(b.off!=null){u.info.off=!!b.off;if(b.off)this.kick(u.id)}if(b.pw){const e=pwBad(str(b.pw,30));if(e)fail(e);u.info.salt=rnd();u.info.hash=await hash(str(b.pw,30).toLowerCase(),u.info.salt);this.kick(u.id);this.fails.delete('s'+u.info.acc)}this.saveStu(u);return{ok:1}}
  /* 對象：null 是全校。教師只能選自己的班級，別人先設好的班級會保留 */
  const aim=(t,old)=>{if(t==null)return null;const A=(k,f)=>[...new Set(Array.isArray(t[k])?t[k]:[])].filter(f).slice(0,500),keep=(old?.c||[]).filter(i=>this.classes.has(i)&&!myCls.some(c=>c.id==i)),r={g:A('g',g=>this.meta.groups.includes(g)),c:[...A('c',i=>myCls.some(c=>c.id==i)),...keep],u:A('u',i=>this.stu.has(i))};if(!r.g.length&&!r.c.length&&!r.u.length)fail('請至少選一個對象');return r};
  if(p=='pic/add'){const d=b.img;if(typeof d!='string'||d.length>6e5||!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(d))fail('圖片格式不對，或檔案太大');const k='p'+Date.now().toString(36)+rnd(6);this.sql.exec('INSERT INTO obj(id,kind,v) VALUES(?,?,?)',k,'pic',d);return{id:k}}
  if(p=='bank/copy'){const k=this.banks.get(b.id)||fail('找不到這份題庫'),v={id:'b'+id(),s:k.s,g:k.g,n:(k.n+'（複製）').slice(0,30),qs:k.qs.map(q=>({...q,id:'q'+rnd(4)})),off:1,own:me.id,...(k.pick?{pick:k.pick}:{})};this.put('bank',v);this.banks.set(v.id,v);return{id:v.id}}
  if(p=='bank/del'){const L=[...new Set(Array.isArray(b.ids)?b.ids:[])].map(i=>this.banks.get(i)||fail('找不到這份題庫'));if(!L.length)fail('請先選題庫');L.forEach(k=>owns(k,'只能刪除自己建立的題庫'));for(const k of L){this.banks.delete(k.id);gone(k.id);for(const t of this.tasks.filter(t=>t.b==k.id))gone(t.id);this.tasks=this.tasks.filter(t=>t.b!=k.id);this.delReps(r=>r.k.startsWith(k.id+':'))}this.prunePics(()=>L.some(k=>k.qs.some(q=>q.img)));return{ok:1}}
  if(p=='bank/save'){const r=Array.isArray(b.qs)?{er:[],qs:b.qs.slice(0,501).map((x,i)=>{const[q,e]=R.fixQ(x);if(e)fail(`第 ${i+1} 題：${e}`);return{...q,id:x.id}})}:parse(str(b.text,3e5));if(!r.qs.length)fail('沒有讀到題目');for(const q of r.qs)if(q.img&&!this.hasPic(q.img))delete q.img;if(r.qs.length>500)fail('一份題庫最多 500 題');const old=b.id&&this.banks.get(b.id);if(b.id&&!old)fail('找不到這份題庫');if(old)owns(old,'這不是您建立的題庫');const left=old?old.qs.slice():[],v={id:old?old.id:'b'+id(),s:isIn(b.s,SUBJ,'科目不對'),g:isIn(b.g,GR,'年級不對'),n:str(b.n,30)||'新題庫',qs:r.qs.map(q=>{let i=q.id?left.findIndex(o=>o.id==q.id):-1;if(i<0)i=left.findIndex(o=>o.q==q.q&&o.t==q.t);return{...q,id:i<0?'q'+rnd(4):left.splice(i,1)[0].id}})};if(old){for(const k of['off','to','end','pick'])if(old[k])v[k]=old[k]}else{const to=aim(b.to,null);if(to)v.to=to}v.own=old?old.own:me.id;this.put('bank',v);this.banks.set(v.id,v);const cut=old?old.qs.map(q=>q.img).filter(i=>i&&!v.qs.some(q=>q.img==i)):[];if(cut.length)this.prunePics(i=>cut.includes(i));return{id:v.id,n:v.qs.length,err:r.er}}
  /* 一次可以改好幾份：to 對象、end 自動下架時間、off 手動下架。全部檢查過才寫入 */
  if(p=='bank/set'){const L=[...new Set(Array.isArray(b.ids)?b.ids:[])].slice(0,300).map(i=>this.banks.get(i)||fail('找不到這份題庫'));if(!L.length)fail('請先選題庫');L.forEach(v=>owns(v,'只能修改自己建立的題庫'));let end;if('end'in b){end=b.end?Math.floor(+b.end):0;if(b.end&&!(end>Date.now()&&end<Date.now()+5*365*864e5))fail('下架時間要在現在之後')}let pk;if('pick'in b){pk=Math.floor(+b.pick||0);if(pk<0||pk>500)fail('抽題數要在 1 到 500 之間')}
   const N=L.map(v=>{const x={...v};if('to'in b){const t=aim(b.to,v.to);if(t)x.to=t;else delete x.to}if(end!=null){if(end)x.end=end;else delete x.end}if(pk!=null){if(pk)x.pick=pk;else delete x.pick}if(b.off!=null){if(b.off)x.off=1;else{delete x.off;if(x.end&&x.end<=Date.now())delete x.end}}return x});for(const v of N){this.put('bank',v);this.banks.set(v.id,v)}return{ok:1}}
  if(p=='task/add'){const k=this.banks.get(b.b)||fail('找不到這份題庫'),/* n 是 0 或沒給：照題庫的設定。rnd：每位學生隨機抽 n 題 */want=Math.max(0,Math.floor(+b.n||0)),rnd=want?!!b.rnd:!!k.pick,n=Math.min(want||k.pick||999,k.qs.length);if(!/^\d{4}-\d\d-\d\d$/.test(b.due||''))fail('請選截止日');const c=b.cid&&this.classes.get(b.cid);if(c)owns(c,'這不是您的班級');else if(b.who=='全校')only();const t={id:'t'+id(),own:me.id,b:k.id,...(c?{cid:c.id}:{who:isIn(b.who,['全校',...this.meta.groups],'對象不對')}),due:b.due,...(rnd&&n<k.qs.length?{rnd:n,keys:k.qs.map(q=>q.id)}:{keys:k.qs.slice(0,n).map(q=>q.id)})};this.tasks.push(t);this.put('task',t);return{id:t.id}}
  if(p=='task/del'){owns(this.tasks.find(t=>t.id==b.id)||fail('找不到這個任務'),'這不是您派的任務');this.tasks=this.tasks.filter(t=>t.id!=b.id);gone(b.id);return{ok:1}}
  if(p=='custom/add'){only();const mon=b.kind=='mon',d=b.d||{},v={id:'c'+id(),n:str(d.n,10)||fail('請輸入名字'),s:str(d.s,8),q:[1,2,3].includes(+d.q)?+d.q:1};if(mon)isIn(v.s,SUBJ,'科目不對');if(!mon&&(!v.s||['地面','天空','海面','天氣','獎品','鬥場'].includes(v.s)))fail('分類不對');
   if(d.img){if(typeof d.img!='string'||d.img.length>4e5||!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(d.img))fail('圖片格式不對，或檔案太大');v.img=d.img}else if(!mon)fail('請先選一張圖片');
   if(mon)for(const k of['b','t','e','m','k','c'])v[k]=/^[\u4e00-\u9fff]{1}$/.test(d[k])?d[k]:fail('零件不對');else{v.f='';v.a=[]}this.put(mon?'mon':'item',v);this.cache(mon?'mon':'item',v);this.ver++;return{id:v.id}}
  if(p=='custom/del'){only();const k=b.id;if(![...this.cMon,...this.cItem].some(m=>m.id==k))fail('找不到');this.cMon=this.cMon.filter(m=>m.id!=k);this.cItem=this.cItem.filter(m=>m.id!=k);this.img.delete(k);gone(k);
   for(const u of this.stu.values()){const t=u.st;if(!Object.hasOwn(t.mons,k)&&!Object.hasOwn(t.inv,k)&&!t.pend?.ids.includes(k)&&!Object.values(t.near).includes(k)&&t.run?.m!=k)continue;delete t.mons[k];delete t.inv[k];for(const l of[t.land,...(t.more||[])])l.put=l.put.filter(x=>x.m!=k&&x.i!=k);if(t.guard==k)t.guard='';if(t.partner==k)t.partner=Object.keys(t.mons)[0]||'國語0';if(!Object.hasOwn(t.mons,t.partner))t.mons[t.partner]=1;if(t.pend){t.pend.ids=t.pend.ids.filter(x=>x!=k);if(!t.pend.ids.length)t.pend=null}for(const x in t.near)if(t.near[x]==k)delete t.near[x];if(t.run?.m==k)t.run=null;this.saveStu(u)}this.ver++;return{ok:1}}
  if(p=='words'){only();this.meta.words=[...new Set(str(b.words,5000).split(/[\s,，、]+/).map(clean).filter(Boolean))].slice(0,300);this.saveMeta();const bad=[...this.stu.values()].filter(u=>u.info.nick&&nickBad(u.info.nick,this.meta.words)).map(u=>u.info.nick);return{n:this.meta.words.length,bad}}
  if(p=='hours'){only();const ok=t=>/^([01]\d|2[0-3]):[0-5]\d$/.test(t);if(!b.on)this.meta.hr=null;else{if(!ok(b.a)||!ok(b.b)||b.a==b.b)fail('請選開始和結束的時間');this.meta.hr={a:b.a,b:b.b}}this.saveMeta();return{hr:this.meta.hr}}
  if(p=='boss'){only();this.meta.boss=Math.max(10,Math.min(1e5,Math.floor(+b.n)||300));this.saveMeta();return{ok:1}}
  if(p=='pw'){const n=String(b.pw||''),min=adm?8:6;if(!(adm?await this.tpw(String(b.old||'')):same(await hash(String(b.old||''),me.salt),me.hash)))fail('現在的密碼不對');if(n.length<min||n.length>60)fail(`密碼至少 ${min} 個字`);const salt=rnd(),h=await hash(n,salt);if(adm){this.meta.t={salt,hash:h,eh:await sha('env'+this.env.TEACHER_PW)};this.saveMeta()}else{me.salt=salt;me.hash=h;this.put('tea',me)}this.kick(s.sid,s.h);return{ok:1}}
  fail('沒有這個功能',404)}
}
