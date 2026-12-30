/* 和伺服器溝通 */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
let onOut=()=>{},onShut=()=>{};
async function api(p,b={}){let r,j;try{r=await fetch('/api/'+p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});j=await r.json()}catch(e){throw new Error('網路斷線了，請確認網路後再按一次')}
 if(!r.ok){const e=new Error(j.err||'伺服器沒有回應，請再試一次');e.code=r.status;if(r.status==401)onOut();if(r.status==423){onShut(e.message);e.code=401}throw e}return j}
let toastT;const toast=t=>{let d=$('#toast');if(!d){d=document.createElement('div');d.id='toast';d.setAttribute('role','status')}(document.querySelector('dialog[open]')||document.body).append(d);d.textContent=t;d.className='on';clearTimeout(toastT);toastT=setTimeout(()=>d.className='',3800)};
