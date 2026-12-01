# Process Retrospective Report
# Task: sar-llm-pipeline-architecture · Date: 2026-07-25
# 作者:Process Reviewer(agent aff4c3029c7edea5a)
# 落檔:Solution Coordinator 逐字持久化(原因:harness report-file 阻擋,Process Reviewer 於 structured return 逐字回傳)
# —— 此為 harness/團隊規則衝突第二次發生(第一次:phase-5 findings.md),制度化處置見改進建議 3

## Consultation
sar-llm-pipeline-architecture(SAR 洗錢 pattern 分析工具:8 輪互動 → Phase 1 收斂 → Phase 5 spec)· 2026-07-25 · Level 2-3

## 維度評分卡

### 1. 互動協議遵循 — Score: 4/5
**證據**:8 輪互動每輪單焦點且乾淨遞進(round1 初盤 / round2 世代更正+範圍定調 / round3 pin 12B 檔 / round4 單模型+O1/O2/O4 / round5 UX / round6 最終目的 / round7 解釋 / round8 schema 延後);Open Question 以 O1–O5 跨輪追蹤逐項收斂;挑戰式回饋確實執行——F6 直接駁回使用者「Go 可 cover 弱模型」假說並給替代,F11 更正「Mac 不能編 Windows bin」前提;Phase 完成信號齊備。
**問題**:(a) interactive-discussion.md 要求「每 3–4 輪 interim summary」,worklog 只見 round2/round4 的「修訂」段落,無法從 worklog 佐證 interim summary 是否確實呈現給使用者——可稽核性缺口,非確證違規;(b) Phase 2/3/4 被壓縮進 Phase 1 對話,UX(本應 Phase 4)以 F15/D9 落在 phase-1-discovery/,協議適用邊界被模糊化。

### 2. 證據紀律 — Score: 3/5
**證據**:registry 12 筆(現 13),強制欄位齊備;UNVERIFIED 紀律確實改變下游決策——SRC-011 vision 標 [UNVERIFIED — community report],傳導至 12B ring = Trial 而非 Adopt、spec §9/§10、ADR;recency_summary 有算且對 living-doc 計齡慣例做了誠實備援計算。
**問題(Gemma 3→4 事件根因分析)**:
- 錯誤如何發生:analyst 訓練截止(2026-01)早於 Gemma 4 發布(2026-03-31),初次以參數記憶斷言「現用世代 = Gemma 3」(F4)。關鍵缺陷:對 rapid_change 的「當前世代」主張,把自己的 cutoff 知識當成未登錄的來源在用,沒有先查活來源。
- 糾錯機制是否有效:有效但由使用者觸發,非流程觸發。使用者 round2 指正 → WebSearch → 補 SRC-009/010/011、registry 留世代註記、SRC-002/008 降為背景。收斂乾淨、可稽核。
- 可否更早預防:可以。rapid_change 的世代/版本主張正是 0.50 recency 權重要防的類別,卻只在「來源 credibility」層攔截、沒在「analyst 自身舊知識」層攔截。若使用者不懂 Gemma 4,整套模型策略會建立在過期世代上——高潛在風險 + 一輪返工的真實流程弱點。
- 附帶:SRC-008(394 天、rapid_change)降為背景後 credibility_score 仍掛 4.2 未重算,與 0.50 recency 權重不一致。

### 3. 決策穩定性 — Score: 4/5
**證據**:全部修訂為單向乾淨 supersession、無互斥並存決策(SF1);被取代版寫入對應 ADR Alternatives;D4-r4 單模型保留 profile 抽象使 two-tier 成未來 config-only 改動(可逆性保存,F14)。
**問題**:
- D4 two-tier → 單模型 = 健康的漸進收斂,非返工(使用者偏好驅動、F14 完整記錄取捨)。
- D1 colocate 撤回 + D2 gateway 整段移出範圍 = 可預防的返工。根因:round1 discovery 沒有先確立範圍邊界(server/gateway 是否在使用者控制內、是否在諮詢範圍)。一個早期提問即可避免約一輪的浪費分析。

### 4. worklog 紀律 — Score: 3/5
**證據(全案最強項)**:evidence chain 可追溯性典範級——每個 D 引 F/R、每個 F 引 R/SRC、spec/ADR 主張全引 [SRC-NNN];SF2 雙向 no-orphan 檢查。phase-1、phase-5 三檔齊備。
**問題**:
- phase-2-analysis/ 只有 source-registry.yaml,缺三核心檔(→ 已依本報告建議 4 於 Phase 6 補 stub)。
- harness/團隊規則衝突以 ad-hoc 方式處理且復發(phase-5 findings.md、本報告),無成文協議。

