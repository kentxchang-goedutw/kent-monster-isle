/* 匯入題庫：Excel、CSV、Word、純文字，或直接貼上考卷。全部在瀏覽器裡讀，不會送到別的網站 */
const IMP=(()=>{
const N=s=>String(s??'').normalize('NFKC').trim(),xml=t=>new DOMParser().parseFromString(t,'application/xml'),tag=(n,t)=>[...n.getElementsByTagNameNS('*',t)],att=(n,k)=>n.getAttribute('w:'+k)??n.getAttribute(k)??'';
/* ---------- 讀檔 ---------- */
async function unzip(buf){const v=new DataView(buf),d=new Uint8Array(buf),td=new TextDecoder(),F=new Map();let e=buf.byteLength-22;while(e>=0&&v.getUint32(e,true)!=0x06054b50)e--;if(e<0)throw new Error('這個檔案打不開，請確認是 .xlsx 或 .docx');
 let p=v.getUint32(e+16,true);for(let i=v.getUint16(e+10,true);i--;){if(v.getUint32(p,true)!=0x02014b50)break;const n=v.getUint16(p+28,true);F.set(td.decode(d.subarray(p+46,p+46+n)),{m:v.getUint16(p+10,true),c:v.getUint32(p+20,true),z:v.getUint32(p+24,true),o:v.getUint32(p+42,true)});p+=46+n+v.getUint16(p+30,true)+v.getUint16(p+32,true)}
 return async n=>{const f=F.get(n);if(!f)return '';if(f.z>3e7)throw new Error('檔案太大了');const s=f.o+30+v.getUint16(f.o+26,true)+v.getUint16(f.o+28,true),b=d.subarray(s,s+f.c);if(!f.m)return td.decode(b);if(typeof DecompressionStream=='undefined')throw new Error('這個瀏覽器太舊，請改用複製貼上');return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()}}
async function xlsx(buf){const get=await unzip(buf),rel={},SS=[];const ss=await get('xl/sharedStrings.xml');if(ss)for(const si of tag(xml(ss),'si'))SS.push(tag(si,'t').filter(t=>t.parentNode.localName!='rPh').map(t=>t.textContent).join(''));
 for(const r of tag(xml(await get('xl/_rels/workbook.xml.rels')||'<a/>'),'Relationship'))rel[r.getAttribute('Id')]=r.getAttribute('Target').replace(/^\/?(xl\/)?/,'xl/');
 for(const s of tag(xml(await get('xl/workbook.xml')||'<a/>'),'sheet')){const id=[...s.attributes].find(a=>a.localName=='id'&&a.name!='sheetId')?.value,t=rel[id]&&await get(rel[id]);if(!t)continue;const G=[];
  for(const R of tag(xml(t),'row')){const row=[];for(const c of tag(R,'c')){const m=/^[A-Z]+/.exec(c.getAttribute('r')||''),k=m?[...m[0]].reduce((a,x)=>a*26+x.charCodeAt(0)-64,0)-1:row.length,ty=c.getAttribute('t'),x=ty=='inlineStr'?tag(c,'t').map(t=>t.textContent).join(''):tag(c,'v')[0]?.textContent??'';if(k<60)row[k]=ty=='s'?SS[+x]??'':ty=='b'?(x=='1'?'O':'X'):x}
   const L=Array.from(row,x=>x??'');if(L.some(x=>x.trim()))G.push(L)}
  if(G.length)return G}return[]}
const CN='一二三四五六七八九十',num=(n,f)=>/Letter/.test(f)?String.fromCharCode((f[0]=='u'?64:96)+n):/ideograph|taiwanese|chinese/i.test(f)?(n<=10?CN[n-1]:'十'+(CN[n-11]||'')):/Enclosed|Circle/i.test(f)?'①②③④⑤⑥⑦⑧⑨⑩'[n-1]||n:String(n);
async function docx(buf){const get=await unzip(buf),D=xml(await get('word/document.xml')||'<a/>'),nx=xml(await get('word/numbering.xml')||'<a/>'),abs={},nums={},cnt={};
 for(const a of tag(nx,'abstractNum'))abs[att(a,'abstractNumId')]=tag(a,'lvl').map(l=>({f:att(tag(l,'numFmt')[0]||l,'val'),t:att(tag(l,'lvlText')[0]||l,'val'),s:+att(tag(l,'start')[0]||l,'val')||1}));
 for(const n of tag(nx,'num'))nums[att(n,'numId')]=att(tag(n,'abstractNumId')[0]||n,'val');
 const sty={};for(const s of tag(xml(await get('word/styles.xml')||'<a/>'),'style')){const n=tag(s,'numPr')[0];if(n)sty[att(s,'styleId')]=n}
 const para=p=>{let s='';const ps=tag(p,'pStyle')[0],np=tag(p,'numPr')[0]||ps&&sty[att(ps,'val')];if(np){const id=att(tag(np,'numId')[0]||np,'val'),l=+att(tag(np,'ilvl')[0]||np,'val')||0,L=abs[nums[id]]?.[l];if(L&&L.f!='bullet'&&L.f!='none'){const c=cnt[nums[id]]||(cnt[nums[id]]=[]);c[l]=(c[l]??L.s-1)+1;c.length=l+1;s=L.t.replace(/%(\d)/g,(_,k)=>num(c[k-1]??1,abs[nums[id]][k-1]?.f||''))+' '}}
  for(const n of tag(p,'*')){if(n.localName=='t')s+=n.textContent;else if(n.localName=='tab'&&n.parentNode.localName=='r')s+='\t';else if(n.localName=='br')s+='\n'}return s};
 const out=[],grids=[];const walk=b=>{for(const c of b.children){if(c.localName=='p')out.push(para(c));else if(c.localName=='tbl'){const G=[...c.children].filter(r=>r.localName=='tr').map(r=>[...r.children].filter(x=>x.localName=='tc').map(x=>tag(x,'p').map(para).join(' ').trim()));if(head(G))grids.push(G);else for(const r of G)out.push(r.filter(Boolean).join(' '))}else if(c.localName=='sdt')walk(tag(c,'sdtContent')[0]||c)}};const B=tag(D,'body')[0];if(B)walk(B);
 return{text:out.join('\n'),grids}}
const csv=(t,s=',')=>{const G=[];let r=[],c='',q=false;for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=x}else if(x=='"'&&!c)q=true;else if(x==s){r.push(c);c=''}else if(x=='\n'){r.push(c);G.push(r);r=[];c=''}else if(x!='\r')c+=x}r.push(c);G.push(r);return G.filter(r=>r.some(x=>x.trim()))};
/* ---------- 把一題整理成標準格式。缺答案的留著，bad 寫原因，讓老師在畫面上補 ---------- */
const OX=v=>/^(o|0|○|〇|◯|對|是|正確|✓|v|true|t|yes)$/i.test(v)?'O':/^(x|×|✕|✗|╳|錯|否|錯誤|不正確|false|f|no)$/i.test(v)?'X':'',pos=v=>{const s=String(v??'').trim(),c='①②③④⑤⑥⑦⑧'.indexOf(s[0]);if(s&&c>=0)return c;const m=/^[(\[]?\s*([A-Ha-h]|[1-8])\s*(?:[)\]..、:\s]|$)/.exec(N(s));return m?(/\d/.test(m[1])?m[1]-1:m[1].toUpperCase().charCodeAt(0)-65):-1};
const ty=s=>/選擇|單選|multiple|choice|quiz/i.test(s)?'選擇':/是非|對錯|true/i.test(s)?'是非':/填|簡答|fill|short|open/i.test(s)?'填充':/配對|連連看|match/i.test(s)?'配對':'';
function build(x){let t=ty(x.t||''),q=String(x.q||'').replace(/\s+/g,' ').trim(),o=(x.o||[]).map(s=>String(s??'').replace(/\s+/g,' ').trim()).filter(Boolean),a=String(x.a??'').trim(),bad='';const e=String(x.e||'').replace(/\s+/g,' ').trim(),pr=o.map(s=>s.split(/\s*(?:→|->|⇒|＝>)\s*/)).filter(p=>p.length==2&&p[0]&&p[1]);
 if(!t)t=pr.length>1&&pr.length==o.length?'配對':o.length==2&&o.every(s=>OX(N(s)))&&o[0]!=o[1]?'是非':o.length>1?'選擇':OX(N(a))&&!/_{2}|＿{2}/.test(q)?'是非':'填充';
 const r={t,q,e};if(x.img)r.img=x.img;
 if(t=='選擇'){r.o=o;if(o.length<2){bad='選項不到 2 個'}else{const n=o.findIndex(s=>N(s)==N(a)),k=n>=0?n:pos(a);if(a&&o[k]!=null)r.a=o[k];else bad=a?`答案「${a.slice(0,12)}」對不到選項`:'還沒設定答案'}if(/^[A-H1-8]\s*[,、和及]\s*[A-H1-8]/i.test(N(a)))bad='這題有好幾個答案，請選一個'}
 else if(t=='是非'){r.a=OX(N(a))||(o.length==2&&pos(a)>=0?OX(N(o[pos(a)]||'')):'');if(!r.a)bad='還沒設定答案'}
 else if(t=='填充'){let L=a.split(/[；;]|\s+或\s+/).map(s=>s.trim()).filter(Boolean);if(!L.length){const m=[...q.matchAll(/【([^】]{1,20})】/g)];if(m.length==1){L=[m[0][1].trim()];r.q=q.replace(m[0][0],'____')}}r.q=r.q.replace(/[(（][\s　]*[)）]|＿{2,}|_{2,}/g,'____');r.a=L;if(!L.length)bad='還沒設定答案'}
 else{r.p=pr;if(pr.length<2)bad='配對要寫成「左→右」，至少 2 組'}
 if(!r.q)bad='沒有題目';if(bad)r.bad=bad;return r}
