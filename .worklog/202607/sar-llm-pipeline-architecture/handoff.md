# SAR Pattern 分析工具 — 實作交接說明(handoff)

日期:2026-07-25 · 諮詢:sar-llm-pipeline-architecture(T-Team,Level 2-3)· 狀態:spec 定版,Phase 6 審查 PASS

## 你拿到的是什麼

一套可直接開工的技術規格:Python pipeline + CLI,經 gateway 打 llama.cpp 相容 API,從 SAR 確定案例挖掘洗錢 pattern、(母體與 schema 到位後)篩選疑似名單。

## 閱讀順序

1. **`phase-5-spec/spec.md`** — 主規格書,從頭讀完(13 章:七站 pipeline、模組介面、CLI/UX、資料格式、安全治理、升級日 runbook、Tech Radar、未決項)。
2. **`phase-5-spec/adrs/adr-001 ~ 009.md`** — 需要知道「為什麼這樣設計」時查對應 ADR;每份含被駁回的替代方案。
3. **`phase-5-spec/diagrams/`** — C4 Context / Container 圖(Mermaid)。
4. **`phase-2-analysis/source-registry.yaml`** — spec 內 [SRC-NNN] 引用的對照表(來源、日期、可信度、UNVERIFIED 註記)。
5. **`phase-1-discovery/`** — 決策的完整演進紀錄(D1-D11、F1-F17),深究脈絡時用。

## 對實作的約束

- **ADR 是 binding 的**:偏離 ADR 的實作變更,請回 T-Team 諮詢走 supersession(新 ADR 取代舊 ADR),不要靜默偏離。
- **[UNVERIFIED] 標註不可漂白**:12B + mmproj 的 vision 能力必須在升級日以 preflight vision probe 實機驗證(spec §9),驗證前 Tech Radar 維持 Trial。
- **名單語態**:疑似名單=審查優先排序,非涉洗錢判定;報告用語不得對個人下斷言(spec §8)。

## 開工前先看的兩份清單

- **spec §12 未決項**:[TODO-O5] 母體量級/欄位(決定 screen 走純規則或 LLM-batch)、self-consistency 票數/circuit breaker N 值/階段別 timeout 等調參項(已給可運行預設值,第一輪實測後微調)。
- **`phase-6-review/decisions.md` RV8 backlog**:審查列出的實作期吸收項(feature schema 範例統一、DSL 文法定義、依賴鎖版本、rollback 步驟等)。

## 環境前提(已確認事實)

- 公司端有 Python;依賴走 Nexus pip(stdlib 優先 + pandas + rich,rich 缺件自動降級)。
- Gateway endpoint + token 由 server 方提供;client 只依賴 `/v1/models` 與 `/v1/chat/completions`。
- 現行模型 gemma-4-e4b(純文字);升級目標 gemma-4-12b-it-UD-Q4_K_XL + mmproj-F16,全流程單一模型。
- `run`(挖掘)現在就能跑(schema 選配);`screen` 需 patterns.yaml + table schema + 母體資料。

## 驗收錨點

成效定義:**比人工抓得多**(不要求 100%)+ 嚇阻效果 + 人機誤判治理;量化指標見 spec §11 NFR。

## 備註

若日後需將本資料夾送進公司環境,走 txt-ship 通道(`tools/txt-ship/`,zip 內全 .txt、以 `deploy.py` 還原)。疑問回報 T-Team 諮詢窗口。
