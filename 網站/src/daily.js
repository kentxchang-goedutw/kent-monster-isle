/* 每日任務、每週足跡、怪獸蛋、今日複習。每答一題由 score() 呼叫一次 track() */
const{ymd,DAY}=globalThis.RULES;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
/* 目標：n 要做到幾次，v 目前做了幾次。when 是當天有沒有得做 */
export const QUEST={ok10:{t:'答對 10 題',n:10,v:c=>c.ok},ok20:{t:'答對 20 題',n:20,v:c=>c.ok},sub2:{t:'練習 2 個不同的科目',n:2,v:c=>c.s.length},cb5:{t:'連續答對 5 題',n:5,v:c=>c.b},
 lost2:{t:'找回 2 隻迷路的怪獸',n:2,v:c=>c.f},ask1:{t:'回答怪獸考你的 1 題',n:1,v:c=>c.a},rv3:{t:'今日複習答 3 題',n:3,v:c=>c.r},tw5:{t:'知識塔爬 5 層',n:5,v:c=>c.w}};
const hash=s=>{let h=7;for(const x of s)h=(h*31+x.charCodeAt(0))>>>0;return h};
/* 這一週的星期一到星期日（臺灣時間） */
export const week=(now=Date.now())=>{const d=new Date(now+288e5),k=(d.getUTCDay()+6)%7;return Array.from({length:7},(_,i)=>ymd(now+(i-k)*DAY))};
/* 今天的任務：第一次用到時才產生，同一天固定。o 是今天有沒有這些可以做 */
export function daily(u,o){const st=u.st,d=ymd();if(st.dq?.d==d)return st.dq;const h=hash(u.id+d),mid=[...(o.lost>=2?['lost2']:[]),...(o.ask?['ask1']:[]),...(o.due>=3?['rv3']:[]),'tw5'],end=['sub2','cb5','ok20'];
 return st.dq={d,q:['ok10',mid[h%mid.length],end[(h>>>5)%3]],c:{ok:0,s:[],b:0,k:0,f:0,a:0,r:0,w:0},g:[],m:[]}}
/* 間隔複習：答對越多次，隔越久才再出現 */
const GAP=[1,3,7,14,30];
export const dueKeys=(u,can,now=Date.now())=>Object.keys(u.rec.q).filter(k=>{const e=u.rec.q[k];return e.l&&now-e.t>GAP[Math.min(e.ok,5)-1]*DAY-4*36e5&&can(k)}).sort((a,b)=>u.rec.q[a].t-u.rec.q[b].t);
export const EGG=25;
export const addEgg=st=>{if(st.egg)st.eggs=(st.eggs||0)+1;else st.egg={n:0}};
export function check(u,box){const st=u.st,q=st.dq;for(const i of q.q)if(!q.g.includes(i)&&QUEST[i].v(q.c)>=QUEST[i].n){q.g.push(i);st.xp+=10;q.m.push(`每日任務「${QUEST[i].t}」完成，經驗值 +10`);if(q.g.length==q.q.length){box(st,2);q.m.push('今天的任務全部完成，得到一個寶箱！')}}}
/* i：{s 科目, ok, was 原本是迷路的, ask, rv} */
export function track(u,i,box){const st=u.st,q=st.dq,c=q?.d==ymd()?q.c:null;
 if(c){if(!c.s.includes(i.s))c.s.push(i.s);if(i.ok){c.ok++;c.k++;c.b=Math.max(c.b,c.k);if(i.was)c.f++}else c.k=0;if(i.ask)c.a++;if(i.rv)c.r++}
 if(i.ok&&st.egg&&st.egg.n<EGG)st.egg.n++;
 const W=week(),n=W.filter(d=>(u.rec.d[d]?.[0]||0)>=5).length;if(st.wk?.w!=W[0])st.wk={w:W[0],g:[]};
 const m=q?.m||[];if(n>=3&&!st.wk.g.includes(3)){st.wk.g.push(3);addEgg(st);m.push('這週練習滿 3 天，得到一顆怪獸蛋！')}if(n>=5&&!st.wk.g.includes(5)){st.wk.g.push(5);box(st,3);m.push('這週練習滿 5 天，得到珍藏寶箱！')}
 if(c)check(u,box)}
export const flush=u=>{const m=u.st.dq?.m||[];if(m.length)u.st.dq.m=[];return m};
export const viewDaily=u=>{const st=u.st,q=st.dq,W=week(),g=st.wk?.w==W[0]?st.wk.g:[];return{dq:q.q.map(i=>({id:i,t:QUEST[i].t,n:QUEST[i].n,v:Math.min(QUEST[i].n,QUEST[i].v(q.c)),d:q.g.includes(i)})),wk:{d:W.map(d=>(u.rec.d[d]?.[0]||0)>=5),i:W.indexOf(ymd()),g},egg:st.egg?st.egg.n:null,eggs:st.eggs||0}};