### 5. 範圍管理 — Score: 4/5
**證據**:4 輪持續增補被零架構返工吸收,靠設計的良好「關節」——最佳例:D11/F17 schema 延後「架構層零影響」(七站天然裂成 mine/screen 兩半、patterns.yaml 交接);過度工程界線明確(F15);主動加值(regulatory_mapping)顯式標為可否決。
**問題**:
- round6「最終目的」把 pipeline 從約 4 站擴為 7 站——正當的需求釐清,但暴露 round1 沒問「端到端交付物長怎樣 / 什麼叫做完」。
- A1(不直連 DB)是承載性假設,靠「兩輪未反對=同意」帶過,從未明確確認。

### 6. 範圍漂移 — Status: CLEAN(附兩註記)
spec 每項均可追溯至 D/F/R,無靜默新增、無漏掉已確認需求。註記:(1) regulatory_mapping 為 analyst 加值但已顯式 surfaced + 可否決;(2) A1 為未明確確認之假設。

## Overall Score:3.6 / 5(維度 1-5;維度 6 資訊性不計入)

## 做得好(繼續保持)
1. Phase 2.5 trigger「未觸發也逐條記錄」+ 預留重評條件。
2. UNVERIFIED 紀律真正影響決策(SRC-011 → 12B ring = Trial → 升級日 vision probe 關卡)。
3. 證據鏈可追溯性典範級(D→F→R 閉合、SF2 雙向 no-orphan)。
4. 挑戰式回饋 + 反諂媚落實(F6/F11,皆同回應內給替代)。
5. 範圍以良好設計關節吸收增補(D11 零架構返工;F15 界線)。
6. 乾淨 supersession + 可逆性(D4-r4 profile 抽象)。
7. Gemma 4 自我更正處置乾淨可稽核(registry 世代註記、SRC-002/008 降級)。

## 問題與根因
| # | 問題 | 根因 |
|---|------|------|
| A | Gemma 3 過期資訊由使用者攔截而非流程 | rapid_change 世代主張以 analyst 參數記憶充當未登錄來源,無「先查活來源」前置關卡 |
| B | D1 colocate 撤回 + D2 gateway 作廢(約一輪浪費分析) | round1 未先確立範圍邊界 |
| C | harness/團隊規則衝突 ad-hoc 處理且復發;phase-2-analysis 曾缺三檔 | 無成文的「harness 阻擋 artifact」處置協議 |
| D | 最終目的到 round6 才浮現、pipeline 4→7 站 | round1 未問「端到端交付物 / 什麼叫做完」 |
| E | A1 承載性假設靠「沉默=同意」帶過 | 未對承載性假設要求明確確認 |
| F | SRC-008 降為背景後 credibility 4.2 未重算 | 來源降級未觸發分數重估 |
| G | interim summary 呈現與否無法從 worklog 佐證;phase 壓縮使 UX 產物落錯資料夾 | worklog 未記錄協議動作;phase 壓縮無 folder 對應規範 |

## 具體改進建議(給誰 / 做什麼 / 預期效果)
1. **Requirements Analyst**:round1 強制兩問——(a)「stack 哪些在你控制內、哪些外部給定、哪些在本諮詢範圍?」(b)「帶我走一遍端到端交付物,什麼叫做完?」→ 消除問題 B、D。
2. **Solution Analyst / 證據協議**:rapid_change 的世代/版本主張強制「先查活來源再斷言」,禁止以 cutoff 知識充當未登錄來源;新增 cutoff-sensitivity 旗標 → 由流程而非使用者運氣攔截過期資訊。
3. **Coordinator + rules 維護者**:制度化「harness-blocked artifact 協議」寫入 rules/worklog.md 例外條款——agent 於 structured return 逐字回傳、coordinator 逐字持久化 + 標準 provenance header → 兩次即興存檔變成可重複、可稽核程序。
4. **Coordinator**:Level 2-3 phase 壓縮時修正 folder 分類學——各 phase 資料夾標「folded into phase-1」+ 三檔 stub → 恢復 worklog 結構完整性。(本次已執行)
5. **Requirements Analyst**:承載性假設(如 A1)必須明確請使用者確認,不接受沉默=同意。
6. **Solution Analyst**:來源因更正降級時,依當前 recency 現實重算 credibility_score。
7. **互動階段 agents**:在 findings/decisions 明確記錄「interim summary 已於第 N 輪呈現使用者」→ 協議遵循可稽核。
