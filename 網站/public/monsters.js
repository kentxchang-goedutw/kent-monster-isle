/* 怪獸圖鑑資料。要加怪獸：在 ROWS 加一行就好。
   格式：名字|身體|頭飾|眼睛|嘴巴|花紋|顏色|稀有度(1 普通 2 稀有 3 珍藏)   第三階段會自動長出翅膀和光環 */
const PAL={藍:['#4f78c9','#3557a0'],天:['#4fb3df','#2b8bb8'],青:['#3bb7a5','#23877a'],綠:['#7dbf5a','#56963b'],墨:['#4b5a86','#333e63'],紫:['#8e6cc4','#6a4a9e'],莓:['#c0568f','#933b6a'],粉:['#f4a9c0','#d67f9c'],紅:['#ea5a4c','#b93a31'],橘:['#f39a3d','#cc7420'],黃:['#f6cc45','#d0a01f'],米:['#f0dcb4','#cdb283'],棕:['#a8754c','#7e5333'],灰:['#9aa9b2','#74838d'],白:['#eef3f8','#bfcedb'],夜:['#45418f','#302d69']};
const ACC={藍:'#ffd34d',天:'#ff9f7a',青:'#ffe27a',綠:'#f27a9b',墨:'#7fcf8a',紫:'#ffd34d',莓:'#ffe27a',粉:'#fff3dd',紅:'#ffe27a',橘:'#4fb3df',黃:'#ea5a4c',米:'#c8452f',棕:'#8fd06a',灰:'#f2c14e',白:'#7cc3e8',夜:'#ffd34d'};
/* d 外形、f 眼睛高度、t 頭頂高度、w 半寬 */
const BODY={
 圓:{d:'M100 48C146 48 164 84 164 118C164 158 138 176 100 176C62 176 36 158 36 118C36 84 54 48 100 48Z',f:106,t:52,w:64},
 滴:{d:'M100 34C112 64 160 84 160 126C160 160 134 178 100 178C66 178 40 160 40 126C40 84 88 64 100 34Z',f:116,t:50,w:60},
 方:{d:'M58 54H142Q162 54 162 74V154Q162 176 142 176H58Q38 176 38 154V74Q38 54 58 54Z',f:104,t:56,w:62},
 高:{d:'M100 38C134 38 146 62 146 92V146C146 168 128 178 100 178C72 178 54 168 54 146V92C54 62 66 38 100 38Z',f:92,t:42,w:46},
 雲:{d:'M62 82C64 52 104 42 122 62C148 58 164 80 158 102C176 118 170 150 146 154C134 178 100 180 88 168C62 178 36 162 42 138C24 120 36 88 62 82Z',f:106,t:58,w:62},
 蛋:{d:'M100 40C132 40 158 96 156 128C154 162 130 177 100 177C70 177 46 162 44 128C42 96 68 40 100 40Z',f:106,t:46,w:54},
 扁:{d:'M100 78C156 78 180 104 180 134C180 164 150 176 100 176C50 176 20 164 20 134C20 104 44 78 100 78Z',f:120,t:82,w:80},
 幽:{d:'M100 40C144 40 156 76 156 110V166Q146 184 134 168Q122 154 111 170Q100 186 89 170Q78 154 66 168Q54 184 44 166V110C44 76 56 40 100 40Z',f:98,t:46,w:56},
 山:{d:'M100 44C116 44 124 58 134 80C148 110 170 134 170 154C170 172 156 177 140 177H60C44 177 30 172 30 154C30 134 52 110 66 80C76 58 84 44 100 44Z',f:116,t:50,w:66},
 星:{d:'M100 34Q112 36 120 66Q124 76 134 77Q168 78 172 90Q174 102 150 120Q142 127 145 137Q156 168 146 176Q134 182 110 164Q100 158 90 164Q66 182 54 176Q44 168 55 137Q58 127 50 120Q26 102 28 90Q32 78 66 77Q76 76 80 66Q88 36 100 34Z',f:108,t:44,w:50},
 豆:{d:'M84 44C126 34 150 62 148 92C147 108 160 118 160 138C160 166 132 178 98 177C62 176 40 158 44 130C46 114 54 108 52 88C50 64 62 50 84 44Z',f:98,t:46,w:54}};
