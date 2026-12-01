# Findings — Phase 6 Review(coordinator 彙整)
# Task: sar-llm-pipeline-architecture · Date: 2026-07-25

## RF1 — 審查總結(← R3 三報告)
Critical 0 / Major 4 / Minor 10(+觀察 2)。無阻斷級缺陷;四項 Major 皆為明確可修的一致性/證據鏈問題,非架構缺陷。三位審查者一致確認:spec 忠實正式化 D1-D11、無發明決策、無過度工程、UNVERIFIED 未被漂白、Layer-C 揭示誠實。

## RF2 — 四項 Major(← spec-review.md、code-review.md)
1. [Spec B-1] ADR-008 複合決策(DPAPI token + 交付物綁一份),違反 Nygard 單一決策原則。
2. [Spec C-1] ADR-002 以 SRC-007 佐證「Nexus 支援 go get+pip」,但 SRC-007 key_claim 方向相反(Go 未確認);真實依據 R6 未登錄為來源——evidence chain 斷鏈。
3. [Code Major-1] config/選單/錯誤訊息用 http://,C4 卻宣稱 HTTPS over LAN——跨檔矛盾,且明文傳輸風險未在 §8 處理。
4. [Code Major-2] §5.2 宣告五個子命令,但選單項 6 與錯誤補救指令把 config 當第六個子命令——命令集不一致。

## RF3 — 值得記錄的 Minor(← code-review.md)
run-manifest 缺 prompt 版本欄位卻宣稱「可稽核歸因」——與宣稱矛盾,升級處理;其餘 Minor(feature schema 欄數示例不一、regulatory 對應示例、DSL 文法未定義、L3 圖缺席、鎖版本/rollback、D9 結束摘要規格、Layer-B 無 SRC、prompts 未獨立框、pandas 來源)為實作階段可吸收項。

## RF4 — Process 回顧要點(← process-retrospective.md)
3.6/5。最強項:證據鏈可追溯性、UNVERIFIED 紀律實際影響決策、範圍增補零架構返工。三大流程弱點:(A) Gemma 世代過期由使用者而非流程攔截;(B) round1 未確立範圍邊界致約一輪浪費分析;(C) harness/團隊規則衝突二度復發無成文協議。7 條改進建議面向團隊規則維護。