/* ---------- 表格：找標題列，認得常見的中文、Kahoot、Quizizz 欄位 ---------- */
const COL={t:/題型|類型|question type|^type$/i,a:/答案|正解|解答|correct|^answers?$/i,e:/解說|解析|說明|詳解|explanation|feedback/i,q:/題目|題幹|問題|^question/i,o:/選項|option|^answer\s*\d|^[(（]?[A-Ha-h1-8][)）.]?$|^左右|^配對/i,img:/^圖片代號$/};
function head(G){for(let i=0;i<Math.min(8,G.length);i++){const m={o:[]};G[i].forEach((c,j)=>{const s=N(c);if(!s||s.length>40)return;if(COL.img.test(s))m.img=j;else if(COL.t.test(s))m.t??=j;else if(/^answer\s*\d/i.test(s)||COL.o.test(s)&&!/答案/.test(s))m.o.push(j);else if(COL.a.test(s))m.a??=j;else if(COL.e.test(s))m.e??=j;else if(COL.q.test(s))m.q??=j});if(m.q!=null&&(m.a!=null||m.o.length>1))return{i,m}}return null}
function grid(G){const h=head(G);if(h){const{i,m}=h;return G.slice(i+1).filter(r=>N(r[m.q])).map(r=>build({t:r[m.t]||'',q:r[m.q],o:m.o.map(j=>r[j]),a:r[m.a],e:r[m.e],img:/^p[a-z0-9]+$/.test(r[m.img]||'')?r[m.img]:''}))}
 return G.map(r=>{const c=r.map(x=>String(x??'').trim()).filter(Boolean),t=c.length>2&&ty(c[0])&&c[0].length<8?ty(c.shift()):'';if(!c.length)return null;const q=c.shift();if(t=='配對')return build({t,q,o:c});let e='';const at=c.findIndex(s=>/^(答案|解說)\s*[:：]/.test(s));if(at>=0){const x={t,q,o:c.slice(0,at),a:''};for(const s of c.slice(at)){const m=/^(答案|解說)\s*[:：]\s*(.*)$/.exec(s);if(m)m[1]=='答案'?x.a=m[2]:x.e=m[2]}return build(x)}
  let a=c.pop()||'';if(c.length>2&&pos(a)<0&&!OX(N(a))&&!c.includes(a)&&(pos(c.at(-1))>=0||OX(N(c.at(-1))))&&[...a].length>4){e=a;a=c.pop()}return build({t,q,o:c,a,e})}).filter(Boolean)}