/* 頭飾：以 (100,60) 為頭頂 */
const TOP={
 無:()=>'',
 葉:(c,d,a)=>`<path d="M100 62C98 42 98 32 102 22" stroke="${d}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M102 28C118 4 146 8 150 16C142 38 120 42 102 28ZM102 28C88 8 66 10 62 18C68 36 88 40 102 28Z" fill="#6fc36a"/>`,
 角:(c,d,a)=>`<path d="M62 74C40 62 34 38 42 24C54 36 76 44 84 58ZM138 74C160 62 166 38 158 24C146 36 124 44 116 58Z" fill="${a}"/>`,
 兔:(c,d,a)=>`<path d="M68 72C50 40 54 8 68 6C84 10 92 40 92 62ZM132 72C150 40 146 8 132 6C116 10 108 40 108 62Z" fill="${c}"/><path d="M72 58C62 38 64 18 69 16C78 22 84 42 84 56ZM128 58C138 38 136 18 131 16C122 22 116 42 116 56Z" fill="${a}"/>`,
 貓:(c,d,a)=>`<path d="M48 88Q40 48 46 30Q50 26 56 30Q78 42 90 60ZM152 88Q160 48 154 30Q150 26 144 30Q122 42 110 60Z" fill="${c}"/><path d="M56 68Q50 50 54 42Q68 48 76 58ZM144 68Q150 50 146 42Q132 48 124 58Z" fill="${a}"/>`,
 熊:(c,d,a)=>`<circle cx="60" cy="62" r="20" fill="${d}"/><circle cx="140" cy="62" r="20" fill="${d}"/><circle cx="60" cy="62" r="10" fill="${a}"/><circle cx="140" cy="62" r="10" fill="${a}"/>`,
 晶:(c,d,a)=>`<path d="M100 8L122 34L100 68L78 34Z" fill="${a}"/><path d="M100 8V68L78 34Z" fill="#fff" opacity=".45"/><path d="M58 38L73 50L64 74L48 56ZM142 38L127 50L136 74L152 56Z" fill="${a}"/>`,
 燈:(c,d,a)=>`<path d="M100 62C100 40 126 44 128 28" stroke="${d}" stroke-width="6" fill="none"/><circle cx="129" cy="20" r="15" fill="${a}"/><circle cx="124" cy="15" r="5" fill="#fff"/>`,
 鰭:(c,d,a)=>`<path d="M70 68C74 36 92 18 116 8C106 30 124 42 132 66Z" fill="${a}"/><path d="M96 30L92 62M108 30L112 62" stroke="${d}" stroke-width="3" opacity=".5"/>`,
 瓦:(c,d,a)=>`<path d="M24 68C50 64 70 42 100 16C130 42 150 64 176 68C172 80 158 82 144 78H56C42 82 28 80 24 68Z" fill="${a}"/><path d="M60 72Q84 54 98 28M140 72Q116 54 102 28" stroke="#17324a" opacity=".25" stroke-width="4" fill="none"/><circle cx="100" cy="16" r="8" fill="${d}"/>`,
 觸:(c,d,a)=>`<path d="M84 62C80 40 66 38 62 26M116 62C120 40 134 38 138 26" stroke="${d}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="60" cy="22" r="10" fill="${a}"/><circle cx="140" cy="22" r="10" fill="${a}"/>`,
 火:(c,d,a)=>`<path d="M100 2C104 24 130 30 130 50C130 66 116 72 100 72C84 72 70 66 70 50C70 38 80 36 82 22C90 26 94 16 100 2Z" fill="#f2543d"/><path d="M101 30C104 42 116 44 115 56C114 66 108 70 100 70C92 70 86 64 87 56C88 48 98 44 101 30Z" fill="#ffd34d"/>`,
 冠:(c,d,a)=>`<path d="M62 66L56 26L80 44L100 16L120 44L144 26L138 66Q100 76 62 66Z" fill="#ffd34d"/><path d="M100 16L120 44L144 26L138 66Q120 71 104 71Z" fill="#d99a1b" opacity=".45"/><circle cx="100" cy="56" r="6" fill="#ea5a4c"/><circle cx="78" cy="55" r="4" fill="#4fb3df"/><circle cx="122" cy="55" r="4" fill="#4fb3df"/>`,
 菇:(c,d,a)=>`<path d="M34 72C34 32 66 14 100 14C134 14 166 32 166 72Q100 92 34 72Z" fill="#ea5a4c"/><g fill="#fff"><circle cx="70" cy="46" r="10"/><circle cx="106" cy="30" r="8"/><circle cx="136" cy="54" r="11"/><circle cx="100" cy="62" r="7"/></g>`,
 花:(c,d,a)=>`<g fill="${a}">${[0,72,144,216,288].map(r=>`<ellipse cx="100" cy="16" rx="11" ry="16" transform="rotate(${r} 100 36)"/>`).join('')}</g><circle cx="100" cy="36" r="10" fill="#f39a3d"/><path d="M100 50V66" stroke="#56963b" stroke-width="6"/>`,
 鹿:(c,d,a)=>`<path d="M80 66C72 44 58 42 52 18M66 44C54 44 46 40 42 32M120 66C128 44 142 42 148 18M134 44C146 44 154 40 158 32" stroke="#a8754c" stroke-width="8" fill="none" stroke-linecap="round"/>`,
 刺:(c,d,a)=>`<path d="M46 88L40 54L64 66L66 32L88 52L100 18L112 52L134 32L136 66L160 54L154 88Z" fill="${a}" stroke="${a}" stroke-width="5" stroke-linejoin="round"/>`,
 帽:(c,d,a)=>`<path d="M100 14L168 40L100 66L32 40Z" fill="#2b3550"/><path d="M64 52V70Q100 86 136 70V52L100 66Z" fill="#17203a"/><path d="M100 40L150 48V74" stroke="#ffd34d" stroke-width="4" fill="none"/><circle cx="150" cy="78" r="6" fill="#ffd34d"/>`,
 獨:(c,d,a)=>`<path d="M100 0L116 64H84Z" fill="${a}"/><path d="M92 34L109 28M88 50L113 42" stroke="#fff" stroke-width="5"/>`,
 羽:(c,d,a)=>`<path d="M98 64C76 50 70 26 80 8C94 20 102 42 98 64ZM100 64C94 36 104 12 118 2C124 24 118 48 100 64ZM102 66C110 46 126 34 144 32C142 50 126 64 102 66Z" fill="${a}"/>`,
 蝶:(c,d,a)=>`<path d="M100 56C80 26 48 30 52 52C54 72 82 72 100 56C118 72 146 72 148 52C152 30 120 26 100 56Z" fill="${a}"/><circle cx="100" cy="55" r="9" fill="${d}"/>`,
 毛:(c,d,a)=>`<path d="M40 78C38 36 78 16 104 26C140 18 164 46 160 78C146 66 140 74 128 64C116 74 106 60 94 68C80 60 72 74 62 66C54 72 48 68 40 78Z" fill="${a}"/>`,
 筆:(c,d,a)=>`<g transform="rotate(24 100 60)"><path d="M90 60V20L100 2L110 20V60Z" fill="#ffd34d"/><path d="M90 20L100 2L110 20Z" fill="#f0dcb4"/><path d="M96 10L100 2L104 10Z" fill="#17203a"/><path d="M90 52H110V62H90Z" fill="#f4a9c0"/></g>`,
 圈:(c,d,a)=>`<ellipse cx="100" cy="28" rx="36" ry="11" fill="none" stroke="#ffd34d" stroke-width="8"/>`};
