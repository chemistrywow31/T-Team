# Code Review Report — SAR LLM Pipeline Spec

- **審查者角色**:Code Reviewer(T-Team,Phase 6)
- **審查範圍**:Phase 5 spec 交付物「內嵌代碼區塊」語法/一致性/安全/可實作性。**不含**產線碼、格式/過度設計(屬 Spec Reviewer)。
- **日期**:2026-07-25
- **審查標的**:`phase-5-spec/spec.md`、`adrs/adr-001~008.md`、`diagrams/c4-context-…md`、`diagrams/c4-container-…md`

## Summary

- Code blocks 盤點:**16 個 fenced 區塊**(3 JSON / 2 YAML / 1 CSV / 2 Mermaid / 8 純文字示意)。
- 語法驗證:JSON ×3 全部 `json.loads` 通過;YAML ×2 Ruby Psych 通過;CSV 欄數一致(6 欄 × 4 列);Mermaid ×2 結構平衡(引號/中括號/小括號/subgraph-end 皆配對,所有邊端點皆已宣告節點)。
- 發現統計:**Critical 0 / Major 2 / Minor 4**。
- 安全:無硬編真實憑證、無明文 token 落檔範例、無注入樣式;`gw.corp:8080` 為占位主機名、`ACC-#####` 為合成帳號,均非真實個資。
- **判定:Pass with issues** — 無阻斷級缺陷;Major 2 項(傳輸協定矛盾、CLI 命令集不一致)須於發佈前收斂。

---

## Issues

### Major-1:傳輸協定跨檔矛盾 + Bearer/敏感資料明文傳輸風險
- **位置**:`spec.md:113`(選單)、`spec.md:156`(錯誤訊息)、`spec.md:200`(`config.json` base_url)vs `diagrams/c4-container-sar-pattern-tool.md:36`(邊標籤)、`:73`(legend)
- **代碼摘錄**:
  ```
  spec.md:200      "base_url": "http://gw.corp:8080",
  c4-container:36  API -->|"HTTPS/LAN Bearer"| Gateway
  c4-container:73  - **api → Gateway**:HTTPS over LAN,Bearer token…
  ```
- **問題**:`config.json`/選單/網路錯誤訊息一致使用**明文 `http://`**,但 C4 容器圖邊標籤與 legend 宣稱 **HTTPS over LAN**。兩者矛盾(跨檔一致性違規)。同時,若實際為 `http://`,則 Bearer token 與機敏 SAR 案例資料在公司 LAN 上**明文傳輸**;§8 安全治理僅涵蓋落地(DPAPI)與日誌遮罩,未涵蓋傳輸層加密(安全 smell)。註:`spec.md:239` 的 `http://json-schema.org/…draft-07` 為 JSON Schema meta-schema 標準識別碼,非傳輸端點,不在此列。
- **修正建議**:二擇一並全檔對齊——(a) 若 gateway 僅暴露 HTTP,將 C4 圖 `:36`/`:73` 改為 `HTTP over LAN` 並於 §8 顯式承認「LAN 內明文傳輸」為既定約束(gateway 外部給定,F10);或(b)(建議)因含 Bearer token + 機敏 SAR 資料,將 `config.json` base_url 改為 `https://gw.corp:8443`(或既定 TLS 埠),選單/錯誤訊息同步,並於 ADR-001 記錄傳輸層契約。

### Major-2:CLI 命令集不一致 —— `config` 未列入五命令表卻被選單與錯誤訊息當作可執行子命令
- **位置**:`spec.md:125-132`(§5.2 命令表,標題「五個子命令,含 screen」)vs `spec.md:120`(選單「6) config」)、`spec.md:165`(錯誤訊息 `sar-tool config`)、`spec.md:134`(首次執行自動進 wizard)
- **代碼摘錄**:
  ```
  spec.md:120  6) config     設定精靈(server / token / 模型 profile)
  spec.md:165  下一步:   sar-tool config  重新輸入 token(將以 DPAPI 重新加密落地)
  §5.2 表僅列:run / screen / preflight / retry-failed / report(五個)
  ```
