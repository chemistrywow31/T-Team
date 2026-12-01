# Decisions — Phase 6 Review(發現處置)
# Task: sar-llm-pipeline-architecture · Date: 2026-07-25

## RV1 — [Spec B-1] 已修:token 決策抽出為 ADR-009
新增 `adrs/adr-009.md`(DPAPI token 落地,完整 Nygard 六節);ADR-008 改題並移除 token 內容;spec.md ADR 索引、模組對應表(§4)、§6.1 註記、§8 表、§10 Tech Radar、C4 legend 之 ADR-008 token 引用全數改指 ADR-009。評證:RF2-1。

## RV2 — [Spec C-1] 已修:SRC-013 補登 + ADR-002 改引
registry 新增 SRC-013(internal,R6 使用者實地確認:Nexus go get+pip、兩台 GPU PC、單一模型定案;unverified_flag 註記 Go toolchain 本體未實測)。ADR-002 Context 改引 [SRC-013] 並保留 O2 殘餘 gate 語意。評證:RF2-2。

## RV3 — [Code Major-1] 已修:傳輸中立化 + §8 傳輸安全列
C4 邊標籤與 legend 改為「HTTP(S)/內網,TLS 由 gateway 決定(外部範圍)」;spec §8 新增傳輸安全列:client 支援 http/https,base_url 為 http 且非 localhost 時 preflight 顯示明文傳輸警告。不替 gateway 決定 TLS(範圍紀律,F10),但 client 端風險可見化。評證:RF2-3。

## RV4 — [Code Major-2] 已修:config 升為第六個子命令
§5.2 改為六個子命令並補 config 列;C4 legend 子命令清單同步;wizard 定義為 config 子命令的流程,首跑自動觸發。phase-5 findings SF4「config 非獨立子命令」立場由本決定取代(SF4 為撰寫過程紀錄,不回改)。評證:RF2-4。

## RV5 — [Code Minor] 已修:run-manifest 補 prompt_ver
§6.5 範例補 `prompt_ver`(map/verify/name_explain 三 hash)——該欄缺席與「可稽核歸因」宣稱直接矛盾,故升級處理。評證:RF3。

## RV6 — [Process 建議 4] 已執行:phase-2-analysis 補三檔 stub
references/findings/decisions 三 stub 指回 phase-1,registry 標註為跨階段 living artifact。worklog 結構完整性恢復。評證:RF4。

## RV7 — C4 L3 缺席:接受為 deviation(記錄理由)
單一 process 的 Python CLI,L2 已呈現模組粒度;強出 L3 與 L2 重複,違反 pragmatism。如實作期需個別模組內部結構,屆時補該模組的 L3。評證:RF3;rules/pragmatism.md。

## RV8 — 其餘 Minor:列實作階段 backlog,不阻交付
feature schema 欄數示例統一、regulatory 對應示例修正、executable_condition DSL 文法定義、依賴鎖版本與 §9 rollback 步驟、D9 結束摘要規格化、Layer-B 補 SRC、prompts 模組 C4 獨立框、pandas 來源補註——記錄於兩份審查報告,實作起手時逐項吸收。評證:RF3。

## RV9 — Process 7 條改進建議:轉交團隊規則維護
建議 1/2/5/6/7 面向 agent 定義與 rules 檔修訂,建議 3 面向 worklog 規則例外條款——皆超出本諮詢交付範圍,完整保存於 process-retrospective.md 供團隊採納。評證:RF4。

## 總判定
**PASS(修正後)**。Critical 0;Major 4/4 已修;結構性 Minor 2 項已修(RV5、RV6);其餘 Minor 為 backlog。Phase 6 完成,諮詢交付物定版。