const INK='#1c2436';
const EYE={
 亮:'<circle cx="78" cy="0" r="15" fill="#fff"/><circle cx="122" cy="0" r="15" fill="#fff"/><circle cx="80" cy="2" r="10"/><circle cx="120" cy="2" r="10"/><circle cx="83" cy="-3" r="4" fill="#fff"/><circle cx="123" cy="-3" r="4" fill="#fff"/>',
 豆:'<circle cx="78" cy="0" r="8"/><circle cx="122" cy="0" r="8"/><circle cx="81" cy="-3" r="3" fill="#fff"/><circle cx="125" cy="-3" r="3" fill="#fff"/>',
 笑:'<path d="M66 4Q78-14 90 4M110 4Q122-14 134 4" fill="none" stroke="#1c2436" stroke-width="6" stroke-linecap="round"/>',
 睏:'<circle cx="78" cy="0" r="14" fill="#fff"/><circle cx="122" cy="0" r="14" fill="#fff"/><path d="M64 0A14 14 0 0 0 92 0ZM108 0A14 14 0 0 0 136 0Z"/><path d="M62-1H94M106-1H138" stroke="#1c2436" stroke-width="5" stroke-linecap="round"/>',
 獨:'<circle cx="100" cy="-2" r="26" fill="#fff"/><circle cx="101" cy="0" r="16"/><circle cx="107" cy="-7" r="6" fill="#fff"/>',
 鏡:'<circle cx="77" cy="0" r="19" fill="#fff" stroke="#1c2436" stroke-width="5"/><circle cx="123" cy="0" r="19" fill="#fff" stroke="#1c2436" stroke-width="5"/><path d="M96-2H104" stroke="#1c2436" stroke-width="5"/><circle cx="80" cy="2" r="8"/><circle cx="120" cy="2" r="8"/>',
 兇:'<circle cx="78" cy="2" r="14" fill="#fff"/><circle cx="122" cy="2" r="14" fill="#fff"/><circle cx="82" cy="4" r="8"/><circle cx="118" cy="4" r="8"/><path d="M62-16L92-6M138-16L108-6" stroke="#1c2436" stroke-width="7" stroke-linecap="round"/>',
 星:'<g fill="#ffd34d" stroke="#1c2436" stroke-width="3" stroke-linejoin="round"><path id="e" d="M78-16L83-5L94-4L86 4L89 15L78 9L67 15L70 4L62-4L73-5Z"/><path d="M122-16L127-5L138-4L130 4L133 15L122 9L111 15L114 4L106-4L117-5Z"/></g>'.replace(' id="e"','')};