/* ---------- 一般考卷：有編號、選項寫 (A) (1) ① 都可以，答案可以寫在題號前、題目後，或最後的解答區 ---------- */
const MK=/[(（]\s*([A-Ha-h1-8Ａ-Ｈ１-８])\s*[)）]|([①②③④⑤⑥⑦⑧])|(?:^|[\s　])([A-HＡ-Ｈ])\s*[..、．:：)）]\s*(?=\S)/g,mi=m=>{const s=m[1]||m[2]||m[3],c='①②③④⑤⑥⑦⑧'.indexOf(s);return c>=0?c:pos(s)};
function opts(s){const M=[...s.matchAll(MK)];for(let i=0;i<M.length;i++){if(mi(M[i]))continue;const R=[M[i]];for(let j=i+1;j<M.length;j++)if(mi(M[j])==R.length)R.push(M[j]);if(R.length>1)return{q:s.slice(0,R[0].index),o:R.map((m,k)=>s.slice(m.index+m[0].length,R[k+1]?.index).trim().replace(/[;；,，]$/,''))}}return{q:s,o:[]}}
const QS=/^\s*(?:[(（]\s*([^()（）]{0,8}?)\s*[)）]\s*)?(?:Q|第)?\s*(\d{1,3})\s*題?\s*[..、．:：)）]\s*(?!\d)(.*)$/i,SEC=/^\s*[一二三四五六七八九十壹貳參肆伍]{1,3}\s*[、..．]\s*(.*)$/,ANS=/(?:^|[\s　(（【\[。.？?！!）)_＿])(?:正確答案|參考答案|標準答案|答案|正解|解答|Ans(?:wer)?|答)\s*(?:是|為)?\s*[】\]]?\s*[:：]\s*(.*)$/i,EXP=/(?:^|[\s　【\[。.？?！!）)])(?:解說|解析|說明|詳解|理由)\s*[】\]]?\s*[:：]\s*(.*)$/;
const cut=(L,m)=>L.slice(0,m.index+(/^[。.？?！!）)_＿]/.test(m[0])?1:0));
function free(txt){const Q=[],keys=[];let cur=null,sec='',sn=0,key=false,ks=0;
 for(let L of txt.replace(/\r/g,'').replace(/\*\*|^#+\s*|^>\s?/gm,'').split('\n')){L=L.replace(/\t/g,'　').trimEnd();if(!L.trim()||/^\s*(```|---+\s*$)/.test(L))continue;
  if(/^\s*(參考|標準)?\s*(解答|答案)(卷|區|（老師用）)?\s*[:：]?\s*$/.test(L)||Q.length>1&&/^\s*(參考|標準)?\s*(解答|答案)\s*[:：]?\s*\(?1\s*[..、．)]/.test(L)){key=true;ks=0;if(/^\s*\S+\s*$/.test(L))continue}
  const S=SEC.exec(L);if(S&&(ty(S[1])||S[1].length<20)){const t=ty(S[1]);if(key){ks++;const rest=S[1].replace(/^[^\d]*/,'');if(!rest)continue;L=rest}else{sec=t;sn++;cur=null;continue}}
  if(key){for(const m of N(L).matchAll(/(\d{1,3})\s*[.、:)]\s*\(?\s*([^\s,;、()]+(?:\s*(?:;|或)\s*[^\s,;、()\d.]+)*)/g))keys.push({s:ks,n:+m[1],a:m[2]});continue}
  const m=QS.exec(L);
  if(m&&(m[3].trim()||m[1]!=null)){cur={n:+m[2],s:sn,t:sec,l:[],a:(m[1]||'').trim(),e:''};Q.push(cur);L=m[3]}
  else if(!cur||/^\s*[(（]\s*[OXox○×✕\s　]*\s*[)）]\s*\S/.test(L)&&!m&&(!cur||cur.l.length)&&sec=='是非'){const k=/^\s*[(（]\s*([^()（）]{0,3}?)\s*[)）]\s*(.+)$/.exec(L);if(!k&&!sec&&!/[?？_＿]/.test(L))continue;cur={n:Q.length+1,s:sn,t:sec,l:[],a:k?k[1].trim():'',e:''};Q.push(cur);if(k)L=k[2]}
  const x=EXP.exec(L);if(x){cur.e+=x[1].trim();L=cut(L,x);if(!L.trim()){cur.in='e';continue}}
  const a=ANS.exec(L);if(a&&a[1].trim()){cur.a=a[1].replace(/[)）】\]]$/,'').trim();L=cut(L,a);cur.in='';if(!L.trim())continue}
  if(cur.in=='e')cur.e+=L.trim();else if(L.trim())cur.l.push(L.trim())}
 for(const q of Q)if(!q.a){const L=keys.filter(k=>k.n==q.n);q.a=(L.length>1?L.find(k=>k.s==q.s)||L.find(k=>k.s==q.s-1)||L[0]:L[0])?.a||''}
 return Q.map(q=>{const j=q.l.join('　'),{q:s,o}=opts(j),pr=q.l.slice(1).filter(x=>/→|->/.test(x));if(!o.length&&pr.length>1)return build({t:'配對',q:q.l[0],o:pr.map(x=>x.replace(/^[-•・]\s*/,'')),e:q.e});
  return build({t:q.t&&(q.t!='選擇'||o.length)?q.t:'',q:s,o,a:q.a,e:q.e})}).filter(q=>q.q)}
