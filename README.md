# 剛好怪獸島

全校一起刷題、收集怪獸、布置小島的網站，給國小老師和學生使用。學生用 iPad 或電腦的瀏覽器就能玩，不用安裝。網站部署在老師自己的 Cloudflare 免費帳號，資料由自己保管。

![大地圖、我的小島、怪獸圖鑑和刷題畫面](浮動介面預覽.png)

## 影片
點連結下載後播放，影片都有字幕。
- [宣傳動畫（1 分鐘）](https://github.com/kentxchang-goedutw/kent-monster-isle/releases/download/v2.8.1/monster-isle-promo.mp4)
- [學生玩法示範（1 分 41 秒）](https://github.com/kentxchang-goedutw/kent-monster-isle/releases/download/v2.8.1/monster-isle-student-demo.mp4)
- [教師後台說明（2 分 23 秒）](https://github.com/kentxchang-goedutw/kent-monster-isle/releases/download/v2.8.1/monster-isle-teacher-guide.mp4)

## 主要功能
**學生**
- 答題喚醒怪獸，收集 113 種怪獸和 307 種道具，布置自己的小島
- 刷題模式、知識塔、每日任務，答對有寶箱和徽章
- 逛同學的小島、送貼圖，和自己的小島合照（照片只在裝置上處理，不上傳）
- 全班一起挑戰怪獸鬥場

**老師**
- 用 AI 協助出題，或匯入 Excel、Word、文字考卷
- 組班、派任務，查看每位學生的答題情形和常錯題目
- 下載錯題測驗卷、學習報告、遊戲介紹單（Word 檔）
- 設定每日遊戲時間，上課時可以臨時開放

**管理者**
- 批次建立帳號、查看 Cloudflare 免費額度用量、備份、還原和重置

## 開始使用
1. 到 [Releases](https://github.com/kentxchang-goedutw/kent-monster-isle/releases/latest) 下載 `monster-isle-site-2.10.0.zip` 並解壓縮。
2. 安裝 [Node.js LTS](https://nodejs.org)，並準備一個免費的 Cloudflare 帳號。
3. Windows 執行 `部署_Windows.bat`，Mac 執行 `部署_Mac.command`。

詳細步驟、更新方式和各項功能說明，請看[使用說明](使用說明.md)。

部署後產生的「部署結果.txt」有管理者密碼，請勿公開。

## 更多畫面
![怪獸鬥場](怪獸鬥場預覽.png)
![小島合照，圖中的臉是畫的](小島合照預覽.png)
![遊戲介紹單和錯題測驗卷](介紹單和測驗卷預覽.png)
![小島變化](小島變化預覽.png)
![100 級獎勵、每日遊戲時間和上課開放](100級和每日時間預覽.png)

其他畫面：[介面](介面預覽.png)、[怪獸考你和主題套組](考你和套組預覽.png)、[等級獎勵](等級獎勵預覽.png)、[題庫管理和守護獸](題庫管理和守護獸預覽.png)、[刷題和分組](刷題和分組預覽.png)、[每日任務、知識塔、夜晚和徽章](2.0新功能預覽.png)。部分圖片是較早版本的畫面，排列可能和現在不同。

## 給開發者
- `網站/src/`：Cloudflare Worker 和 SQLite Durable Object。登入、權限、規則和批改都在伺服器執行，答案不會先傳給學生
- `網站/public/`：學生畫面和教師後台（`/teacher`）
- `網站/public/monsters.js`、`items.js`：怪獸和道具。可以在 `ROWS`、`ITEM_ROWS` 加一行擴充；已發行的不要改順序

本機測試：
```
cd 網站
npm ci
echo TEACHER_PW=test-1234 > .dev.vars
npx wrangler dev
```

## 作者和授權
Made by [阿剛老師](https://kentxchang.blogspot.tw)

本軟體採用[創用 CC 姓名標示-非商業性-相同方式分享 3.0 台灣](https://creativecommons.org/licenses/by-nc-sa/3.0/tw/)授權：歡迎分享與改作，請標示作者、不作商業使用，並以相同方式分享。

其他元件依各自的授權條款使用，見 [LICENSE](LICENSE)。