const MOUTH={
 笑:'<path d="M88 18Q100 34 112 18Z" fill="#c23b4a" stroke="#1c2436" stroke-width="4" stroke-linejoin="round"/>',
 微:'<path d="M88 20Q100 30 112 20" fill="none" stroke="#1c2436" stroke-width="4.5" stroke-linecap="round"/>',
 牙:'<path d="M84 19Q100 30 116 19" fill="none" stroke="#1c2436" stroke-width="4.5" stroke-linecap="round"/><path d="M88 22L92 33L97 25ZM112 22L108 33L103 25Z" fill="#fff" stroke="#1c2436" stroke-width="2"/>',
 喙:'<path d="M86 15Q100 8 114 15L100 32Z" fill="#f39a3d" stroke="#1c2436" stroke-width="3" stroke-linejoin="round"/>',
 喔:'<ellipse cx="100" cy="23" rx="7" ry="8" fill="#c23b4a" stroke="#1c2436" stroke-width="4"/>',
 貓:'<path d="M84 18Q92 29 100 19Q108 29 116 18" fill="none" stroke="#1c2436" stroke-width="4.5" stroke-linecap="round"/>'};
const MARK={
 無:()=>'',
 肚:()=>'<ellipse cx="98" cy="160" rx="40" ry="32" fill="#fff" opacity=".45"/>',
 點:a=>`<g fill="${a}" opacity=".9"><circle cx="50" cy="138" r="8"/><circle cx="150" cy="134" r="9"/><circle cx="138" cy="158" r="6"/><circle cx="64" cy="160" r="6"/><circle cx="146" cy="84" r="6"/></g>`,
 紋:a=>`<path d="M20 146Q60 130 100 148T190 142M20 166Q60 150 100 168T190 162" stroke="${a}" stroke-width="9" fill="none" opacity=".85"/>`,
 格:a=>`<path d="M20 146H180M20 166H180M60 138V190M100 138V190M140 138V190" stroke="#fff" stroke-width="4" opacity=".55"/>`,
 鱗:a=>`<g fill="none" stroke="#fff" stroke-width="4" opacity=".55"><path d="M40 142q10 12 20 0q10 12 20 0q10 12 20 0q10 12 20 0q10 12 20 0q10 12 20 0M50 158q10 12 20 0q10 12 20 0q10 12 20 0q10 12 20 0q10 12 20 0"/></g>`,
 星:a=>`<path d="M100 138L106 151L120 152L109 161L113 175L100 167L87 175L91 161L80 152L94 151Z" fill="${a}"/>`,
 心:a=>`<path d="M100 172C78 158 80 142 91 142Q98 142 100 149Q102 142 109 142C120 142 122 158 100 172Z" fill="${a}"/>`};
