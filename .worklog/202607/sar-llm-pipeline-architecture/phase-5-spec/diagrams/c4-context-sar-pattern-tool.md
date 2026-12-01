# C4 Level 1 — System Context：SAR Pattern 分析工具

```mermaid
graph TB
    Analyst["稽核分析者<br/>(工具使用者)"]
    Requester["需求方<br/>(交付對象:監控條件/名單)"]

    subgraph tool["SAR Pattern 分析工具<br/>(Python pipeline + CLI,本諮詢範圍)"]
        Tool["mine / screen pipeline<br/>七站:ingest→map→verify→reduce→calibrate→screen→deliver"]
    end

    FCCM["FCCM 匯出資料<br/>(確定案例評述 + table schema + 母體 CSV)"]
    Gateway["Gateway<br/>(治理監控 reverse proxy;外部給定,非本諮詢範圍)"]
    GPU1["GPU PC #1<br/>llama-server(Gemma 4)"]
    GPU2["GPU PC #2<br/>llama-server(Gemma 4)"]

    Analyst -->|"CLI 操作 / 選單"| Tool
    FCCM -->|"CSV + schema 檔(離線讀入)"| Tool
    Tool -->|"OpenAI 相容 API<br/>/v1/models · /v1/chat/completions<br/>Bearer token(LAN)"| Gateway
    Gateway -->|"反向代理 + 聚合"| GPU1
    Gateway -->|"反向代理 + 聚合"| GPU2
    Tool -->|"交付包:report.md/html · patterns.yaml · suspects.csv"| Requester
```

## Legend

### 角色與外部系統
1. **稽核分析者(工具使用者)** — 在自己的 Windows PC 上操作本工具;透過 CLI/選單發起 `run`(挖掘)與 `screen`(母體篩選),迭代 prompt 與審視產出。
2. **需求方(交付對象)** — 接收 pattern 集合與疑似名單;pattern 經人工審視後可能成為上游監控條件。名單語意為審查優先排序,非涉洗錢判定(ADR-006 / ADR-008 治理警示)。
3. **FCCM 匯出資料** — 輸入來源:確定案例評述、table schema 文件、母體 CSV。工具離線讀檔,**不直連 DB**(假設 A1)。schema 與母體可延後供給(ADR-005)。
4. **Gateway** — 治理監控用 reverse proxy,聚合兩台 GPU PC。**外部給定,非本諮詢可干預範圍**(ADR-001 / F10)。工具只認單一 `base_url`。
5. **GPU PC #1 / #2** — 各跑一個 `llama-server`(Gemma 4 E4B 現用;升級日 12B UD-Q4_K_XL + mmproj)。工具不感知後端拓撲,個別故障表現為 5xx/timeout(ADR-001 / F13)。

### 關係
- **Analyst → Tool**:本機 CLI 操作。
- **FCCM → Tool**:離線 CSV + schema 檔讀入,機敏資料不外流。
- **Tool → Gateway**:僅 OpenAI 相容表面 + Bearer token,走公司 LAN(ADR-001)。
- **Gateway → GPU PC**:反向代理與聚合,由外部負責。
- **Tool → 需求方**:交付包(五檔,ADR-008)。
