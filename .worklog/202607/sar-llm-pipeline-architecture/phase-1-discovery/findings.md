# Findings — Phase 1 Discovery
# Task: sar-llm-pipeline-architecture · Date: 2026-07-25

## F1 — exe 交付路徑受 txt 通道支配(← R2, R3)

二進位執行檔無法走「.txt → zip → Gmail」通道;任何 exe 都必須在公司內建置。因此語言選型實際上由「公司內 toolchain 現況」決定:Python 已確認可用;Go toolchain 未確認;PyInstaller 是否在 Nexus 白名單未確認。

## F2 — llama-server 原生能力覆蓋大部分 gateway 需求(← SRC-001)

- `--api-key`:原生 bearer token 驗證
- `-np / --parallel N`:平行 slot,continuous batching;總 context 由各 slot 均分
- OpenAI 相容:`/v1/models`、`/v1/chat/completions`、`/health`
- `response_format: json_schema` 與 GBNF grammar:constrained decoding —— 弱模型結構化輸出的最大工程槓桿之一

→ 自製 gateway 的「驗證 token」功能非必要條件;只有 per-user token + 稽核日誌需求才 justify 薄 gateway。

## F3 — 多模型並存已有現成解(← SRC-001, SRC-003, SRC-004)

llama-server Router Mode(`--models-dir` / `--models-autoload` / `--models-preset` / `--models-max`):單一端點掛多模型、依請求 model 名路由、LRU 換載、子行程隔離。外部替代:llama-swap(Go 單binary proxy,v201 2026-04)。→ e4b / 12b 並存與 client「/v1/models 下拉選模型」的設計天然吻合,零自製成本。

## F4 — 多模態實際綁 12B 升級(← SRC-002, SRC-008)

Gemma 3(4B/12B/27B)vision 經 mmproj 在 llama.cpp 成熟(ggml-org 預量化 GGUF + mmproj 現成)。Gemma 3n 在 llama.cpp 的 vision/audio 支援需在實際 build 驗證,先當文字-only。→ client 以 capability flag(vision: true/false)設計即可同時相容兩代模型。

## F5 — 自建未簽章 exe 在 EDR 環境有已知誤判風險(← SRC-005)

PyInstaller onefile exe 被 Defender/AV 誤判是官方承認的普遍問題(緩解:簽章、--onedir、送樣 Microsoft)。Go 未簽章 exe 也可能被擋,程度較輕。銀行 EDR 環境下「自建 exe 發布多台 PC」不分語言都有政策風險,需先確認。

## F6 — 瓶頸在 GPU,client 平行能力非決策因子(← R1, F2)

吞吐上限 = 單機 GPU tokens/sec。client 只需維持 -np 個 slot 滿載(個位數~十幾條並發 HTTP),Python threads/asyncio 綽綽有餘。「工程解補弱模型」的實體是 pipeline 設計(map-reduce、constrained decoding、self-consistency、驗證 pass),與 client 語言無關。使用者「Go 較能 cover 弱模型」的假說不成立。

## F7 — 兩種資料狀態的產出能力不同(← R1)

- 評述-only:產「敘事樣態標籤」型 pattern → 用於審查優先排序、抽樣、嚇阻
- 評述 + raw data:才能產量化欄位條件 → 可部署為上游(FCCM/RMS 類)監控條件

相容設計 = 固定 feature schema + optional raw 區塊;pattern 歸納吃聯集。此區分需誠實呈現給需求方(對齊 SAR 專案「raw data 未取得是最大缺口」的現況)。

## F8 — VRAM 粗估(← SRC-008;Medium confidence,待 preflight 實測)

- Gemma 3n E4B Q4:約 4-5GB + KV → 8GB 卡可跑
- Gemma 3 12B Q4 + mmproj + KV:建議 ≥12GB VRAM;8GB 卡需更激進量化或不可行

估計值,列入 client preflight benchmark 驗證項。

---
# Round 2 補充(2026-07-25,使用者回饋後)

## F9 — Gemma 4 已於 2026 上半年發布,取代 F4 的世代框架(← SRC-009, SRC-010, SRC-011)

使用者的認知正確(analyst 原引 Gemma 3 為 cutoff 過期資訊):

