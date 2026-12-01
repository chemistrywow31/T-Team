# Decisions — Phase 1 Discovery

- D-001 諮詢等級定為 **Level 1–2**(純工具/流程設計,無 AI / 多代理成分),範疇分類 **Lake**(可一次做完整版)。依 CLAUDE.md 採壓縮流程:主迴圈兼任 Coordinator / Requirements Analyst,Source Registry 於 Phase 2 採 Level 1–3 輕量格式。
  - Phase 2.5 觸發評估(依規則須記錄):(1) 非多代理架構 ✗ (2) 非 >10K 使用者生產系統 / 金融法遵流程 ✗ (3) 使用者未要求對抗辯論 ✗ (4) 分析信心無 Medium 以下自旗 ✗ → **不觸發**。
  - 依據:F-001~F-004 均為常規工程事實。
- D-002 方向定為「manifest 驅動的 pack.py / deploy.py 雙腳本(純標準庫、單檔)」,而非裸改名+覆蓋解壓、亦非 git bundle:保持 zip 內容全為真文字以沿用已驗證閘道通過性(F-001),並滿足疊代同步三需求(F-003)。**狀態:待使用者確認。**
- D-003 三個分岔點定案(依 R-002 / F-005~F-007):
  - (a) 依賴:預設不打包依賴,公司端經 Nexus 還原;保留 `ship-deps/` 逃生艙慣例(SOP 文件化,不做自動化)。
  - (b) 改名:附加式 `xxx.txt` 為唯一模式;raw/base64 以內容嗅探判定,不以副檔名白名單。
  - (c) 分卷:以 Gmail 寄送端上限為基準設保守預設,產出多個獨立合法 zip 供分批寄信;精確預設值於 Phase 2 依來源查證後定(見 phase-2-analysis)。
- D-004 **Phase 1 complete**。需求與硬限制全數確認,使用者回覆即為方向確認(未反對 manifest 雙腳本方向,並追加分批寄信需求)。依 D-001 壓縮流程進入 Phase 2/3(輕量分析與定案)→ 交付(腳本 + SOP)。
