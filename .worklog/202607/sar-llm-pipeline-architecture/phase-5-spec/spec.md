# SAR 洗錢 Pattern 分析工具 — 技術規格書(Phase 5 Spec)

- **任務**:sar-llm-pipeline-architecture
- **日期**:2026-07-25
- **諮詢層級**:Level 2-3(prompt chaining + 結構化抽取 + 工具管線;無 multi-agent 編排)
- **格式**:ADR + C4 + Tech Radar(canonical)
- **本文件角色**:將 Phase 1 已收斂決策(D1–D11 含修訂)正式化為可實作規格。不引入 upstream 未定案的架構決策。

> **來源引用慣例**:技術主張以 `[SRC-NNN]` 引用 `phase-2-analysis/source-registry.yaml`。UNVERIFIED 與 Layer-C 推論項均顯式標註。
>
> **Recency**:source set 為 `rapid_change`,6mo 覆蓋 82%、12mo 覆蓋 100%(`recency_summary`),達標,**無需 Recency Warning**。

---

## 1. 目的與範圍

### 1.1 目的
從**確定的洗錢通報案例**歸納出可用的 **pattern 集合**,再以這些 pattern 對**母體資料**篩出**疑似名單**,交付給需求方作為監控條件與審查優先排序的依據。專案成效定義:**比人工抓得多、嚇阻效果、人機誤判治理;不追求 100% recall** [SRC-006]。

### 1.2 七站 Pipeline(D10 定版)
| 站 | 名稱 | 主體 | schema 需求 | CLI 命令 |
|----|------|------|------------|----------|
| ① | ingest | 讀確定案例評述 + schema(選配) | 選配 | `run` |
| ② | map 逐案抽取 | LLM(json_schema constrained) | 否 | `run` |
| ③ | verify | LLM 紀律覆核 | 否 | `run` |
| ④ | reduce 候選 pattern | 程式碼統計 + LLM 命名/解釋 + **grounding 判類** | grounding 需 schema(缺則全標 narrative-only) | `run` |
| ⑤ | calibrate | 候選條件掃母體:命中率 + lift 校準,砍無鑑別力 | 是 | `screen` |
| ⑥ | screen | 定版 pattern 掃全母體 → 疑似名單(規則優先,LLM 裁決 shortlist) | 是 | `screen` |
| ⑦ | deliver | pattern 集合 + 排序疑似名單 + MD/HTML 報告 | — | `run`(報告)/ `screen`(名單) |

⑤⑥ 為同一掃描機制的兩次應用(ADR-006)。

### 1.3 mine/screen 拆分與 schema-deferred 契約(D11 / ADR-005)
- CLI 拆成兩主命令:**`run`(挖掘,①–④)**與 **`screen`(補 schema + 母體後:grounding → calibrate → screen,即 ⑤⑥⑦名單)**。**交接物 = `patterns.yaml`**。
- **schema 從缺時**:`run` 照常產出 pattern 集合 + 五欄解釋 + MD/HTML 報告;deliverable **標註「未經母體校準——鑑別力未驗證」**。
- **schema 到位後**:`screen` 起手自動做 **re-grounding pass**,毋須重跑挖掘。
- feature schema **內建量化核心欄位**(F17);母體細節(O5)順延至 screen 前供給,架構不受影響。

### 1.4 範圍界線
- **本次交付**:Python pipeline + CLI(自用)。
- **不在本次**:打包 exe 給其他單位 user 的薄殼 client(D8 界定為**另一交付物**,依賴面已通關,gate 剩 EDR 政策與 toolchain 安裝)。
- **外部給定**:gateway 與 server 端配置(F10,非可干預範圍)。
- **假設 A1**:input 的「db 結構」= DB schema 文件 + CSV 匯出資料,pipeline **不直連 DB**。

---

## 2. 系統架構概述

- **拓撲**:使用者 PC 上的 Python pipeline,經公司 LAN 打單一 gateway `base_url`,gateway 反向代理兩台 GPU PC 的 `llama-server`(ADR-001)。
- **依賴面**:client 僅依賴 OpenAI 相容表面(`/v1/models`、`/v1/chat/completions`)+ Bearer token;`/health` 為可設定 fallback(ADR-001)。
- **模型**:全流程單一 active 模型(ADR-003)。現在 Gemma 4 E4B 純文字;升級日 12B UD-Q4_K_XL + mmproj 一次切換。
- **弱模型工程解**:map-reduce + json_schema constrained decoding + 選擇性 self-consistency(ADR-004)。
- **可靠性**:checkpoint/resume + circuit breaker + graceful cancel + 失敗隔離(ADR-007)。

