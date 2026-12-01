# Findings — Phase 5 Delivery 驗證(R-503)

端到端測試矩陣(macOS 本機,pack 端 + deploy 端同機模擬):

| # | 場景 | 結果 |
|---|------|------|
| 1 | 初次打包:zip 內全 `.txt`、`.env` 排除、`.env.example` 保留、node_modules 排除、二進位→`.b64.txt`、中文檔名 | PASS |
| 2 | 初始化部署:逐位元組還原(diff -r)、空目錄重建、state 建立 | PASS |
| 3 | 疊代:新增/更新/刪除/修復遺失 正確分類與套用;備份產生 | PASS |
| 4 | 舊包回蓋(s001→s002 目標)被擋 | PASS |
| 5 | 同版重套被擋;--force 放行 | PASS |
| 6 | 本地修改偵測:-y 不可越過、--force 放行;`.env`/node_modules 本地檔不受同步影響 | PASS |
| 7 | 分卷:6k 上限拆 4 卷(各卷 ≤6KB 獨立合法 zip);缺卷精確報號;收齊後逐位元組還原 | PASS |
| 8 | 專案太小時不分卷(單卷)為正確行為 | PASS |
| 9 | --adopt:未加旗標擋下;加旗標後既有檔保留、同名覆蓋 | PASS |
| 10 | Windows 保留檔名(aux.ts)pack 端預檢擋下;--skip-unsafe 剔除續行 | PASS |
| 11 | 竄改偵測:zip 內容被改寫 → SHA-256 不符、指名壞卷、零落地(無 partial write) | PASS |
| 12 | 專案錯置:state 屬他專案 → 擋下 | PASS |
| 13 | dry-run(pack/deploy)不落地、不遞增序號 | PASS |
| 14 | py_compile 語法健檢(兩腳本) | PASS |

未驗證(誠實揭露):
- U-1 Windows 專屬分支:`\\?\` 長路徑前綴與鎖檔(PermissionError)重入路徑 —— 僅能在真 Windows 驗證;程式碼路徑在 macOS 為 no-op / 未觸發。
- U-2 真實郵件閘道行為 —— 附加式 `.txt` 樣式已由使用者現行流程實證(SRC-008),但本工具產物(雙副檔名 + `_ship/` 目錄 + `.b64.txt`)建議首包小量試寄。
