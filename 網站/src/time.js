/* 每日遊戲時間：q 答題、i 在島上，單位是秒。meta.lim 是每天的上限（分鐘，0 是不限），預設 60 和 30。
   老師上課開放時（meta.tcls），不計時，也不受上限和開放時間限制 */
import{R,fail}from'./game.js';
export const LIM={q:60,i:30};
/* 對象：'' 全校、'g:分組'、'c:班級' */
export const aimed=(S,u,w)=>!w||(w[0]=='g'?w=='g:'+u.info.g:!!S.classes.get(w.slice(2))?.ids.includes(u.id));
export const anyClass=S=>(S.meta.tcls||[]).some(x=>x.end>Date.now());
export const classEnd=(S,u)=>(S.meta.tcls||[]).filter(x=>x.end>Date.now()&&aimed(S,u,x.w)).reduce((a,x)=>Math.max(a,x.end),0);
export const lim=S=>({...LIM,...S.meta.lim});
export const used=u=>{const d=R.ymd();return u.st.tm?.d==d?u.st.tm:{d,q:0,i:0}};
export const view=(S,u)=>{const t=used(u),L=lim(S),c=classEnd(S,u);return{q:t.q,i:t.i,lq:L.q*60,li:L.i*60,cl:c?Math.ceil((c-Date.now())/1000):0}};
/* 學生的畫面每分鐘回報一次這段時間用了幾秒；回報的秒數不會超過實際經過的時間 */
export function spend(S,u,b){const now=Date.now(),max=Math.min(150,u.seen?(now-u.seen)/1000+3:90),n=v=>Math.max(0,Math.round(+v)||0);u.seen=now;let q=n(b.q),i=n(b.i);if(!q&&!i||classEnd(S,u))return false;const k=Math.min(1,max/(q+i)),t={...used(u)};t.q+=Math.round(q*k);t.i+=Math.round(i*k);u.st.tm=t;return true}
/* 答題的時間用完了就不能再答；多留 2 分鐘，讓最後一題可以寫完 */
export function gate(S,u,grace=0){const L=lim(S).q;if(L&&used(u).q>=L*60+grace&&!classEnd(S,u))fail('今天的答題時間用完了，明天再來挑戰吧',403)}
