/* 暱稱檢查。清單只放在伺服器，學生看不到。老師可在後台「設定」再加自己的詞 */
const BAD=`幹你 幹您 幹恁 幹拎 幹嘛 幹 淦 赶羚羊 趕羚羊 操你 操他 操她 草你 草泥馬 肏 靠北 靠杯 靠背 靠腰 靠夭 哭夭 哭北 哭爸 機掰 雞掰 機八 雞巴 雞八 基掰 積掰 膣屄 懶叫 懶趴 覽趴 爛叫 屌 屄 逼樣 裝逼 傻逼 傻b 煞筆 沙比 傻屄 牛逼 他媽 她媽 你媽 妳媽 尼瑪 你娘 妳娘 林娘 恁娘 拎娘 老母 媽的 罵的 馬的 媽逼 三小 殺小 啥小 洨 去死 找死 死全家 全家死 該死 自殺 殺人 殺死 砍死 打死 屍體 白痴 白癡 白吃 智障 智帳 弱智 低能 腦殘 腦癱 殘廢 神經病 瘋子 廢物 廢渣 垃圾 人渣 敗類 賤人 賤貨 賤 婊 妓 娼 蕩婦 淫 色情 色狼 變態 強姦 強暴 輪姦 性交 做愛 性愛 口交 肛 陰莖 陰道 陰蒂 下體 雞雞 小雞雞 老二 奶子 咪咪 巨乳 乳頭 胸部 打手槍 自慰 射精 精液 高潮 裸體 脫光 約炮 打炮 炮友 援交 保險套 A片 a漫 成人片 謎片 同性戀噁 死gay 死胖子 肥豬 死肥 豬頭 醜八怪 矮冬瓜 黑鬼 番仔 支那 屎 大便 便便 尿尿 放屁 屁眼 屁股 王八 混蛋 渾蛋 混帳 畜生 狗娘 狗雜種 雜種 龜兒子 龜孫 烏龜頭 龜頭 妖孽 毒品 吸毒 大麻 海洛因 安非他命 k他命 賭博 恐怖份子 炸彈 納粹 希特勒 笨蛋 笨豬 蠢 ㄐㄅ ㄍㄋ ㄍㄋㄋ ㄎㄅ ㄎㄧㄠ ㄙㄨㄥ ㄇㄉ ㄋㄇ ㄊㄇ 87分 8+9 八嘎 巴嘎`.split(/\s+/);
const EN=`fuck fuk fck fvck shit sh1t bitch b1tch asshole bastard dick cock pussy cunt penis vagina boob nude porn sex sexy slut whore nigger nigga faggot retard rape hitler nazi suck wtf stfu motherf dumbass jerkoff kms cnm nmsl tmd mdfk gay69 xxx`.split(/\s+/);
const leet=s=>s.replace(/0/g,'o').replace(/[1!|]/g,'i').replace(/3/g,'e').replace(/4|@/g,'a').replace(/5|\$/g,'s').replace(/7/g,'t');
export const clean=s=>String(s||'').normalize('NFKC').replace(/[\s\u200b-\u200f\u2060\ufeff\u00ad]/g,'');
export function nickBad(raw,extra=[],label=''){
 const n=clean(raw),len=[...n].length;
 if(len<2||len>8)return '暱稱要 2 到 8 個字';
 if(!/^[\u3400-\u9fffA-Za-z0-9]+$/.test(n))return '暱稱只能用中文、英文或數字';
 if(/^\d+$/.test(n))return '暱稱不能只有數字';
 const l=n.toLowerCase(),e=leet(l),z=l.replace(/[a-z0-9]/g,'');
 for(const w of[...BAD,...extra].map(x=>x.toLowerCase()).filter(Boolean))if(l.includes(w)||(z.length>1&&z.includes(w)))return '這個暱稱裡有不適合的字詞，請換一個';
 for(const w of EN)if(l.includes(w)||e.includes(w))return '這個暱稱裡有不適合的字詞，請換一個';
 if((String(label).match(/[\u3400-\u9fff]{2,}/g)||[]).some(r=>n.includes(r)))return '為了保護自己，暱稱請不要用真實姓名';
 return ''}
