/* 使用量：資料大小直接問資料庫；每天的次數由網站自己數，大約一分鐘存一次，所以是大約的數字。
   免費額度（2026-12 查 Cloudflare 官方文件）：每天 10 萬次連線、寫入 10 萬筆、讀取 500 萬筆，臺灣早上 8 點重新計算；
   每個網站的資料最多 1 GB，整個帳號合計 5 GB。網頁檔案由 Cloudflare 直接提供，不算次數 */
export const FREE={size:1e9,q:1e5,w:1e5,r:5e6};
const day=()=>new Date().toISOString().slice(0,10);
export class Usage{
 constructor(sql){this.raw=sql;this.open=[];this.n=[0,0,0];this.at=Date.now();this.days={}}
 exec(...a){const c=this.raw.exec(...a);this.open.push(c);return c}
 load(){for(const r of this.raw.exec("SELECT v FROM kv WHERE k='use'"))try{this.days=JSON.parse(r.v)}catch(e){}}
 count(){for(const c of this.open){this.n[1]+=c.rowsWritten;this.n[2]+=c.rowsRead}this.open=[]}
 /* 每次連線結束時呼叫 */
 hit(){this.n[0]++;this.count();if(Date.now()-this.at>6e4||this.n[0]>=500)try{this.save()}catch(e){/* 空間滿了也不影響這次的回覆 */}}
 save(){this.count();const d=day(),o=this.days[d]||(this.days[d]=[0,0,0]);this.n[1]++;this.n.forEach((v,i)=>o[i]+=v);this.n=[0,0,0];this.at=Date.now();for(const k of Object.keys(this.days).sort().slice(0,-30))delete this.days[k];this.raw.exec("INSERT OR REPLACE INTO kv VALUES('use',?)",JSON.stringify(this.days))}
 /* 用掉幾成，給後台首頁提醒用 */
 top(){this.count();const o=this.days[day()]||[0,0,0];return Math.round(100*Math.max(this.raw.databaseSize/FREE.size,(o[0]+this.n[0])/FREE.q,(o[1]+this.n[1])/FREE.w,(o[2]+this.n[2])/FREE.r))}
 view(){this.save();const S=[...this.raw.exec("SELECT kind k,COUNT(*) n,SUM(LENGTH(CAST(v AS BLOB))) b FROM obj GROUP BY kind")],s=[...this.raw.exec("SELECT COUNT(*) n,SUM(LENGTH(CAST(info AS BLOB))+LENGTH(CAST(st AS BLOB))+LENGTH(CAST(rec AS BLOB))) b FROM stu")][0];
  return{size:this.raw.databaseSize,free:FREE,today:day(),days:this.days,part:[{k:'stu',n:s.n,b:s.b||0},...S]}}
}
