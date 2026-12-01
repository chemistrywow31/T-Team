# Orca Field Guide

繁體中文的 Orca ADE 使用教學網頁，依 2026-09-24 的 Orca 1.4.209 CLI 與官方文件核對。

## 開啟

直接開啟 `index.html` 即可使用。也可以在儲存庫根目錄執行：

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory orca-guide
```

然後開啟 <http://127.0.0.1:4173>。不需 npm、建置或 API key。

## 內容

- 37 項可搜尋、依類別篩選的功能教學與來源連結。
- 平行開工、完整交接、監督協作三種模式。
- Claude Code × Codex 六步實戰、任務契約與工作責任。
- 可調整角色、路徑、工作空間與驗收條件的協調者範本。
- CLI 速查、DAG、決策關卡、跨主機執行與故障恢復。
- 可複製指令、全站搜尋、手機導覽、交付檢查清單與列印樣式。

## 檔案

`index.html` 為頁面結構；`styles.css` 為響應式樣式；`app.js` 包含實戰內容與互動；`features.js` 為功能索引。`sources/` 保存本次 CLI 內建指南的快照。

本頁不執行教學指令、不啟動 agent、不連接帳號或發布成品。勾選進度儲存在瀏覽器 localStorage。除 Google Fonts 字型及使用者點擊的外部文件外，沒有網路依賴；離線時使用系統備援字型。

列印功能會展開所有功能與實戰步驟；可在瀏覽器列印介面另存 PDF。這不等於已產生或視覺驗證一份 PDF。

## 維護

更新教學前，以實際執行檔重讀 `skills get orca-cli`、`skills get orchestration` 與相關 `--help`。功能來源以 <https://www.onorca.dev/docs> 為主。不要假定後續版本仍保留同一旗標或 UI。

```sh
node --check orca-guide/app.js
node --check orca-guide/features.js
```

教學範例未真正派出 Claude / Codex 執行，也未驗證跨供應商端到端交付；瀏覽器介面測試與命令說明核對應分開理解。