C4 圖:
- Level 1 系統情境 → `diagrams/c4-context-sar-pattern-tool.md`
- Level 2 容器 → `diagrams/c4-container-sar-pattern-tool.md`

### ADR 索引
| ADR | 標題 | Status |
|-----|------|--------|
| ADR-001 | Client 僅依賴 OpenAI 相容表面,經 gateway 連 llama.cpp | Accepted |
| ADR-002 | 以 Python(stdlib + pandas/rich)實作;Go 薄殼為未來條件選項 | Accepted |
| ADR-003 | 全流程單一模型,不動態挑模型;profile 抽象保留 | Accepted |
| ADR-004 | 弱模型工程解:map-reduce + constrained decoding + 選擇性 self-consistency | Accepted |
| ADR-005 | mine/screen 拆分 + schema-deferred 契約,patterns.yaml 交接 | Accepted |
| ADR-006 | 母體篩選漏斗(規則全量 + LLM shortlist)+ lift 校準 | Accepted |
| ADR-007 | 可靠性:checkpoint/resume + circuit breaker + graceful cancel | Accepted |
| ADR-008 | 交付物與解釋結構:五欄 explanation、MD+HTML 雙渲染 | Accepted |
| ADR-009 | Token 以 Windows DPAPI 加密落地(自 ADR-008 抽出,Phase 6 review B-1) | Accepted |

---

## 3. AI 決策樹 Trace(rules/pragmatism.md 必要項)

依 `phase-1-discovery/decisions.md` 的判定,正式化如下:

- **Q1(ROI ≥ 15×?)** — **capability-unlock 例外成立**。基線(人工逐案 + 單次 chat)無法跨數百案做交叉歸納與一致性標註;基線在代表性測試上產出「無/錯」的跨案 pattern。成效定義即「比人工抓得多」,能力缺口真實(F7、[SRC-006]);解鎖價值 = 可用於監控條件的 pattern 庫。依 pragmatism「capability-unlock exception」,分母基線值為零時 15× 比率不適用,以能力缺口 + 業務價值成立。
- **Q3(複雜度層級?)** — **Level 2-3**(prompt chain + 結構化抽取)。依決策樹:**單模型 pipeline,停**。不引入 multi-agent、不引入 agent framework。
- **Q2 / Q4** — 未達 Level 4,**不適用**。
- **Phase 2.5 Trigger** — **未觸發**(非 Level 4 multi-agent;內部離線分析工具,pattern 經人工審視才可能成監控條件,非直接綁定 >10K 產線;使用者未要求 stress-test;Medium 信心項皆列為驗證項非決策依據)。若未來 pattern 直接接入 FCCM 產線監控,spec 階段重新評估。

**結論**:本工具**不是** AI agent 系統,是**以 LLM 為抽取/命名元件的批次資料 pipeline**。五重 Level 4 採用條件不適用(未達 Level 4)。

---

## 4. 模組設計

單一 Python 套件,模組職責與介面如下(C4 L2 對應 `diagrams/c4-container-sar-pattern-tool.md`)。

