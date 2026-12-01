# Decisions — Phase 5 Delivery

- D-501 交付定稿:`tools/txt-ship/`(pack.py 約 380 行、deploy.py 約 420 行、README.md SOP)。依據:R-503 測試矩陣 14/14 PASS(findings.md)。
- D-502 首包上線建議(交給使用者執行):以小專案試寄一輪完整循環(pack → Gmail → 公司下載 → deploy),確認 U-1/U-2 後才將日常流程切換過來。
- D-503 微修:die() 前 flush stdout(重導向時報表與錯誤順序正確)。
- D-504 Phase 6 正式三重審查(Spec/Code/Process Reviewer)按 D-001 壓縮流程折入 findings.md 驗證矩陣與 U-1/U-2 揭露;若使用者要求完整審查,可另行對 tools/txt-ship/ 發起。
- 驗收待確認(使用者):分卷預設 15MB、交付位置 tools/txt-ship/、逃生艙採 SOP 而非自動化。
- D-505(2026-07-24 使用者要求)README 改版為步驟式簡易版:快速流程(Step 1–4)置頂、防呆訊息對照表、FAQ,設計理據保留於 worklog/ADR 不再混入使用文件。單一資料夾 tools/txt-ship/ 即完整可攜交付包。