const ROWS={
國語:`墨墨|滴|葉|亮|微|肚|墨|1
頁頁兔|圓|兔|亮|微|肚|粉|1
筆筆|高|筆|豆|笑|紋|黃|1
逗逗|滴|觸|笑|微|點|青|1
句號寶|圓|圈|豆|喔|無|白|1
成語龜|扁|帽|鏡|微|鱗|綠|1
字典熊|圓|熊|鏡|微|肚|棕|1
詩詩雀|蛋|羽|豆|喙|肚|天|1
故事貓|圓|貓|笑|貓|紋|橘|1
書書怪|方|葉|睏|牙|格|米|1
部首獸|山|角|兇|牙|點|灰|1
造句蟲|豆|觸|亮|笑|紋|綠|1
毛筆狐|蛋|毛|亮|貓|肚|紅|2
標點鬼|幽|圈|獨|喔|無|紫|2
注音鳥|蛋|花|亮|喙|點|粉|2
朗讀鹿|高|鹿|亮|笑|心|棕|2
謎語獅|圓|毛|兇|貓|肚|黃|2
作文龍|山|角|鏡|牙|鱗|青|2
萬卷鯨|扁|冠|笑|笑|肚|藍|3
文曲星|星|帽|星|笑|星|夜|3`,
數學:`方方|方|晶|亮|笑|肚|橘|1
角角龍|圓|角|亮|笑|點|莓|1
加加|方|葉|笑|笑|心|綠|1
減減|扁|無|睏|微|紋|天|1
圓周兔|圓|兔|鏡|貓|格|白|1
三角丁|山|晶|豆|微|格|青|1
尺尺蟲|高|觸|亮|喔|格|黃|1
量杯怪|方|燈|獨|笑|紋|天|1
骰骰|方|無|豆|笑|點|紅|1
時鐘鴨|蛋|圈|亮|喙|肚|米|1
分數餅|圓|菇|笑|微|格|棕|1
倍倍蛙|扁|觸|亮|笑|點|綠|1
算盤蟹|扁|刺|豆|牙|點|紅|2
對稱蝶|蛋|蝶|亮|微|紋|紫|2
質數狼|山|貓|兇|牙|無|灰|2
機率貓|方|貓|星|貓|星|夜|2
立方魔|方|角|獨|牙|格|紫|2
公因熊|雲|熊|亮|笑|心|米|2
無限蛇|豆|冠|睏|牙|鱗|青|3
黃金獨角|山|獨|星|笑|星|黃|3`,
自然:`泡泡魚|圓|鰭|亮|喔|鱗|天|1
芽芽|高|葉|亮|笑|肚|綠|1
蘑蘑|高|菇|豆|微|無|米|1
小火苗|滴|火|亮|笑|肚|橘|1
雨滴滴|滴|無|笑|笑|紋|藍|1
朵朵|圓|花|笑|微|點|綠|1
石頭丸|扁|葉|睏|微|點|灰|1
棉花雲|雲|無|睏|喔|肚|白|1
毛毛蟲寶|豆|觸|亮|貓|紋|綠|1
瓢瓢蟲|扁|觸|豆|笑|點|紅|1
蝌蝌|滴|鰭|亮|微|肚|墨|1
仙人掌仔|高|花|豆|喔|格|青|1
刺刺蝟|扁|刺|亮|貓|肚|棕|2
雷雷獸|雲|獨|兇|牙|紋|黃|2
彩虹獺|豆|熊|笑|笑|紋|天|2
月光蛾|蛋|觸|睏|微|星|紫|2
珊瑚鹿|圓|鹿|亮|喔|點|粉|2
冰晶狐|山|貓|亮|貓|肚|白|2
火山龜|扁|火|兇|牙|鱗|莓|3
森林王|山|鹿|睏|微|心|綠|3`,
社會:`瓦瓦|方|瓦|亮|微|肚|米|1
石敢寶|高|角|豆|牙|格|灰|1
燈籠仔|圓|瓦|笑|笑|紋|紅|1
郵筒弟|高|無|亮|喔|紋|綠|1
地圖狗|方|熊|豆|貓|格|米|1
指南針|圓|晶|獨|微|星|白|1
茶壺伯|扁|圈|睏|喔|心|棕|1
市場雞|蛋|毛|亮|喙|點|橘|1
鐵道獸|方|燈|兇|笑|紋|墨|1
橋橋怪|扁|獨|笑|微|格|紅|1
陶陶|蛋|葉|睏|微|紋|棕|1
風獅仔|圓|毛|亮|牙|心|橘|1
黑熊巡守|圓|熊|兇|笑|心|墨|2
石虎|蛋|貓|亮|貓|點|棕|2
藍鵲|蛋|羽|亮|喙|紋|藍|2
梅花鹿|高|鹿|豆|微|點|橘|2
平安魚|扁|冠|笑|微|鱗|粉|2
城門獸|方|刺|兇|牙|格|灰|2
玉山神龜|山|晶|睏|微|鱗|青|3
時光旅人|幽|帽|鏡|微|星|紫|3`,
英語:`燈燈|高|燈|亮|笑|肚|紅|1
呼呼|雲|貓|睏|貓|肚|天|1
Apple Boo|圓|葉|豆|笑|心|紅|1
Banana Bop|豆|無|笑|笑|紋|黃|1
Cookie Coo|圓|無|亮|笑|點|棕|1
Dino Doo|蛋|刺|亮|牙|肚|綠|1
Echo|幽|無|豆|喔|紋|天|1
Foxy|山|貓|笑|微|肚|橘|1
Giggle|扁|花|笑|笑|點|粉|1
Hoppy|高|兔|亮|微|心|青|1
Jelly|幽|菇|豆|微|點|粉|1
Kiwi Kid|蛋|觸|豆|喙|點|棕|1
Lemon Leo|滴|毛|亮|貓|肚|黃|2
Moon Moo|扁|角|睏|微|點|白|2
Ninja Nut|豆|刺|兇|微|無|墨|2
Ocean Owl|蛋|熊|鏡|喙|鱗|藍|2
Pirate Pop|方|帽|獨|牙|心|莓|2
Robo Rex|方|觸|星|牙|格|灰|2
Queen Quack|滴|冠|笑|喙|心|白|3
Storm Drake|雲|角|兇|牙|鱗|夜|3`,
特別:`星塵龍|圓|晶|星|笑|星|夜|3
忘忘|雲|兔|亮|微|肚|紫|3
生日糕|方|火|笑|笑|點|粉|2
雪人阿福|圓|帽|豆|微|心|白|2
南瓜嘟|扁|葉|兇|牙|紋|橘|2
年獸寶|圓|刺|亮|牙|鱗|紅|3
畢業鶚|高|帽|鏡|喙|星|藍|3
全勤蜂|蛋|觸|笑|微|紋|黃|2
好學魂|幽|火|星|笑|心|天|3
校長獅|山|冠|鏡|貓|心|橘|3
曙光獸|雲|獨|星|笑|心|粉|3
雷霆王|山|刺|兇|牙|鱗|藍|3
島嶼守護神|高|冠|星|牙|星|紅|3`};
const MON=[];for(const s in ROWS)ROWS[s].split('\n').forEach((r,i)=>{const[n,b,t,e,m,k,c,q]=r.split('|');MON.push({id:s+i,n,s,b,t,e,m,k,c,q:+q})});
const HOW={星塵龍:'完成老師任務',忘忘:'全校趕走迷霧',生日糕:'練習滿 30 天',雪人阿福:'十二月答題',南瓜嘟:'十月答題',年獸寶:'一月下旬到二月中答題',畢業鶚:'六年級五、六月答題',全勤蜂:'練習滿 7 天',好學魂:'找回 20 隻迷路怪獸',校長獅:'集滿 50 種怪獸',曙光獸:'升到第 50 級',雷霆王:'升到第 75 級',島嶼守護神:'升到第 100 級'};
let uid=0;
/* f = 1 幼年 2 成長 3 完全體 */
/* 鬥場的大怪獸被打中：星星飛過去、爆開、閃白、晃動、冒出分數。box 是放怪獸的格子，n 是這次答對幾題，mine 是自己打中的 */
const HSTAR='<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 2l11 25 26-12-11 26 22 12-24 8 8 27-25-13-14 23-7-26-28 6 15-23L2 40l27-5L24 9l20 16Z" fill="#ffd34d" stroke="#f2543d" stroke-width="6" stroke-linejoin="round"/></svg>';
function hitFx(box,n=1,mine=false){const g=box&&box.querySelector('.giant');if(!g)return;let w=box.querySelector('.hfx');if(!w){w=document.createElement('div');w.className='hfx';w.setAttribute('aria-hidden','true');box.append(w)}
 g.classList.remove('ouch','ouch2');void g.offsetWidth;const c=mine||n>2?'ouch2':'ouch';g.classList.add(c,'hurt');clearTimeout(g.ht);g.ht=setTimeout(()=>g.classList.remove(c,'hurt'),mine?760:620);
 const f=g.querySelector('.fc');if(f&&!g.querySelector('.hu'))f.insertAdjacentHTML('afterend','<g class="hu" fill="none" stroke="#1c2436" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M66-12L86 0L66 12M134-12L114 0L134 12"/><ellipse cx="100" cy="25" rx="9" ry="10" fill="#c23b4a" stroke-width="4"/></g>');
 const k=Math.min(4,Math.max(1,n)),R=(a,b)=>a+Math.random()*(b-a);while(w.children.length>12)w.firstChild.remove();
 for(let i=0;i<k;i++){const x=R(28,68),y=R(26,64),d=i*110,e=document.createElement('div');e.className='hx'+(mine&&!i?' me':'');e.style.cssText=`left:${x}%;top:${y}%;--d:${d}ms;--sx:${R(-160,160)|0}px`;e.innerHTML=`<i class="shot">${HSTAR}</i><i class="boom">${HSTAR}</i>${[0,1,2,3,4].map(j=>`<i class="bit" style="--r:${j*72+R(0,40)|0}deg"></i>`).join('')}${i?'':`<b>${n>1?`打中 ${n} 下`:'打中！'}</b>`}`;w.append(e);setTimeout(()=>e.remove(),1300+d)}}
