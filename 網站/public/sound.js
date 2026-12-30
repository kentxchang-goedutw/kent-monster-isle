/* 音效：用程式即時產生，不用下載聲音檔。唸題目用平板內建的語音 */
let AC=null;const sndOn=()=>{try{return localStorage.getItem('mi-snd')!='0'}catch(e){return true}},sndSet=v=>{try{localStorage.setItem('mi-snd',v?'1':'0')}catch(e){}};
const wake=()=>{if(!sndOn())return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state=='suspended')AC.resume()}catch(e){}};
document.addEventListener('pointerdown',wake,{passive:true});
/* [頻率, 開始秒數, 長度, 音量, 波形] */
const TONES={ok:[[659,0,.12],[988,.09,.2]],no:[[311,0,.16,.5],[262,.12,.22,.5]],box:[[523,0,.12],[659,.1,.12],[784,.2,.12],[1047,.3,.34]],lv:[[523,0,.14],[523,.14,.1],[784,.24,.16],[1047,.4,.4]],up:[[523,0,.09],[784,.07,.14]],hit:[[180,0,.12,.9,'square'],[660,.05,.12,.5]],egg:[[880,0,.08],[1175,.1,.08],[1568,.2,.1],[2093,.3,.35]],tap:[[700,0,.05,.4]]};
function snd(n){if(!sndOn()||!AC||AC.state!='running')return;const t=AC.currentTime+.01;for(const[f,s,l,v=.8,w='triangle']of TONES[n]||[]){const o=AC.createOscillator(),g=AC.createGain();o.type=w;o.frequency.value=f;g.gain.setValueAtTime(0,t+s);g.gain.linearRampToValueAtTime(v*.16,t+s+.012);g.gain.exponentialRampToValueAtTime(.0008,t+s+l);o.connect(g).connect(AC.destination);o.start(t+s);o.stop(t+s+l+.03)}}
/* 中文和英文分段唸，才會用對的語音 */
const canSay='speechSynthesis'in window&&typeof SpeechSynthesisUtterance!='undefined';
function say(L){if(!canSay)return;const y=speechSynthesis;if(y.speaking||y.pending){y.cancel();return}for(const s of L.flatMap(t=>String(t).replace(/_{2,}/g,'（空格）').match(/[A-Za-z][A-Za-z0-9 ,.'’!?-]*|[^A-Za-z]+/g)||[])){if(!/[\p{L}\p{N}]/u.test(s))continue;const u=new SpeechSynthesisUtterance(s);u.lang=/^[A-Za-z]/.test(s)?'en-US':'zh-TW';u.rate=.9;y.speak(u)}}
const hush=()=>{if(canSay)speechSynthesis.cancel()};
let sayQ=null;const qHead=q=>{sayQ=q;return `<div class="qh"><h2>${esc(q.q)}</h2>${canSay?'<button class="say" data-say aria-label="唸題目給我聽"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9Z" fill="currentColor"/><path d="M15 8q3 4 0 8M18 5q6 7 0 14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg></button>':''}</div>${qPic(q)}`};
const sayNow=()=>sayQ&&say([sayQ.q,...(sayQ.o||[]).map((o,i)=>`${i+1}，${o}。`),...(sayQ.l?['左邊有',...sayQ.l.map(x=>x+'。'),'右邊有',...sayQ.r.map(x=>x+'。')]:[])]);
