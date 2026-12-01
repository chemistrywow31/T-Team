# C4 Level 2 — Container：SAR Pattern 分析工具

```mermaid
graph TB
    Analyst["稽核分析者"]
    Gateway["Gateway → llama-server<br/>(外部,OpenAI 相容 API)"]

    subgraph tool["SAR Pattern 分析工具(使用者 PC · Python)"]
        CLI["cli<br/>選單 + 子命令 + dry-run + 進度<br/>Python stdlib argparse + rich(Adopt)"]
        Config["config<br/>config.json 讀取 · 優先序 · wizard<br/>stdlib json + ctypes/DPAPI(Trial)"]
        API["api<br/>OpenAI 相容 client<br/>/v1/models · /v1/chat/completions<br/>stdlib http(Adopt)"]
        Preflight["preflight<br/>可達性 · token · 試推 tps · vision probe"]
        Engine["engine(批次引擎)<br/>並發 slot · checkpoint/resume<br/>circuit breaker · graceful cancel · 選擇性投票"]

        subgraph stages["七站 stage 模組"]
            Ingest["ingest ①<br/>案例評述 + schema 讀入"]
            MapV["prompts + engine ②③<br/>map 逐案抽取 · verify"]
            Reduce["reduce ④<br/>統計聚類 + LLM 命名 + grounding 判類"]
            Backtest["backtest ⑤⑥<br/>calibrate(lift)· screen(母體掃描)"]
            Report["report ⑦<br/>MD/HTML 雙渲染 · patterns.yaml · suspects.csv · manifest"]
        end

        Schema["schema<br/>feature schema + grounding 邏輯"]

        Runs[("runs/{run_id}/<br/>checkpoint · failed.jsonl · 中間態")]
        Deliver[("deliver/{run_id}/<br/>交付包五檔")]
    end

    Analyst -->|"啟動 / 選單"| CLI
    CLI --> Config
    CLI --> Preflight
    CLI --> Engine
    Config -->|"DPAPI 解密 token"| API
    Preflight --> API
    Engine --> API
    API -->|"HTTP(S)/內網 Bearer<br/>(TLS 由 gateway 決定)"| Gateway

    CLI --> Ingest
    Ingest --> MapV
    MapV --> Reduce
    Reduce --> Schema
    Reduce --> Backtest
    Schema --> Backtest
    Backtest --> Report

    Engine --> MapV
    MapV -->|"逐案結果"| Runs
    Engine -->|"斷點/失敗集"| Runs
    Reduce -->|"patterns.yaml(交接物)"| Deliver
    Report --> Deliver
```

## Legend

### 容器 / 模組(deployable = 單一 Python 套件,模組為邏輯容器)
1. **cli** — 進入點。無參數啟動 → 互動選單;子命令 `run`/`screen`/`preflight`/`retry-failed`/`report`/`config`;`--dry-run` 計畫預覽;rich 進度(缺件降級純文字)。Tech Radar: rich = Adopt(ADR-002)。
2. **config** — 讀 `config.json`,優先序 CLI > 環境變數 > 設定檔;首次執行進 wizard;token 經 DPAPI 加密落地。Tech Radar: ctypes+DPAPI = Trial(ADR-009)。
3. **api** — OpenAI 相容 client,只打 `/v1/models` 與 `/v1/chat/completions`,Bearer token(ADR-001)。stdlib http = Adopt。
4. **preflight** — 可達性 → token(401/403 與網路錯誤分開報)→ 1-token 試推 + tps 實測 → `vision: true` 時送測試圖做 capability probe(ADR-003 / D7)。
5. **engine** — 批次引擎:並發 slot(維持 `-np` 滿載)、checkpoint/resume、circuit breaker、graceful cancel、選擇性 self-consistency 投票(ADR-004 / ADR-007)。
6. **七站 stage 模組**:
   - **ingest ①** — 讀確定案例評述 + schema(選配);自報案例筆數(ADR-005)。
   - **map/verify ②③** — 由 `prompts` 供模板、`engine` 驅動;json_schema constrained decoding(ADR-004)。
   - **reduce ④** — 程式碼統計聚類 + LLM 命名 + 五欄 explanation + schema grounding 判類(groundable / narrative-only)(ADR-004 / ADR-005 / ADR-008)。
   - **backtest ⑤⑥** — calibrate(lift 校準砍無鑑別力)+ screen(母體漏斗掃描 → 疑似名單);同一掃描機制兩次應用(ADR-006)。pandas = Adopt。
   - **report ⑦** — MD + HTML 單檔自含雙渲染 + patterns.yaml + suspects.csv + run-manifest.json(ADR-008)。
7. **schema** — feature schema 定義(含量化核心欄位)+ grounding 邏輯(ADR-005)。
8. **runs/{run_id}/**(儲存)— checkpoint、`failed.jsonl`、逐案中間態(ADR-007)。
9. **deliver/{run_id}/**(儲存)— 交付包五檔;`patterns.yaml` 為 run→screen 交接物(ADR-005 / ADR-008)。

### 協定 / 關係
- **cli → 各模組**:本機函式呼叫(單一 process)。
- **api → Gateway**:HTTP(S) over 內網,Bearer token,OpenAI 相容(唯一對外協定,ADR-001)。TLS 由 gateway 部署決定(外部範圍);client 兩者皆支援,base_url 為 http 且非 localhost 時 preflight 顯示明文傳輸警告(Phase 6 review Major-1)。
- **reduce → deliver(patterns.yaml)**:mine 與 screen 兩半的交接物(ADR-005)。
- **engine ↔ runs/**:checkpoint 寫入與 resume 讀取(ADR-007)。