function drawMon(m,f=1,cls='m',attr=''){
 if(m.img)return `<svg class="${cls}" ${attr} viewBox="-6 -14 212 212" role="img" aria-label="${escH(m.n)}"><ellipse cx="100" cy="186" rx="${[0,42,54,64][f]}" ry="8" fill="#0b3f4b" opacity=".2"/><image href="${m.img}" x="${[0,34,18,2][f]}" y="${[0,58,28,0][f]}" width="${[0,132,164,196][f]}" height="${[0,128,158,188][f]}" preserveAspectRatio="xMidYMax meet"/></svg>`;
 const B=BODY[m.b],[c,d]=PAL[m.c],a=ACC[m.c],k='c'+uid++,s=[0,.72,.88,1][f],w=B.w;
 const wing=f>2?(m.q>1?`<path d="M${104-w} 120C${70-w} 60 ${50-w} 66 ${46-w} 96Q${52-w} 104 ${46-w} 118Q${58-w} 122 ${58-w} 136Q${84-w} 144 ${108-w} 142ZM${96+w} 120C${130+w} 60 ${150+w} 66 ${154+w} 96Q${148+w} 104 ${154+w} 118Q${142+w} 122 ${142+w} 136Q${116+w} 144 ${92+w} 142Z" fill="${a}"/>`:`<path d="M${106-w} 124C${72-w} 78 ${58-w} 104 ${66-w} 142C${80-w} 150 ${94-w} 146 ${108-w} 140ZM${94+w} 124C${128+w} 78 ${142+w} 104 ${134+w} 142C${120+w} 150 ${106+w} 146 ${92+w} 140Z" fill="${a}"/>`):'';
 return `<svg class="${cls}" ${attr} viewBox="-6 -14 212 212" role="img" aria-label="${escH(m.n)}"><defs><clipPath id="${k}"><path d="${B.d}"/></clipPath></defs><ellipse cx="100" cy="185" rx="${w*s}" ry="8" fill="#0b3f4b" opacity=".22"/><g transform="translate(${100-100*s} ${184-184*s}) scale(${s})">${wing}
 ${m.b=='幽'?'':`<ellipse cx="${100-w*.42}" cy="177" rx="17" ry="9" fill="${d}"/><ellipse cx="${100+w*.42}" cy="177" rx="17" ry="9" fill="${d}"/>`}
 ${['角','兔','貓','熊','刺','晶','鹿'].includes(m.t)?`<g transform="translate(0 ${B.t-54})">${TOP[m.t](c,d,a)}</g>`:''}
 <path d="${B.d}" fill="${c}"/><g clip-path="url(#${k})">${MARK[m.k](a)}<path d="M184 30C176 122 146 168 20 174V204H204V30Z" fill="${d}" opacity=".5"/><ellipse cx="${100-w*.5}" cy="${B.f-32}" rx="13" ry="7" transform="rotate(-34 ${100-w*.5} ${B.f-32})" fill="#fff" opacity=".6"/></g>
 ${['角','兔','貓','熊','刺','晶','鹿'].includes(m.t)?'':`<g transform="translate(0 ${B.t-54})">${TOP[m.t](c,d,a)}</g>`}
 ${f>1&&m.b!='星'?`<path d="M${108-w} 130Q${90-w} 136 ${88-w} 150M${92+w} 130Q${110+w} 136 ${112+w} 150" stroke="${c}" stroke-width="13" fill="none" stroke-linecap="round"/>`:''}
 <g transform="translate(0 ${B.f})" fill="${INK}"><g class="fc">${EYE[m.e]}${MOUTH[m.m]}</g><g fill="#ff8d8d" opacity=".65"><circle cx="59" cy="17" r="6.5"/><circle cx="141" cy="17" r="6.5"/></g></g>
 ${f>2?`<g fill="#ffd34d"><path d="M26 34l4 10 10 4-10 4-4 10-4-10-10-4 10-4ZM176 22l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/></g>`:''}</g></svg>`}

globalThis.MON_DATA=MON;