- **問題**:§5.2 明確宣告命令集為**恰五個**,但選單項 6 與 §5.5② 的**可執行錯誤補救指令** `sar-tool config` 都把 `config` 當第六個 CLI 子命令。若實作者以 §5.2 為權威命令面只建五個子命令,則 §5.5② 錯誤訊息給出的補救指令 `sar-tool config` 無法執行、選單項 6 亦無對應 dispatch(actionable 錯誤指向未定義命令 → 可實作性缺口)。
- **修正建議**:將 `config` 正式列為第六個子命令(§5.2 表新增一列:`config` | — | 設定精靈 wizard | `--config PATH`),並把 §5.2 標題「五個子命令」更正為「六個子命令」;或若刻意讓 config 僅走選單/自動觸發,則 §5.5② 改為引導使用者「啟動選單選 6) config」而非 `sar-tool config`,並移除將其當子命令的表述。

### Minor-1:feature schema 欄數跨示例不一致(18 vs 8)
- **位置**:`spec.md:141`(dry-run 預覽「feature schema: 18 欄」)vs `spec.md:237-255`(§6.2 範例,`properties` 僅 8 欄)
- **問題**:dry-run 稱 18 欄;§6.2「Feature schema 範例」僅 8 個 property(case_id/amount_tier/frequency/period/channel/counterparty_type/narrative_signals/confidence),且 §4 以 `FEATURE_SCHEMA` 常數指涉之。讀者無法判定權威欄數(8 或 18)。「量化核心 5 欄」在兩處一致,爭議僅在總欄數。
- **修正建議**:於 §6.2 明註「此為節錄示例,完整 `FEATURE_SCHEMA` 含 18 欄(核心 5 + 敘事/衍生 13)」;或將 dry-run 的「18 欄」改為與示例一致的欄數,擇一使兩處可對齊。

### Minor-2:`run-manifest.json` 缺 prompt 版本/雜湊,與「可稽核歸因」定位不符
- **位置**:`spec.md:307-324`(§6.5 run-manifest,標題「可稽核歸因」)
- **問題**:manifest 記錄 model / sampling(temp 1.0/top_p 0.95/top_k 64)/ 案數 / self_consistency 等,但**無任何 prompt 版本識別**。然 `prompts` 模組(§4:97)是本 pipeline 主要迭代面(ADR-004/007 明載「prompt 迭代」為核心工作流)。同一模型、不同 prompt 版本的兩次 run 在稽核紀錄中無法區分,削弱「可稽核歸因」。註:dispatch 舉例的 `prompt_ver hash` 欄位於 spec 中**並未實際承諾**,故此為主動可實作性觀察,非嚴格 conformance 違規。
- **修正建議**:於 manifest 增 `"prompt_ver": "<git-sha 或 prompts 模板集雜湊>"`,並於 §4 `prompts` 介面說明產出該雜湊;使每次 run 的 prompt 世代可歸因、可重現。

### Minor-3:`regulatory_mapping` 與 `typologies.yaml` 對應不一致
- **位置**:`spec.md:288`(patterns.yaml `regulatory_mapping`)vs `spec.md:333-335`(typologies.yaml `AML-TB-01`)
- **問題**:pattern 的 `regulatory_mapping` 將「跨境 layering 部分」標為「新態樣候選」,但 `typologies.yaml` 已定義 `AML-TB-01`「貿易基礎洗錢(trade-based)」且 keyword 含 `layering` —— 既有態樣清單其實**存在**可對應碼,標「新態樣候選」與供給清單自相矛盾。此為 analyst 判斷/使用者可否決內容(ADR-008),故列 Minor。
- **修正建議**:將該 pattern 的跨境 layering 對應到 `AML-TB-01`(與 `typology: "Structuring + Trade-based layering"` 一致),或若刻意判定不落 AML-TB-01,於 `why_suspicious`/註記說明為何既有 trade-based 碼不適用,消除清單矛盾。

### Minor-4:`executable_condition` 為未定義文法之專案 DSL,且引用 feature schema 未含的關聯
- **位置**:`spec.md:266-269`(patterns.yaml `executable_condition`)
- **問題**:條件式為類 SQL 專案 DSL:`frequency.count >= 10 AND … AND EXISTS(outbound WHERE channel='wire' AND counterparty_type='cross_border')`。(a) spec 未定義此 DSL 文法,無標準 parser 可機驗;(b) 引用之 `outbound` 關聯不在 §6.2 feature schema 中——實際上它是經 re-grounding 後對應到**母體/交易表**欄位(ADR-005),但 spec 未明示欄位來源,易被誤讀為 feature schema 欄位。
- **修正建議**:於 §6.3 或 `schema` 模組說明 `executable_condition` 的最小文法(可用運算子、`EXISTS(<relation> WHERE …)` 語意)並註明其欄位參照對象為**經 grounding 的母體表**(非 feature schema);使 `backtest.screen` 實作者有可依循的解析契約。