| 模組 | 站 | 職責 | 主要介面(概念簽章) |
|------|----|------|----------|
| `config` | — | 讀 `config.json`;優先序 CLI > env > 檔;首次 wizard;DPAPI 解密 token | `load_config(path) -> Config`;`Config.model`, `.server`, `.run`, `.io` |
| `api` | — | OpenAI 相容 client;只打 `/v1/models`、`/v1/chat/completions` | `list_models() -> [str]`;`chat(messages, response_format, images=None) -> Resp` |
| `preflight` | — | 可達性 → token → 試推 tps → vision probe | `run_preflight(cfg) -> PreflightReport` |
| `ingest` | ① | 讀案例評述 CSV + schema(選配);自報案例筆數 | `load_cases(io) -> Cases`;`load_schema(path) -> Schema \| None` |
| `schema` | ④⑤ | feature schema 定義(含量化核心欄位)+ grounding 判類邏輯 | `FEATURE_SCHEMA`;`ground(pattern, table_schema) -> "groundable"\|"narrative-only"` |
| `prompts` | ②③④ | 各站 prompt 模板(map 抽取 / verify / cluster 命名 / explanation / re-ground) | `map_prompt(case, schema)`;`verify_prompt(...)`;`name_prompt(cluster)` |
| `engine` | ②③ | 批次驅動:並發 slot、checkpoint/resume、circuit breaker、graceful cancel、選擇性投票 | `run_batch(cases, stage, cfg) -> Results`;`resume(run_id)` |
| `reduce` | ④ | 程式碼統計聚類 + LLM 命名 + 五欄 explanation + grounding 判類 | `reduce(features, schema) -> [PatternCard]` |
| `backtest` | ⑤⑥ | calibrate(掃母體算命中率 + lift,砍無鑑別力)+ screen(全母體漏斗 → 名單) | `calibrate(patterns, population) -> [PatternCard]`;`screen(patterns, population) -> Suspects` |
| `report` | ⑦ | MD + HTML 單檔自含雙渲染 + patterns.yaml + suspects.csv + run-manifest.json | `render(run) -> DeliverPackage` |
| `cli` | — | 選單 + 子命令 + dry-run + 進度 + 三段式錯誤 | argparse dispatch;menu loop |

模組依賴方向:`cli → {config, preflight, engine, ingest, reduce, backtest, report}`;`engine/preflight → api`;`reduce/backtest → schema`;`engine ↔ runs/`(見 C4 L2)。**每個 C4 L2 元件皆有對應 ADR**(config→ADR-002/009;api→ADR-001/002;engine→ADR-004/007;reduce→ADR-004/005/008;backtest→ADR-006;report→ADR-008;preflight→ADR-003)。

---

## 5. CLI 與 UX 規格(D9 / F15)

### 5.1 選單模式
無參數啟動 `sar-tool` → 進入**互動選單**(滿足「一看就會」,且是未來 exe client 的設計種子,F15):
```
SAR Pattern 分析工具  v0.1   模型: gemma-4-e4b (vision: off)  server: http://gw.corp:8080
─────────────────────────────────────────────
  1) run        挖掘 pattern(①-④,需確定案例)
  2) screen     母體篩選(⑤-⑦,需 patterns.yaml + schema + 母體)
  3) preflight  連線 / token / 速率 / vision 檢查
  4) retry-failed  重跑上次失敗案
  5) report     重新渲染既有 run 的報告
  6) config     設定精靈(server / token / 模型 profile)
  0) 離開
選擇>
```

### 5.2 命令集(六個子命令,含 screen 與 config)
| 命令 | 對應站 | 說明 | 關鍵旗標 |
|------|--------|------|----------|
| `run` | ①–④ | 挖掘 pattern;schema 選配 | `--dry-run` `--sample N` `--case-id ID` `--resume` `--config PATH` |
| `screen` | ⑤⑥⑦ | 補 schema + 母體後篩選 → 疑似名單 | `--patterns PATH` `--schema PATH` `--population PATH` `--dry-run` |
| `preflight` | — | 可達性 / token / tps / vision probe | `--config PATH` |
| `retry-failed` | — | 僅重跑 `runs/{run_id}/failed.jsonl` | `--run-id ID` |
| `report` | ⑦ | 從既有 run-manifest 重渲染 MD/HTML | `--run-id ID` `--format md,html` |
| `config` | — | 設定精靈(server / token / 模型 profile);錯誤補救的標準入口 | `--token`(僅重設 token) |

首次執行任一命令且無有效 config → 自動觸發 **`config` 子命令的 wizard 流程**(填 host + token → preflight → DPAPI 存檔,D6);亦可隨時執行 `sar-tool config` 進入(Phase 6 review Major-2:config 升為正式子命令,選單項 6 與錯誤補救指令因此與命令集一致)。

### 5.3 dry-run 計畫預覽(`--dry-run`)
不打模型即輸出:案量統計、feature schema 欄位檢查、抽樣實測速率(打少量案測 tps)、**ETA 區間**、將寫入的 `runs/` 路徑。範例:
```
[計畫預覽] run
  確定案例:        342 筆(ingest 自報)
  feature schema:  18 欄(量化核心 5 欄齊備)
  抽樣實測:        6 案 → 平均 14.2 tok/s → 單案約 8.1s
  預估總時:        342 案 × 8.1s ÷ 3 slot ≈ 15.4 分(±20%)
  checkpoint:      runs/20260725-1530/
  → 未打模型。加 --sample 20 先試跑,或移除 --dry-run 正式執行。
```