- 2026-03-31 發布 E2B / E4B / 31B / 26B-A4B(04-16 加 MTP 變體);**2026-06-03 發布 12B Unified**
- **E4B:128K ctx,text + image + audio**;12B Unified:256K ctx,text + image + audio;26B-A4B / 31B:text + image
- 12B Unified VRAM:4-bit 約 7-8GB、8-bit 約 13-14GB(SRC-010)
- mmproj 為 encoder-free 輕量投影(F16 約 122MB),llama.cpp 之 vision + audio 經 mmproj 已被社群驗證可用(SRC-011,community report)
- Unsloth 建議:E 系列用 8-bit、12B+ 用 dynamic 4-bit;sampling 建議 temperature 1.0 / top_p 0.95 / top_k 64

**設計影響**:多模態不再綁 12B 升級 —— E4B 掛 mmproj 即有 image+audio。capability flag 從「per 世代」改為「per 部署」(該端點是否載入 mmproj)。使用者現用的「gemma e4b」極可能即 Gemma 4 E4B(待確認,O4)。

## F10 — 範圍定調:server 端為外部給定(← 使用者 round 2)

Gateway 一定會做(治理監控需求),但 server 端(含 gateway)非本諮詢可干預範圍。設計後果:

- Client 只依賴 OpenAI 相容表面:`/v1/models` + `/v1/chat/completions`;**不假設 `/health` 或 llama-server 專屬端點會被 gateway 代理**(可設定、有 fallback)
- Pipeline 跑在使用者自己的 PC(公司內 Python 已確認),經 LAN 打 gateway
- F2/F3 中「server 端怎麼配」的內容降級為背景知識,不再是建議標的

## F12 — 12B 升級目標檔案實測規格(← R5, SRC-012;round 3)

- `gemma-4-12b-it-UD-Q4_K_XL.gguf`:**7.37 GB**;`mmproj-F16.gguf`:**175 MB**
- 使用者選擇與 Unsloth 官方建議一致(12B 用 dynamic 4-bit,SRC-010)
- VRAM 帳:權重 7.37 + mmproj 0.18 + KV cache(-np × ctx,約 0.5-1.5GB @ 2-4 slots × 4-8K)+ 運算緩衝 ≈ **9-10GB 實用需求 → 12GB 卡舒適,8GB 卡 GPU-only 不可行**
- 同 repo 備援量化:VRAM 緊 → Q3_K_M 5.69GB(reduce 層降質不建議,先縮 -np/ctx);VRAM 鬆(16GB+)→ UD-Q5_K_XL 8.61GB / Q8_0 12.7GB 可買品質
- Server 端注意(轉達用,非本諮詢範圍):llama-server 啟動須帶 `--mmproj` 才有多模態;不帶則該端點為純文字,且 API 層不會主動聲明

## F13 — Round 4 環境事實(← R6)

- 現用 = Gemma 4 E4B、純文字部署(無 mmproj);vision 隨 12B 升級一次到位 → 升級日前 client 一律 `vision: false`
- 兩台 GPU PC 掛在 gateway(reverse proxy)之後 → client 只認 gateway 單一 base_url;聚合吞吐由 preflight 實測 tps 自然涵蓋;個別後端故障表現為 5xx/timeout,client 以 retry + 明確錯誤處理,不感知後端
- **Nexus 同時支援 go get 與 pip** → 未來 exe 兩條路(Go 編譯 / PyInstaller)的依賴面都通;剩餘 gate 只有 EDR 政策與 toolchain 安裝(未來階段確認)
- 使用者面:本次自用;「打包 exe 給其他單位 user」為未來確定會出現的情境(模式複製時),非本次交付

## F14 — 單一模型流程的取捨評估(← R6;分析)

使用者要求全流程同一模型、不動態挑模型。評估:**接受**。
- 支持:(a) 可稽核性——一個 run 一顆模型,manifest 歸因乾淨;(b) 簡化——無路由邏輯、無跨後端協調;(c) 兩台 GPU PC 若各掛不同模型,two-tier 需兩機同時在線,操作依賴加倍;(d) 升級後全流程 12B,原 two-tier 的 reduce 品質動機自動滿足。
- 代價:升級 12B 後 map 階段吞吐下降(12B 每 token 較慢)。緩解:-np 並行(兩台機聚合)+ 過夜批次 + checkpoint;pattern 挖掘為情節性工作,非延遲敏感。
- 可逆性:profile 抽象保留,two-tier 未來只是 config 層改動,不動程式。

## F15 — UX 功能評估(← R7;分析)

以「自用 CLI,但同時是未來『打包給他單位』模式的原型」為投資基準,分三檔:

**納入本版**:互動選單模式(無參數啟動即選單,滿足「一看就會」且是未來 exe client 的設計種子)/ rich 進度條(Nexus pip 可得,缺件自動降級純文字)/ plan preview(--dry-run:不打模型即出案量、欄位檢查、抽樣實測速率、ETA 區間)/ 執行結束摘要 / graceful Ctrl+C(收尾在途請求 + 存檔 + 印續跑指令)/ circuit breaker(連續 N 失敗安全停機,過夜無人值守必備)/ 失敗案隔離 + retry-failed 子命令 / --sample N 試跑與 --case-id 單案除錯(prompt 迭代的核心工作流)/ 階段別 timeout / 全繁中訊息 / token 遮罩 / --config 多環境。

**可選(不擋交付)**:完成時 Windows toast 或提示音;HTML 版報告(Markdown 必有)。

**Backlog v2**:跨 run pattern 比較(prompt A/B 收斂分析)——與人機誤判治理迭代高度相關,但需第一輪 pattern 產出後才有素材。

**明確不做(過度工程界線)**:plugin 架構、GUI framework、web 服務化。彈性止於「設定檔 + CLI 參數 + 模式開關」。

錯誤訊息設計原則:三段式 actionable ——「什麼壞了 + 影響 + 具體下一步指令」;錯誤分類(網路/token/模型/資料/伺服器)各有對應指引。

## F16 — 母體篩選階段的三個設計約束(← R8;分析)

1. **Schema grounding 決定 pattern 的可用範圍**:pattern 必須分兩類——`groundable`(executable_condition 可完全落到母體 schema 欄位 → 可進篩選)與 `narrative-only`(語意特徵無對應欄位 → 留在審查端用,不進母體篩選)。table schema 是判類依據,這是 R8 揭示的 schema 真正角色。
2. **篩選必須是漏斗,不能逐筆 LLM**:規則層掃全母體(便宜、可全量、可重跑)→ LLM 只對 shortlist 裁決/排序(貴、少量);若母體含文字欄位,LLM-batch 分類僅適用於千~萬級量體。量級是方法選擇的決定參數(O5)。
3. **只有陽性樣本的選擇偏差**:pattern 皆從已通報案例(全陽性)挖出,「通報案常見」≠「有鑑別力」(例:頻繁轉帳在無辜母體同樣常見)。必須以母體命中率校準——pattern 對母體命中率過高即無鑑別力,砍掉或收緊條件(lift = 確定案例命中率 ÷ 母體命中率)。此校準步與名單產生步是同一次掃描,一石二鳥。

**治理警示**:疑似名單的語意 = 審查優先排序,非涉洗錢判定;報告用語不得對個人下斷言(對齊人機誤判治理框架與 AML 保密義務)。名單覆核結果回流即為 pattern 迭代的標註素材(治理閉環)。

**兩種母體讀法**(O5 待確認,架構皆相容,僅參數不同):(i) FCCM 案件全集(含未通報,有評述文字,千級 → LLM-batch 可行);(ii) 交易/客戶原始表(百萬級 → 純規則掃描 + shortlist LLM)。

## F17 — Schema 延後供給的影響分析(← R10)

架構層零影響,因七站天然拆成兩半:①-④(挖掘,吃評述)不需要 table schema;④ 末的 grounding 判類與 ⑤⑥(校準/篩選)才需要 schema + 母體。以 patterns.yaml 為兩半的交接物 → 挖掘先跑、篩選後補,是設計本來的形狀,不是妥協。

實際代價(兩項,皆可控):
1. 抽取 prompt 無法預先偏向「落得了欄位」的特徵 → 緩解:feature schema 內建量化核心欄位(金額級距/頻次/期間/通路/對手方型態——任何交易表都有的普世欄位),第一天就以可落地形式正規化抽取。
2. Schema 到位後需一次 re-grounding pass(LLM 將各 pattern 條件改寫為實際欄位表達,判 groundable / narrative-only);部分 pattern 預期落不了地 → 那本來就是 narrative-only,非錯誤。

附帶:確定案例筆數不需預先提供——ingest 時工具自報,支持度低的 pattern 自動標低信心(confidence 欄位既有設計)。

## F11 — 更正使用者前提:純 Go 可從 Mac 交叉編譯 Windows exe(stable 常識,Go 官方 GOOS/GOARCH)

「mac 不能編譯 windows runtime bin」對 PyInstaller 成立(不支援跨平台打包),對純 Go 不成立(`GOOS=windows GOARCH=amd64 go build` 即產 .exe)。但結論不變:**二進位進不了 txt 通道**,公司內建置仍是唯一路徑;真正的 gate 是公司內 toolchain(Nexus 上有無 Go / PyInstaller,O2)。