---

## Uncertainty Protocol Notes

- `UNVERIFIED_BLOCK: c4-context:3-23 / c4-container:3-51 — 無法以 mermaid-cli 渲染驗證,因環境未安裝 mmdc。已完成人工檢查:節點 id 合法、引號/中括號/小括號/subgraph-end 皆配對、資料庫形 `[("…")]` 語法正確、所有邊端點皆為已宣告節點、`{run_id}` 位於引號內。建議發佈前以 mermaid-cli 或 mermaid live editor 實際渲染一次。`
- `UNVERIFIED_BLOCK: spec.md:266-269 — executable_condition 為專案自訂 DSL,無公開文法可機驗;僅完成語意/欄位參照人工檢查(見 Minor-4)。建議人工確認 backtest 模組之條件解析器與此 DSL 對齊。`

---

## Code Blocks Reviewed

| # | File | Lines | Language | Purpose | Status |
|---|------|-------|----------|---------|--------|
| 0 | spec.md | 112-123 | text | 互動選單示意 | OK(見 Major-2 config 項) |
| 1 | spec.md | 138-146 | text | dry-run 計畫預覽 | OK(見 Minor-1 欄數) |
| 2 | spec.md | 155-160 | text | 網路錯誤訊息 | OK(見 Major-1 http) |
| 3 | spec.md | 162-166 | text | Token 錯誤訊息 | OK(見 Major-2 config) |
| 4 | spec.md | 168-173 | text | 模型/vision 錯誤訊息 | OK |
| 5 | spec.md | 175-180 | text | 資料錯誤訊息 | OK |
| 6 | spec.md | 182-187 | text | 伺服器錯誤訊息 | OK |
| 7 | spec.md | 197-228 | json | config.json 定版 | OK(語法通過;見 Major-1) |
| 8 | spec.md | 237-255 | json | feature schema (draft-07) | OK(語法通過;見 Minor-1) |
| 9 | spec.md | 260-290 | yaml | patterns.yaml pattern card | OK(語法通過;lift 0.31/0.004=77.5 ✓;五欄 explanation 齊備;見 Minor-3/4) |
| 10 | spec.md | 297-302 | csv | suspects.csv 名單 | OK(6 欄一致) |
| 11 | spec.md | 308-324 | json | run-manifest.json | OK(語法通過;見 Minor-2) |
| 12 | spec.md | 327-340 | yaml | typologies.yaml 態樣清單 | OK(語法通過) |
| 13 | spec.md | 346-357 | text | 交付包目錄樹 | OK |
| 14 | c4-context-…md | 3-23 | mermaid | C4 L1 系統情境 | OK(結構平衡;mmdc 未渲染,見 UNVERIFIED) |
| 15 | c4-container-…md | 3-51 | mermaid | C4 L2 容器 | OK(結構平衡;見 Major-1 傳輸標籤) |

## Verification Method Log

- JSON:`python3 json.loads` 對 3 個 ```json 區塊實測,全通過。
- YAML:`ruby -ryaml`(Psych)對 2 個 ```yaml 區塊 `YAML.load_file` 實測,全通過並回轉 JSON 檢視結構(status_note/calibration 雙態、五欄 explanation 齊備)。
- CSV:`python3 csv.reader` 檢欄數,header 6 欄與 3 資料列一致。
- Mermaid:mmdc 不可用;以腳本檢引號奇偶、`[]`/`()` 平衡、subgraph/end 配對,並人工核對所有邊端點皆已宣告、shape 語法有效。
- 跨檔一致性:`grep` 對 http/https、CLI 子命令、prompt_ver、feature schema 欄數做交叉掃描。
- 環境:`yaml` py 模組與 `mmdc` 缺;`jq`/`ruby-yaml`/`node` 可用。