### 5.4 進度顯示
rich 進度條(ADR-002;缺件自動降級純文字):顯示 `已完成/總數`、目前站、失敗數、即時 tps、ETA。過夜批次每 N 案落一次 checkpoint。

### 5.5 三段式錯誤訊息目錄(五類,各 ≥ 1 例)
原則:**什麼壞了 + 影響 + 具體下一步指令**(F15)。

**① 網路類**
```
[網路錯誤] 無法連線 gateway (http://gw.corp:8080)。
影響:     preflight 中止,未送出任何請求。
下一步:   1) 確認已連公司 VPN/LAN  2) ping gw.corp  3) 檢查 config.json server.base_url
           修正後重跑:sar-tool preflight
```
**② Token 類**(401/403 與網路分開報,D6)
```
[憑證錯誤] gateway 回 401 Unauthorized。
影響:     token 無效或過期,批次未啟動。
下一步:   sar-tool config  重新輸入 token(將以 DPAPI 重新加密落地)
```
**③ 模型類**(含 vision probe 降級,D7)
```
[能力警告] 設定 vision:true,但 probe 送測試圖失敗(server 端未掛 --mmproj)。
影響:     已自動降級為純文字模式;含影像的案例將略過影像輸入。
下一步:   若需多模態:請 server 端以 --mmproj mmproj-F16.gguf 重啟後端,再跑 preflight;
           若確認純文字:於 config.json 設 model.vision:false 以消除此警告。
```
**④ 資料類**
```
[資料錯誤] 案例 CSV 缺必要欄位 'case_id'(第 1 行標頭)。
影響:     ingest 中止,未進入 map。
下一步:   確認匯出檔含 case_id / commentary 欄;參見 io.input 指向的檔案。
           修正後重跑:sar-tool run --dry-run 先驗證。
```
**⑤ 伺服器類**(5xx/timeout;後端故障對 client 表現,F13)
```
[伺服器錯誤] 連續 8 次收到 5xx/timeout,circuit breaker 已安全停機。
影響:     已完成 210/342 案,進度已存 checkpoint;未完成案未遺失。
下一步:   稍後續跑:sar-tool run --resume --run-id 20260725-1530
           或先重跑失敗案:sar-tool retry-failed --run-id 20260725-1530
```

### 5.6 UX 界線(pragmatism,F15)
納入本版 13 項(見 D9)。**可選**:Windows toast / 提示音(HTML 已升為必交)。**Backlog v2**:跨 run pattern 比較。**明確不做**:plugin 架構、GUI framework、web 服務化——彈性止於「設定檔 + CLI 參數 + 模式開關」。

---

## 6. 資料格式定義

### 6.1 `config.json`(定版,D6-r2 / ADR-001 / ADR-003)
```json
{
  "server": {
    "base_url": "http://gw.corp:8080",
    "timeout_s": 120,
    "health_path": ""
  },
  "auth": {
    "token_dpapi_path": "secrets/token.bin"
  },
  "model": {
    "name": "auto",
    "ctx_budget": 4000,
    "vision": false
  },
  "run": {
    "concurrency": 3,
    "retries": 2,
    "stage_timeout_s": { "map": 90, "verify": 60, "reduce": 180 },
    "circuit_breaker_consecutive_failures": 8,
    "self_consistency_votes": 3,
    "checkpoint_dir": "runs"
  },
  "io": {
    "input": "data/cases.csv",
    "schema": "data/table_schema.json",
    "population": "data/population.csv",
    "output": "deliver"
  },
  "typologies": "config/typologies.yaml"
}
```
- `model.name: "auto"` → `/v1/models` 僅一顆時自動採用;多顆時 CLI 報錯並列出清單要求指定(D6-r2)。
- `health_path: ""` → 空則以 `/v1/models` 代行可達性(ADR-001)。
- 升級日:`model.ctx_budget: 8000, model.vision: true`(D6-r2),preflight vision probe 驗證(D7)。
- 優先序:CLI 參數 > 環境變數 > `config.json`(D6)。
- `token` 不出現於此檔;以 DPAPI 密文存於 `token_dpapi_path`(ADR-009)。