/* 入口：貼上的文字。先試系統自己的格式，再試表格，最後當成考卷 */
function text(t){t=t.replace(/^\uFEFF/,'');if(!t.trim())return{qs:[],er:[]};const n=parse(t);if(n.qs.length&&(n.qs.length>=n.er.length||/^\s*(選擇|是非|填充|配對)\s*\|/m.test(t)))return n;
 const L=t.split('\n').filter(l=>l.trim()),tb=L.filter(l=>l.split('\t').filter(x=>x.trim()).length>2).length;if(tb&&tb>=L.length*.6||L[0]?.includes('\t')&&head([L[0].split('\t')]))return{qs:grid(csv(t,'\t')),er:[]};
 if(head(csv(L[0]||'')))return{qs:grid(csv(t)),er:[]};return{qs:free(t),er:[]}}
async function file(f){if(f.size>2e7)throw new Error('檔案太大了，請分成幾份');const x=f.name.split('.').pop().toLowerCase(),b=await f.arrayBuffer();if(x=='xlsx')return{qs:grid(await xlsx(b)),er:[]};
 if(x=='docx'){const d=await docx(b),g=d.grids.flatMap(grid);return{qs:[...text(d.text).qs,...g],er:[]}}
 if(['xls','doc','ppt','pptx','pdf','odt','ods'].includes(x))throw new Error({xls:'舊版 .xls 請先用 Excel 另存成 .xlsx',doc:'舊版 .doc 請先用 Word 另存成 .docx',pdf:'PDF 請附給 AI，用上面的 prompt 出題'}[x]||'請改存成 .xlsx、.docx 或 .txt');
 let t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(b)}catch(e){t=new TextDecoder('big5').decode(b)}return x=='csv'?{qs:grid(csv(t.replace(/^\uFEFF/,''))),er:[]}:text(t)}
const HEAD=['題型','題目','選項1','選項2','選項3','選項4','選項5','選項6','答案','解說'];
const rows=qs=>{const im=qs.some(q=>q.img);return[[...HEAD,...(im?['圖片代號']:[])],...qs.map(q=>{const o=q.t=='選擇'?q.o:q.t=='配對'?q.p.map(p=>p.join('→')):[];return[q.t,q.q,...Array.from({length:6},(_,i)=>o[i]||''),q.t=='選擇'?String(q.o.indexOf(q.a)+1):q.t=='是非'?q.a:q.t=='填充'?q.a.join('；'):'',q.e||'',...(im?[q.img||'']:[])]})]};
return{text,file,grid,free,rows,csv,HEAD}})();
if(typeof module!='undefined')module.exports=IMP;
