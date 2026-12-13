# 🌾 校園營養午餐線上展覽互動 NPC —「飯糰小農」

本專案為線上虛擬展覽設計的 3D 互動導覽 NPC 網頁元件，支援直接部署至 **GitHub Pages**，並透過網址參數切換「中央展間」與「主題四展區」兩種導覽模式。

## 📁 專案檔案結構

```text
riceball-npc/
├── index.html          # 網頁主架構
├── style.css           # 展覽專屬色票與對話框樣式
├── app.js              # Three.js 3D 渲染、對話腳本與集章接口邏輯
├── models/             # 3D 模型資料夾（請將 Blender 匯出的模型放於此）
│   └── riceball.glb    # （選用）從 吉祥物.blend 匯出的 glTF 2.0 3D 模型
└── README.md           # 部署與使用說明
```

## 🚀 如何放入你的 Blender 3D 模型 (`吉祥物.blend`)

1. 在 Blender 中開啟你的 `吉祥物.blend`。
2. 點選左上角選單 **`File` > `Export` > `glTF 2.0 (.glb/.gltf)`**。
3. 格式選擇 **`glTF Binary (.glb)`**，檔名存為 **`riceball.glb`**，放入專案中的 `models/` 資料夾內。
4. *(貼心防呆：若尚未放入 `riceball.glb`，網頁會自動啟用內建的 3D 飯糰小農備援模型，確保畫面正常運作。)*

## 🔗 GitHub Pages 上架與網址參數切換 (方案 B)

上傳至 GitHub 並開啟 **Settings > Pages** 後，你會獲得一組網址（假設為 `https://你的帳號.github.io/riceball-npc/`），可透過以下參數嵌入不同展間：

1. **中央展間 NPC（總入口開場）**
   ```text
   https://你的帳號.github.io/riceball-npc/?mode=central
   ```
2. **主題展區 NPC（含四站導覽、動線提醒、名詞小百科、集章收束）**
   ```text
   https://你的帳號.github.io/riceball-npc/?mode=zone
   ```
3. **透明背景模式（適合直接嵌入 Expoblocks 等元宇宙空間浮動視窗）**
   在網址後方加上 `&bg=transparent`，例如：
   ```text
   https://你的帳號.github.io/riceball-npc/?mode=zone&bg=transparent
   ```

## 🏅 《展覽手冊》集章成果自動連動接口

主題展區 NPC 內建「雙軌制」集章確認機制（自動感應 + 手動備案按鈕）：

* **方式 1：跨視窗訊息通訊 (`postMessage`)**（推薦用於 iframe 嵌入）
  當觀展者在《展覽手冊》網頁集滿四個印章時，執行以下 JavaScript 通知 NPC：
  ```javascript
  npcIframe.contentWindow.postMessage({ type: 'STAMPS_COMPLETED' }, '*');
  ```
* **方式 2：網址參數觸發**
  從手冊跳轉回展區時，帶入 `?mode=zone&completed=true` 即可自動顯示集章完成收束台詞。
* **方式 3：同網域 `localStorage` 連動**
  在手冊網頁寫入 `localStorage.setItem('lunch_exhibition_stamps_completed', 'true')`，NPC 會自動同步狀態。