### 6.2 Feature schema 範例(含量化核心欄位,F17 / ADR-005)
map 站對每案輸出、以 `response_format: json_schema` 強制(ADR-004)。量化核心 5 欄(金額級距/頻次/期間/通路/對手方型態)為任何交易表皆有的普世欄位,第一天即正規化抽取:
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["case_id", "amount_tier", "frequency", "period", "channel", "counterparty_type"],
  "properties": {
    "case_id":          { "type": "string" },
    "amount_tier":      { "enum": ["<10k","10k-50k","50k-500k","500k-3m",">3m"] },
    "frequency":        { "type": "object", "properties": {
                            "count": {"type":"integer"}, "window_days": {"type":"integer"} } },
    "period":           { "type": "object", "properties": {
                            "start": {"type":"string"}, "end": {"type":"string"} } },
    "channel":          { "enum": ["atm","online","branch","wire","crypto","cash","other"] },
    "counterparty_type":{ "enum": ["individual","shell_company","known_entity","cross_border","unknown"] },
    "narrative_signals":{ "type": "array", "items": {"type":"string"} },
    "confidence":       { "type": "number", "minimum": 0, "maximum": 1 }
  }
}
```
- `narrative_signals`:語意特徵,可能落不了地(→ 該 pattern 分類 narrative-only,ADR-005)。
- `confidence`:支持度低的抽取自動標低信心(F17)。

### 6.3 Pattern card(`patterns.yaml`,含五欄 explanation,D5-r3 / ADR-008)
```yaml
patterns:
  - pattern_id: PTN-001
    name: "短期高頻小額拆分入帳後整筆跨境匯出"
    grounding: groundable            # groundable | narrative-only
    signal_fields: [amount_tier, frequency, channel, counterparty_type]
    executable_condition: >          # groundable 才有;narrative-only 為 null
      frequency.count >= 10 AND frequency.window_days <= 7
      AND amount_tier IN ('<10k','10k-50k')
      AND EXISTS(outbound WHERE channel='wire' AND counterparty_type='cross_border')
    evidence_case_ids: [C-0042, C-0117, C-0203, C-0288]
    confidence: 0.78
    calibration:                     # 由 screen/calibrate 站回填;run-only 時為 null + 警示
      certain_hit_rate: 0.31         # 確定案例命中率
      population_hit_rate: 0.004     # 母體命中率
      lift: 77.5                     # certain / population
      backtest:                      # 人機誤判象限
        human_only: 12
        machine_only: 5
        both: 41
        false_positive: 3
    explanation:
      typology: "Structuring + Trade-based layering"
      mechanism: "以低於申報門檻的高頻小額入帳規避偵測,聚集後單筆跨境匯出完成 layering。"
      why_suspicious: "確定案例 C-0042/C-0117 均呈 7 日內 ≥10 筆拆分後單筆跨境;母體命中率僅 0.4%,lift 77.5 顯示強鑑別力。"
      false_positive_scenarios:
        - "薪轉/攤商每日結算的正常高頻小額(對手方為 known_entity 非 cross_border)"
        - "季節性大額採購的合法跨境付款(無前置拆分)"
      regulatory_mapping: "對應法遵態樣 AML-ST-03(拆分交易);跨境 layering 部分標記為『新態樣候選』"
    status_note: null                # run-only(未校準)時:"未經母體校準——鑑別力未驗證"
