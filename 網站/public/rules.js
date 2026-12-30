/* 網頁和伺服器共用的規則 */
const escH=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),esc=escH;
const shuf=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const SUBJ=['國語','數學','自然','社會','英語'],GR=['三年級','四年級','五年級','六年級'];
const TYPES=['選擇','是非','填充','配對'];
/* 從分組名稱看年級：「五年甲班」是 2，看不出來是 -1 */
const gradeOf=g=>{const m=/([三四五六3-6])\s*(?:年|[-_.]|[甲乙丙丁戊己忠孝仁愛信義和平]|0?\d{1,2}(?!\d))/.exec(g||'');return m?'三四五六'.includes(m[1])?'三四五六'.indexOf(m[1]):m[1]-3:-1};
const norm=s=>String(s).normalize('NFKC').replace(/\s/g,'').toLowerCase();
function parse(txt){const qs=[],er=[];
 txt.split('\n').forEach((raw,i)=>{const line=raw.trim().replace(/^[-*•\d.、)\s]+(?=(選擇|是非|填充|配對)\s*\|)/,'');if(!line||/^```/.test(line))return;
  const f=line.split('|').map(s=>s.trim()).filter(Boolean),t=f[0];
  if(!TYPES.includes(t)){if(line.includes('|'))er.push(`第 ${i+1} 行：開頭要是「選擇、是非、填充、配對」其中一種`);return}
  const bad=m=>er.push(`第 ${i+1} 行（${t}）：${m}`);let a='',e='',im='';const r=[];
  f.slice(2).forEach(x=>{const p=x.match(/^(答案|解說|圖片)\s*[:：]\s*(.*)$/);p?(p[1]=='答案'?a=p[2]:p[1]=='解說'?e=p[2]:/^p[a-z0-9]{6,40}$/.test(p[2])&&(im=p[2])):r.push(x)});
  const q={t,q:f[1]||'',e,...(im?{img:im}:{})};if(!q.q)return bad('沒有題目');
  if(t=='選擇'){const n=/^[A-Fa-f]$/.test(a)?a.toUpperCase().charCodeAt()-64:+a;if(r.length<2)return bad('選項不到 2 個');if(!(n>=1&&n<=r.length))return bad('答案要寫第幾個選項');q.o=r;q.a=r[n-1]}
  else if(t=='是非'){const v=norm(a);if(!/^(o|x|○|×|對|錯|是|否)$/.test(v))return bad('答案要寫 O 或 X');q.a=/^(o|○|對|是)$/.test(v)?'O':'X'}
  else if(t=='填充'){if(!a)return bad('沒有答案');q.a=a.split(/[；;]/).map(s=>s.trim()).filter(Boolean)}
  else{q.p=r.map(x=>x.split('→').map(s=>s.trim())).filter(x=>x.length==2&&x[0]&&x[1]);if(q.p.length<2||q.p.length!=r.length)return bad('每一組要寫成「左→右」，至少 2 組')}
  qs.push(q)});return{qs,er}}
/* 題目轉回文字格式，供老師修改 */
const toText=qs=>qs.map(q=>[q.t,q.q,...(q.t=='選擇'?[...q.o,'答案：'+(q.o.indexOf(q.a)+1)]:q.t=='是非'?['答案：'+q.a]:q.t=='填充'?['答案：'+q.a.join('；')]:q.p.map(p=>p.join('→'))),...(q.e?['解說：'+q.e]:[]),...(q.img?['圖片：'+q.img]:[])].join('|')).join('\n');
/* 檢查一題結構化的題目，存檔前瀏覽器和伺服器都會跑。回傳 [題目, 錯誤] */
function fixQ(x){const c=(s,n)=>String(s??'').replace(/[\r\n\t]+/g,' ').replace(/\|/g,'｜').trim().slice(0,n),t=x?.t,q={t,q:c(x?.q,500),e:c(x?.e,400)};if(!TYPES.includes(t))return[null,'題型不對'];if(!q.q)return[null,'沒有題目'];if(/^p[a-z0-9]{6,40}$/.test(x.img||''))q.img=x.img;
 if(t=='選擇'){q.o=(Array.isArray(x.o)?x.o:[]).map(s=>c(s,120)).filter(Boolean).slice(0,8);q.a=c(x.a,120);if(q.o.length<2)return[null,'選項不到 2 個'];if(new Set(q.o).size!=q.o.length)return[null,'有兩個選項一樣'];if(!q.o.includes(q.a))return[null,'還沒選正確答案']}
 else if(t=='是非'){if(x.a!='O'&&x.a!='X')return[null,'還沒選正確答案'];q.a=x.a}
 else if(t=='填充'){q.a=(Array.isArray(x.a)?x.a:[x.a]).flatMap(s=>c(s,200).split(/[；;]/)).map(s=>s.trim().slice(0,40)).filter(Boolean).slice(0,12);if(!q.a.length)return[null,'還沒寫正確答案']}
 else{q.p=(Array.isArray(x.p)?x.p:[]).map(p=>[c(p?.[0],60).replace(/→/g,' '),c(p?.[1],60).replace(/→/g,' ')]).filter(p=>p[0]&&p[1]).slice(0,10);if(q.p.length<2)return[null,'配對至少要 2 組'];if(new Set(q.p.map(p=>p[0])).size!=q.p.length)return[null,'配對左邊有兩個一樣的'];if(new Set(q.p.map(p=>p[1])).size!=q.p.length)return[null,'配對右邊有兩個一樣的']}
 return[q,'']}
const WHY=['答案好像不對','看不懂題目','有錯字','圖片看不到或看不清楚'];
const qPic=q=>q.img?`<img class="qi" src="/api/img/${q.img}" alt="題目的圖片">`:'';
const ansText=q=>q.p?q.p.map(p=>p.join(' 配 ')).join('、'):q.t=='是非'?(q.a=='O'?'○':'✕'):Array.isArray(q.a)?q.a[0]:q.a;
const DEMO=`選擇|植物主要用哪個部位吸收水分？|根|葉|花|果實|答案：1|解說：根會吸收土壤裡的水分和養分
是非|葉子可以利用陽光製造養分。|答案：O|解說：這叫做光合作用
填充|花謝了以後，受粉成功的花會慢慢長成____|答案：果實；果子|解說：果實裡面有種子
配對|把部位和功能連起來|根→吸收水分|莖→運送水分和養分|葉→製造養分|解說：每個部位都有自己的工作
選擇|我們吃的胡蘿蔔是植物的哪個部位？|莖|根|葉|花|答案：2|解說：胡蘿蔔是儲存養分的根
是非|仙人掌的刺是由葉子變成的。|答案：O|解說：葉子變成刺可以減少水分散失`;
function makePrompt(f){const c=TYPES.map((t,i)=>[t,Math.max(0,+f['c'+(i+1)]||0)]).filter(x=>x[1]);
 const ex={選擇:'選擇|題目|選項一|選項二|選項三|選項四|答案：2|解說：一句話',是非:'是非|題目|答案：O|解說：一句話',填充:'填充|題目，空格寫成____|答案：正確答案；其他可接受的寫法|解說：一句話',配對:'配對|題目|左一→右一|左二→右二|左三→右三|解說：一句話'};
 return `你是臺灣的國小${f.g}${f.s}老師，請根據${f.m.trim()?'下面的教材':'我附上的教材'}，為「${f.u}」出一份題庫。

題數：${c.map(x=>`${x[0]}題 ${x[1]} 題`).join('、')||'（請先填題數）'}
難度：${f.d}

出題規則：
1. 只考教材裡有的內容，不要自己補充教材沒有的知識。
2. 使用臺灣繁體中文，句子要讓${f.g}學生看得懂。
3. 每題只有一個正確答案，錯的選項要像真的，但不能有爭議。
4. 選擇題的正確答案要平均分布在不同位置。
5. 填充題的答案要短，最多 6 個字，方便學生用平板輸入。
6. 每題都附一句鼓勵理解的解說。

輸出格式（很重要，要匯入系統）：
- 一題一行，全部放在同一個程式碼區塊，不要編號，也不要加其他說明。
- 欄位用 | 分開，題目和選項裡面不可以出現 | 。
- 格式如下：
${c.map(x=>ex[x[0]]).join('\n')}

出完後，請自己逐題檢查答案是否正確、題數是否符合，再輸出最後結果。${f.m.trim()?`

教材：
${f.m.trim()}`:''}`}
const STORY=[[0,'第 1 頁','島上原本住著愛讀書的怪獸。有一天，濃霧飄來，怪獸忘記了所有學過的東西，躲了起來。'],[200,'第 2 頁','孩子們發現，只要在怪獸面前答對問題，霧就會散開一點，怪獸也會想起自己是誰。'],[800,'第 3 頁','越來越多怪獸醒來。牠們說，霧是從北邊的山谷來的，那裡住著「忘忘」。'],[2000,'第 4 頁','原來忘忘不是壞蛋。牠只是太久沒有人陪牠讀書，才把大家的記憶藏起來作伴。'],[5000,'第 5 頁','忘忘把記憶一本一本還給大家，還在山谷裡蓋了一間小書屋，門口掛著「歡迎來讀書」。'],[10000,'第 6 頁','從那天起，只要有人學會新的東西，島上就會多一盞燈。遠遠看過去，整座島都在發光。']];
const DAY=864e5,ymd=(t=Date.now())=>new Date(t+288e5).toISOString().slice(0,10),md=s=>s.slice(5).split('-').map(Number).join('/');
/* 升到下一級要的經驗值：第 1 級 60，每級多 20，第 20 級起固定 440。到第 100 級共 39760 */
const lvNeed=l=>Math.min(440,40+l*20),lvOf=x=>{let l=1;while(x>=lvNeed(l))x-=lvNeed(l++);return{l,x,n:lvNeed(l)}};
const mlv=e=>Math.min(10,1+Math.floor((e||0)/3)),form=e=>mlv(e)>=8?3:mlv(e)>=4?2:1,FN=['','幼年','成長','完全體'],QN=['','普通','稀有','珍藏','套組獎品','鬥場限定'];
/* 答對六成，怪獸就會醒來，也能選道具 */
const needOf=n=>Math.ceil(n*6/10);
/* 第一次登入可以選的夥伴，每科 6 隻。前 5 隻也印在介紹單上 */
const STARTER=['國語0','數學1','自然0','社會0','英語0','國語1','數學4','自然5','社會2','英語9','國語6','數學7','自然3','社會11','英語5','國語8','數學5','自然2','社會4','英語8','國語7','數學9','自然8','社會8','英語6','國語9','數學11','自然7','社會6','英語3'];
const pwBad=p=>/^[A-Za-z0-9]{2,20}$/.test(p)?'':'密碼要 2 到 20 個字，只能用英文或數字';
const accBad=a=>/^[A-Za-z0-9_-]{1,20}$/.test(a)?'':'帳號只能用英文、數字、- 或 _，最多 20 個字';
/* 題庫開放給誰：to 沒設定是全校，否則年級 g、班級 c、學生 u 任一符合；end 是自動下架的時間 */
const grpBad=n=>!n||n.length>12?'分組名稱要 1 到 12 個字':n=='全校'||/[|,，\t<>]/.test(n)?`「${n}」不能當分組名稱`:'';
/* 免密碼登入：'*' 是全部學生，或是分組名單 */
const isFree=(f,g)=>f=='*'||Array.isArray(f)&&f.includes(g);
const bankUp=b=>!b.off&&!(b.end&&Date.now()>=b.end);
const bankTo=(b,s,cls)=>!b.to||b.to.g.includes(s.g)||b.to.u.includes(s.id)||b.to.c.some(i=>cls(i)?.ids.includes(s.id));
globalThis.RULES={fixQ,gradeOf,isFree,grpBad,bankUp,bankTo,shuf,SUBJ,GR,TYPES,norm,parse,ansText,ymd,DAY,lvNeed,lvOf,mlv,form,needOf,STARTER,pwBad,accBad};
