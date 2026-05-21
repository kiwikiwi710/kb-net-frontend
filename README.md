# KB-Net 前端互動白板

這是一個用於知識建構與共創的互動白板前端專案。支援節點連線、多形狀觀點框、圖片上傳，以及完整的手繪與橡皮擦功能。

## 🛠️ 前置作業 (Prerequisites)

在執行此專案之前，請確保你的電腦（無論是 Windows 或 Mac）已安裝以下環境：
* **Node.js** (建議安裝 LTS 長期維護版)：[前往 Node.js 官網下載](https://nodejs.org/)
* **Git** (用於版本控制與下載專案)

## 🚀 快速啟動 (Getting Started)

請組員依照以下步驟在本地端運行專案：

1. **下載專案**
   開啟終端機 (Terminal / PowerShell)，將此專案 Clone 到本地端並進入資料夾：
   ```bash
   git clone <在這裡貼上你的GitHub專案網址>
   cd <你的專案資料夾名稱>
2. **安裝依賴套件**
   本專案基於 Vite 與 React 構建，並使用了 React Flow 繪圖套件。請執行以下指令安裝所需套件：
   ```bash
   npm install
3. **啟動開發伺服器**
   安裝完成後，啟動本地開發環境：
   ```bash
   npm run dev
終端機會顯示一段網址（通常是 http://localhost:5173/）。請按住鍵盤的 Ctrl 鍵並用滑鼠點擊該網址，即可在瀏覽器中開啟 KB-Net 白板。

📂 專案核心結構
以下為專案的核心檔案結構，方便快速定位需要修改的程式碼：
   ```bash
    kb-net-frontend/
    ├── node_modules/       # npm 套件庫 (執行 npm install 後自動產生)
    ├── public/             # 靜態資源
    ├── src/                # 開發核心目錄
    │   ├── App.jsx         # 主程式入口
    │   ├── main.jsx        # React 掛載點
    │   └── KBBoard.jsx     # ⭐ 核心白板組件 (所有的 UI 與互動邏輯都在這)
    ├── index.html          # 網頁進入點
    ├── package.json        # 專案設定與依賴套件清單
    └── vite.config.js      # Vite 伺服器與打包設定
   ```
🧑‍💻 開發與修改指南 (For Developers)
目前白板的所有核心功能與 UI 排版都集中在單一檔案內：
👉 src/KBBoard.jsx

打開該檔案後，你可以找到以下主要區塊：

頂部工具列：包含手繪、觀點繪製、顏色選擇、圖片上傳等 UI 介面。

React Flow 畫布：處理節點拖曳、連線 (smoothstep) 與磁吸邏輯。

SVG 手繪層：處理自由繪圖與橡皮擦滑動刪除功能。

自定義節點：包含 CustomIdeaNode (多形狀文字框) 與 CustomImageNode (圖片框) 的實作。

未來若要串接 FastAPI 後端（例如實作「✨ 生成整合結果」的 RAG 功能），請直接在 KBBoard.jsx 中尋找 setShowResults(true) 的相關按鈕事件進行 fetch() API 的串接。