```
- 五欄 explanation 於 ④ reduce 生成、③ verify 同款紀律覆核(每斷言對回證據案例,ADR-004/008)。
- `regulatory_mapping` 態樣代碼取自 `typologies.yaml`,可抽換、使用者可否決(ADR-008)。
- `run` 未帶 schema 時:`grounding` 全標 narrative-only 或待定,`calibration: null`,`status_note` 帶警示(ADR-005)。

### 6.4 `suspects.csv`(疑似名單,D5-r2 / ADR-006)
語意 = **審查優先排序,非涉洗錢判定**(治理警示,ADR-006/008)。
```csv
rank,subject_id,composite_score,matched_patterns,evidence_summary,review_status
1,ACC-88231,0.91,"PTN-001;PTN-004","7日內14筆拆分入帳→單筆跨境匯出USD 2.1m;對手方 shell_company",pending
2,ACC-51120,0.87,"PTN-001","10日內11筆小額→跨境;對手方 cross_border",pending
3,ACC-77045,0.72,"PTN-004;PTN-007","夜間 ATM 高頻提領叢集",pending
```
- `composite_score`:命中 pattern 加權綜合分(權重含各 pattern 的 lift)。
- `matched_patterns`:命中的 pattern 清單(可追溯)。
- `review_status`:覆核結果回流為下輪迭代標註素材(治理閉環,F16)。

### 6.5 `run-manifest.json`(可稽核歸因,ADR-003)
```json
{
  "run_id": "20260725-1530",
  "command": "run",
  "started_at": "2026-07-25T15:30:12+08:00",
  "finished_at": "2026-07-25T15:46:03+08:00",
  "model": { "name": "gemma-4-e4b", "vision_probe": "n/a", "ctx_budget": 4000 },
  "sampling": { "temperature": 1.0, "top_p": 0.95, "top_k": 64 },
  "prompt_ver": { "map": "a3f2", "verify": "b110", "name_explain": "c407" },
  "cases_total": 342, "cases_ok": 339, "cases_failed": 3,
  "self_consistency_used_on": 27,
  "patterns_generated": 14,
  "schema_present": false,
  "deliverable_flags": ["未經母體校準——鑑別力未驗證"],
  "checkpoint_dir": "runs/20260725-1530",
  "sources_note": "模型世代主張以 SRC-009~011 為準"
}
```

### 6.6 `typologies.yaml`(態樣清單,可抽換,ADR-008)
```yaml
# 主管機關公告疑似洗錢態樣代碼對照;可抽換,使用者可否決。
typologies:
  - code: AML-ST-03
    name: "拆分交易(structuring)"
    keywords: ["拆分","規避門檻","高頻小額"]
  - code: AML-TB-01
    name: "貿易基礎洗錢(trade-based)"
    keywords: ["虛假貿易","跨境","layering"]
  - code: AML-CA-05
    name: "現金密集異常"
    keywords: ["ATM","現金","夜間"]
# 無對應者於 pattern.regulatory_mapping 標記「新態樣候選」
```

---

## 7. 交付包結構

```
deliver/{run_id}/
  ├── report.md            # 敘事報告(MD;利 diff/版控)
  ├── report.html          # 單檔自含 HTML(無外部資源,離線可開;stdlib 模板)
  ├── patterns.yaml        # pattern 集合(mine→screen 交接物)
  ├── suspects.csv         # 疑似名單(screen 才有;run-only 無此檔)
  └── run-manifest.json    # 可稽核歸因
runs/{run_id}/
  ├── checkpoint/          # 逐案結果(resume 依據)
  ├── failed.jsonl         # 隔離失敗案(retry-failed 依據)
  └── features/            # map 中間態
