# 高一體育互動題庫

GitHub Pages 版互動題庫，星號收藏使用 Firebase Realtime Database 跨裝置同步。

## 發布到 GitHub Pages

1. 在 GitHub 建立公開 repository：`high1-pe-quiz`。
2. 將此資料夾內的 `index.html` 和 `firebase-stars.js` 上傳到 repository 根目錄並提交。
3. 到 repository 的 **Settings → Pages**，選 **Deploy from a branch**，分支選 `main`，資料夾選 `/ (root)`，按 **Save**。
4. 等待 GitHub Pages 部署完成後，從同一個 Pages 設定頁開啟網站網址。

## Firebase 星號同步

`index.html` 載入同層的 `firebase-stars.js`，並使用專屬 `appId`：`high1-pe-115-midterm2`。星號資料存放於 Firebase Realtime Database 的 `apps/high1-pe-115-midterm2/stars`，其他 appId 的星號不會混在一起。

Firebase Realtime Database 必須已發布允許 `/apps/$appId/stars/$starId` 讀寫的規則。若尚未設定，請回到先前整理的 Firebase 規則指引完成一次性發布。這份題庫的星號對所有訪客共用，任何拿到網站網址的人都能更改星號；錯題與作答紀錄只存在各自的瀏覽器。
