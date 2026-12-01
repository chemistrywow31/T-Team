# References — Phase 1 Discovery

## R-001 使用者需求陳述(2026-07-24 對話)

- 內容:公司禁用主流 coding harness;現行人工流程 = 開發完 → 全檔改 `.txt` → zip → email → 公司 Windows 解壓、還原副檔名後執行。
- 打包端 macOS、還原端 Windows;語言含 `.go` / `.py` / `.js` / `.ts`。
- 需求:同一條流程支援「同專案反覆疊代更新」與「新專案初始化」;以腳本實作,概念如 `deploy.py xxxx.zip D:/xxx/xxx/`。
- 用途:Phase 1 需求基線。

## R-002 使用者 Phase 1 提問回覆(2026-07-24 對話)

- 依賴安裝:公司 Windows 端可連內部 Nexus 安裝依賴,但**極少數套件 Nexus 沒有**,需保留夾帶情境。
- 改名樣式:現行人工做法為**附加式**(`main.go` → `main.go.txt`),且**所有檔案**都這樣處理(不限 go/py/js/ts)——雙副檔名樣式已通過閘道驗證。
- 附件上限:以 **Gmail 寄送端上限**為基準考慮,並需支援**分批寄信**(一個 shipment 拆多封)。
- 用途:關閉 F-004 三個分岔點,驅動 Phase 2 設計決策。