```
`run`(未校準)交付包含 report + patterns.yaml + manifest,帶「未校準」警示旗標;`screen` 補上 suspects.csv 並回填 `calibration`(ADR-005)。

---

## 8. 安全與治理

| 項目 | 措施 | 依據 |
|------|------|------|
| Token 落地 | Windows **DPAPI**(`ctypes` 呼叫 `CryptProtectData`)per-user 加密,永不明文;`config.json` 只存密文路徑 | ADR-009 / D6 |
| 傳輸安全 | 對 gateway 的 TLS 由 gateway 部署決定(外部範圍);client 支援 http/https base_url,當 base_url 為 http 且主機非 localhost 時,preflight 顯示明文傳輸警告(Bearer token 與 SAR 內容將以明文經內網) | ADR-001 / Phase 6 review Major-1 |
| Token 遮罩 | 任何輸出/日誌中 token 顯示為 `****`(僅末 4 碼);錯誤訊息不回顯 token | F15 |
| 日誌 | **metadata-only**:記 run_id / 案數 / 時間 / 狀態碼,**不記** 案例評述內容與個資 | F15 治理 |
| 資料落地 | 機敏 SAR 資料僅在使用者 PC 本機 `runs/` / `deliver/`,經 LAN 僅送 gateway,不外流 | ADR-001 |
| 名單語態 | `suspects.csv` 與報告用語 = **審查優先排序,非涉洗錢判定**;不對個人下斷言(對齊 AML 保密義務與人機誤判治理) | ADR-006/008 / F16 |
| 解釋紀律 | 五欄 explanation 每斷言須對回證據案例(verify pass 覆核),防弱模型編故事 | ADR-004/008 |

---

## 9. 升級日 Runbook(E4B → 12B + mmproj)

前置:server 端(外部)以 12B UD-Q4_K_XL + mmproj-F16 重啟後端。VRAM 帳:權重 7.37GB + mmproj 0.18GB + KV(-np×ctx 約 0.5–1.5GB)+ 緩衝 ≈ **9–10GB 實用需求 → 12GB 卡舒適,8GB 卡 GPU-only 不可行**(F12、[SRC-012])。

Client 端切換步驟:
1. **改 config**:`model.ctx_budget: 8000`、`model.vision: true`;若多模型端點,`model.name` 指定 12B 具體名(對 `/v1/models` 清單,D6-r2)。
2. **跑 preflight**:`sar-tool preflight`
   - 可達性 + token(401/403 分開報)
   - 1-token 試推 + tps 實測(重估 ETA,取代 E4B 基準)
   - **vision capability probe(D7)**:送一張極小測試圖 → 成功 = 多模態確認;失敗 = **警告並降級純文字**(server 未掛 `--mmproj`,見 §5.5 ③),不讓批次跑到一半才炸。
3. **確認吞吐代價**:12B map 較慢(ADR-003 已揭示代價),以 `-np` 兩機聚合 + 過夜批次 + checkpoint 吸收(F14)。
4. **`--dry-run` 重估**:以 12B 實測 tps 重算 ETA 區間後再正式跑。
5. **VRAM 緊時備援**(轉達 server 端):`Q3_K_M` 5.69GB(reduce 降質不建議,先縮 `-np`/ctx);VRAM 鬆(16GB+)可買品質 `UD-Q5_K_XL` 8.61GB / `Q8_0` 12.7GB([SRC-012])。

> [UNVERIFIED — community report] gemma-4-12b 的 vision+audio mmproj 在 llama.cpp「驗證可用」為社群回報 [SRC-011];步驟 2 的 vision probe 即為部署時實機確認的關卡。

---

## 10. Tech Radar 表

Ring 判定依 `skills/adr-c4-authoring` Part 3(Adopt = Layer-A+B 皆備;Trial = A 備 B 部分;Assess = A 部分 B 推論;Hold = 棄用/被駁)。與 ThoughtWorks 公開 radar 不同處註明本地依據。

| 技術 | Ring | 依據 / 與 ThoughtWorks 差異 |
|------|------|------|
| **llama.cpp `llama-server`** | Adopt | Layer-A+B:官方 repo 生產文件,`--api-key`/`-np`/`/v1/*`/json_schema 皆原生 [SRC-001]。本案為外部給定 runtime。 |
| **Gemma 4 E4B(現用,純文字)** | Adopt | Layer-A+B:官方發布 + 使用者已生產使用 [SRC-009][SRC-010]。本案 active 模型(ADR-003)。 |
| **Gemma 4 12B UD-Q4_K_XL + mmproj** | Trial | Layer-A 備(檔案規格實證 [SRC-012]);Layer-B 部分——vision mmproj 為 [UNVERIFIED community report][SRC-011]。**尚未部署**,升級日以 vision probe 驗證後方轉 Adopt(D7)。 |
| **Python stdlib(json/ctypes/http/argparse)** | Adopt | Layer-A+B:成熟標準庫;`.txt` 通道原生適配 [SRC-007]。 |
| **pandas** | Adopt | Layer-A+B:母體統計/lift 向量化成熟元件;Nexus pip 可得。僅 `backtest` 使用(最小引入面)。 |
| **rich** | Adopt | Layer-A+B:CLI 進度成熟庫;缺件自動降級純文字(ADR-007),故 Adopt 無鎖定風險。 |
| **ctypes + Windows DPAPI** | Trial | Layer-A 備(DPAPI 為 OS 原生);Layer-B 部分——`ctypes` 綁定為專案自寫薄封裝,需實機驗證加解密往返。ADR-009。 |
| **PyInstaller** | Hold | 未簽章 onefile exe 在銀行 EDR 有官方承認誤判風險 [SRC-005];本階段不採(ADR-002),gate 未解前 Hold。**與 ThoughtWorks 無關**:本地 EDR 政策依據。 |
| **Go 薄殼 client** | Assess | Layer-A 備(Go 交叉編譯成熟,F11);Layer-B 推論——公司內 toolchain/EDR gate 未解(O2)。未來另一交付物(D8),現階段僅觀察。 |
| **llama-server Router Mode** | Trial | Layer-A 備 [SRC-001][SRC-003];Layer-B 部分——與 `--api-key` 併用行為未逐項查證 [SRC-003 unverified]。server 端(外部)選項,client 不依賴(ADR-001)。 |
| **llama-swap** | Assess | Layer-A 備(v201 [SRC-004]);Layer-B 推論——本案未使用,server 端外部替代方案,僅觀察。 |

> **Divergence 註記**:本表為**團隊本地 radar**,非 ThoughtWorks Tech Radar Vol.34 對照。PyInstaller = Hold 與 Go 薄殼 = Assess 的判定純以本案公司環境約束(txt 通道 [SRC-007]、EDR 政策 [SRC-005]、Nexus toolchain O2)為依據,不宣稱與 ThoughtWorks 一致或衝突。

---

## 11. Non-functional Requirements

| 需求 | 目標 | 量測方法 | 來源 |
|------|------|----------|------|
| 弱模型結構化輸出可靠性 | map 輸出 100% 通過 json_schema 或進 failed 隔離 | schema validator 攔截率;`run-manifest.cases_failed` | ADR-004 / [SRC-001] |
| 過夜批次無人值守安全 | 連續 8 失敗即 circuit breaker 停機並存檔 | `circuit_breaker_consecutive_failures` 觸發日誌 | ADR-007 / F15 |
| 中斷可續 | resume 不重打已完成案 | checkpoint 覆蓋率;resume 後 model call 差異 | ADR-007 |
| pattern 鑑別力 | 保留 pattern lift ≥ 校準閾值(母體命中率過高即砍) | `calibration.lift` vs 閾值 | ADR-006 / F16 |
| 名單治理合規 | 報告/名單零「對個人下斷言」用語 | 用語稽核(verify 站 + 交付前檢查) | ADR-008 / F16 |
| 吞吐(E4B 現況) | 由 preflight 實測 tps 決定;不設硬性 SLA(情節性批次) | preflight tps + dry-run ETA | ADR-001 / F13 |

---

## 12. [TODO] 未決項彙總(顯式旗標)

| 標記 | 內容 | 阻塞範圍 | 依據 |
|------|------|----------|------|
| [TODO-O5] | 母體量級/欄位到位後,確定篩選方法(LLM-batch vs 純規則)、lift 砍除閾值、shortlist 上限 | `screen`(⑤⑥)參數,不阻塞 `run` | ADR-006 / F16 |
| [TODO-調參] | self-consistency 觸發閾值與票數、circuit breaker N 值、階段別 timeout,以第一輪產出/實測 tps 校準 | 預設值已給,可運行;需實測微調 | ADR-004 / ADR-007 |
| [TODO-grounding] | 真實 table schema 到位後量測 pattern groundable 落地比例 | `screen` re-grounding pass | ADR-005 / F17 |
| [TODO-vision] | 升級日以實機 vision probe 確認 mmproj(社群回報 [UNVERIFIED][SRC-011]) | 升級日,不阻塞現況純文字 | ADR-003 / D7 |

以上均為**參數/驗證項**,非未定架構決策;pipeline 以現有預設可完整運行(schema-deferred 契約,ADR-005)。

---

## 13. 三層評估註記(AI 元件治理)

本工具為 Level 2-3 批次 pipeline,非 Level 4 multi-agent,**不強制**五重採用條件的完整三層評估。但因含 LLM 抽取/命名元件,採輕量對應:
- **Layer 1 — Unit/assertion**:`json_schema` validator(map 輸出結構)+ verify pass(explanation 斷言對回證據)。
- **Layer 2 — 統計校準取代 LLM-as-Judge**:lift 校準(⑤)以母體命中率客觀砍無鑑別力 pattern,取代主觀評分(ADR-006)。
- **Layer 3 — 人審回流**:`suspects.csv` 覆核結果回流為下輪迭代標註(治理閉環,F16)。

此為 Level 2-3 的合理裁剪,非省略;完整三層評估在未來 pattern 直接接入產線監控時重評(§3 Phase 2.5 條件)。
