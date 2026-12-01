# Decisions — Phase 1 Discovery(preliminary,待使用者確認)
# Task: sar-llm-pipeline-architecture · Date: 2026-07-25

## Consultation Level 分類

**Level 2-3**(prompt chaining + 結構化抽取 + 工具管線;無 multi-agent 編排必要)。
Source Registry 採 Level 3 允許的精簡格式(仍以 yaml 完整欄位登錄,成本低)。

## AI Decision Tree Trace(rules/pragmatism.md 必要項)

- **Q1(ROI ≥ 15×?)**:以 capability-unlock 例外成立 —— 基線(人工逐案 + 單次 chat)無法跨數百案做交叉歸納與一致性標註;專案成效定義即「比人工抓得多」,基線能力缺口真實存在,解鎖價值 = 產出可用於監控條件的 pattern 庫。
- **Q3(複雜度層級?)**:Level 2-3(prompt chain + 結構化抽取)→ 依決策樹:**單模型 pipeline,停**。不引入 multi-agent、不引入 agent framework。
- Q2 / Q4:未達 Level 4,不適用。

## Phase 2.5 Trigger 評估(coordinator 義務,記錄於此)

**未觸發。** (1) 非 Level 4 multi-agent;(2) 建議標的為內部離線分析工具,pattern 經人工審視後才可能成為監控條件,非直接綁定 >10K 使用者產線或金融產線變更;(3) 使用者未要求 stress-test;(4) 分析信心:架構/語言 High;Medium 項(F8 VRAM 估計、3n vision 支援)皆已列為驗證項而非決策依據。若未來 pattern 直接接入 FCCM 產線監控,該 spec 階段重新評估。

## D1 — 架構方向:採用 client-server,但 pattern 挖掘管線直接跑在 GPU 機本機

採納使用者的 llama-server on office GPU PC 架構。修正案:本階段(pattern 挖掘)的 pipeline 就部署在 GPU 機上本機執行(資料+算力同機、單一環境、機敏 SAR 資料不過網路);「發給同仁的 client」延後到需求確認。
評證:F1、F5、F6;R1(使用者自己已懷疑 exe 必要性)。
替代案:立即做 per-PC exe 全面發布 —— 駁回(通道與 EDR 不確定、使用人數未確認、違反 simplest-solution)。
影響:本階段交付物從「exe client」變更為「Python pipeline + 設定檔」。

## D2 — 驗證與多模型:優先用 llama-server 原生功能,不自製 gateway

`--api-key` 做 token 驗證;Router Mode(或雙 instance / llama-swap)做 e4b/12b 並存與依名路由。自製薄 gateway 僅在「per-user token + 稽核日誌」需求成立時加上。
評證:F2、F3。替代案:自寫 gateway 起手 —— 駁回(重複造輪)。
影響:server 端零自製程式碼即可起跑;client 的「選模型」直接吃 /v1/models。

## D3 — 語言:本階段 Python;Go 保留為未來薄殼 client 的條件選項

Pipeline 與第一版工具用 Python:公司端已確認可用(F1)、txt 通道原生適配、本階段關鍵資源是「prompt/schema/統計的迭代速度」。Go 啟用條件 = 公司內有 Go toolchain 且確有「免 runtime 大規模發布」需求。
評證:F1、F5、F6。
替代案:all-Go —— 駁回(公司內 toolchain 未確認、資料迭代慢、平行優勢在此場景用不上);PyInstaller exe —— 條件保留(需 EDR 政策確認)。
使用者假說修正:「Go 平行能力可 cover 弱模型」不成立(F6),弱模型補償在 pipeline 設計與 constrained decoding。

## D4 — 弱模型工程解:map-reduce + constrained decoding + 選擇性 self-consistency

Map(每案 1 call,固定 JSON feature schema,json_schema/GBNF 強制)→ Reduce(程式碼統計歸納,非 LLM 大 context)→ LLM 僅做 cluster 命名/精煉 → backtest 產 pattern cards。self-consistency 2-3 票僅用於邊界案例;checkpoint/resume;per-model profile(ctx 預算 / -np / vision flag)。
評證:F2、F4、F6、F8。
替代案:一次大 context 全庫歸納 —— 駁回(弱模型長 context 退化;與使用者工程解方向一致地排除)。

## D5 — 產出格式:可執行的 pattern card

每個 pattern 含:描述、signal_fields、executable_condition(規則/regex/SQL 片段)、evidence_case_ids、backtest 指標(人抓/機抓/誤判象限)。錨定專案成效定義:比人工多、嚇阻效果、人機誤判治理;不追求 100% recall。
評證:F7、R1(§3 成效定義)。

---
# Round 2 修訂(2026-07-25,使用者回饋後)

## 使用者已確認事項

1. 公司內編譯本為既定計畫(與 D3 的通道分析一致;使用者「Mac 不能編 Windows bin」前提經 F11 更正,結論不變)
2. **Gateway 一定會做**(治理監控需求)→ D2 被外部事實取代:gateway 非本諮詢標的,client 以「llama.cpp 相容 API + token」為外部給定介面
3. **Server 端非可干預範圍** → D1 修訂:pipeline 跑在使用者自己 PC,撤回「上 GPU 機本機跑」的修正案
4. Client 需要設定檔(server host + token)→ 新增 D6
5. 模型世代:使用者認知(Gemma 4)正確,analyst 原引 Gemma 3 為過期資訊 → D4 修訂

## D1-r2 — Pipeline 部署位置:使用者自機,經 LAN 打 gateway

評證:F10。原 D1 的 colocate 建議因範圍定調撤回;其餘(分階段、core lib + 薄殼)不變。

## D4-r2 — 模型策略更新為 Gemma 4 世代

- Map 層:Gemma 4 E4B(現用;128K ctx;掛 mmproj 才有 image/audio)
- Reduce 層:Gemma 4 12B Unified(2026-06-03 釋出;256K ctx;4-bit 約 7-8GB VRAM)
- Capability flag 改為 **per 部署**(端點是否載 mmproj),非 per 世代
- Sampling 以 vendor 建議起手(temp 1.0 / top_p 0.95 / top_k 64);決定性靠 json_schema 約束與選擇性投票,不靠硬降 temp
- 兩層分工、map-reduce、constrained decoding 等工程解全部不變
評證:F9;SRC-009 ~ SRC-011。

## D4-r3 — 12B 升級目標 pin 定(round 3)

Reduce 層目標檔:`gemma-4-12b-it-UD-Q4_K_XL.gguf`(7.37GB)+ `mmproj-F16.gguf`(175MB)。選擇符合 Unsloth 建議,採納。VRAM 實用需求約 9-10GB(F12)。評證:R5、F12、SRC-010、SRC-012。

## D7 — Preflight 加入 vision capability probe(round 3,擴充 D6)

Profile 聲明 `vision: true` 時,preflight 對該模型送一張極小測試圖:成功 → 確認多模態;失敗 → **警告並降級為純文字模式**,不讓批次跑到一半才炸。理由:server 端是否帶 `--mmproj` 啟動非 client 可控也不可見(F12),能力必須探測、不能信任設定。評證:F10、F12。

## D6 — Client 設定檔設計(新增)

- 格式:JSON(Python stdlib 可讀,零依賴;附 .sample 與說明)
- 內容:server(base_url / timeout / health_path 可空)、auth(token 經 Windows DPAPI 加密落地,不明文)、models(map / reduce 兩個 profile:name / ctx_budget / vision flag)、run(concurrency / retries / checkpoint_dir)、io(input / schema / output)
- 優先序:CLI 參數 > 環境變數 > 設定檔;首次執行進入互動 wizard(填 host + token → preflight → DPAPI 存檔)
- Preflight 僅用 OpenAI 相容表面:可達性 → `/v1/models`(401/403 與網路錯誤分開報)→ 1-token 試推 + tps 實測
評證:F10;R1 round 2(使用者確認需求)。

## Open Questions(更新;O3 因 server 外部化而移除——ETA 改以 runtime 實測 tps 估算)

- **O1** Client 最終使用者與部署面:只有使用者(+Jack?)跑,還是發布給稽核同仁多台 PC?(決定 GUI/打包投資)
- **O2** 公司內建置能力:Nexus 有無 Go toolchain / PyInstaller?EDR 對自建未簽章 exe 的政策?(決定 exe 路線是否存在)
- **O4**(新)現用「gemma e4b」是否即 Gemma 4 E4B?server 端是否已掛 mmproj?(決定 map 層可否吃影像、ctx 預算基準)

## Assumption(如錯請使用者糾正)

- **A1**:input 的「db 結構」= DB schema 文件 + CSV 匯出資料,pipeline 不直連 DB。

---
# Round 4 修訂(2026-07-25)— O1/O2/O4 全數回應,Phase 1 收斂

## D4-r4 — 單一模型流程(取代 two-tier 運行分工)

全流程使用同一顆模型;不做 per-stage 動態挑模型。現在 = Gemma 4 E4B(純文字);升級日 = 12B UD-Q4_K_XL + mmproj 一次切換。階段差異只在 prompt,不在模型。profile 抽象保留(單一 active),two-tier 若未來需要僅為 config 改動。
評證:F14(取捨評估:可稽核性+簡化 > map 吞吐代價,且可逆)。
使用者代價揭示義務:已於 F14 記錄「升級後 map 較慢,靠 -np/過夜批次吸收」。

## D6-r2 — Config 單模型化

`models{map,reduce}` 改為單一 `model{name, ctx_budget, vision}`;`name: "auto"` = `/v1/models` 僅一顆時自動採用,多顆時強制指定並列出清單。現在 `vision: false`;升級日改 `ctx_budget: 8000, vision: true`,D7 probe 驗證 mmproj 真的掛上。
評證:R6、F13。

## D8 — 交付範圍定案(取代 D1 的階段二保留項)

本次交付 = Python pipeline + CLI(自用)。「打包 exe 給其他單位 user」確認為未來真實情境(非假設),但屬**另一個交付物**:薄互動 client(打 gateway 的查詢/操作工具),非本 pipeline 的打包。屆時 Go 編譯與 PyInstaller 兩路依賴面均已確認可行(Nexus 支援 go get + pip),決策 gate 只剩 EDR 政策與公司內 toolchain 安裝,於該情境出現時以本 worklog 的 F5/F11/F13 為基礎重啟評估。
評證:R6、F5、F11、F13。

## D9 — UX / 體驗設計定案(round 5,併入 Phase 5 spec)

採納 F15 分檔:納入本版 13 項(選單模式、rich 降級式進度、plan preview、結束摘要、graceful cancel、circuit breaker、失敗隔離與 retry-failed、sample/單案除錯、階段別 timeout、繁中訊息、token 遮罩、多環境 config、資料驗證摘要);可選 2 項(toast/HTML 報告);backlog 1 項(跨 run 比較);明確不做 plugin/GUI framework/web 化。錯誤訊息採三段式 actionable 原則。
評證:R7、F15;pragmatism 界線已載明。

## D10 — Pipeline 尾端擴充:grounding → calibrate → screen → deliver(round 6)

七站定版:① ingest(確定案例評述 + schema)→ ② map 逐案抽取(LLM)→ ③ verify(LLM)→ ④ reduce 候選 pattern(code 統計 + LLM 命名)**+ schema grounding 判類**(groundable / narrative-only)→ ⑤ calibrate(候選條件掃母體:命中率 + lift 校準,砍無鑑別力 pattern)→ ⑥ screen(定版 pattern 掃全母體 → 疑似名單,規則優先;LLM 僅裁決 shortlist)→ ⑦ deliver(pattern 集合 + 排序疑似名單)。⑤⑥ 為同一掃描機制的兩次應用。
評證:R8、F16。替代案:母體逐筆 LLM —— 駁回(量級不可行、成本無上限);只交 pattern 不篩母體 —— 被 R8 目的定義取代。

## D5-r2 — 交付物定版(取代 D5)

交付物 = (a) **pattern 集合**:每張卡含 executable_condition(groundable)或 narrative 判準(narrative-only)、evidence_case_ids、校準統計(確定案例命中率 / 母體命中率 / lift)、backtest 人機誤判象限;(b) **疑似名單**:每筆帶命中 pattern 清單、證據欄位值、綜合分數排序。名單語意 = 審查優先排序非判定(F16 治理警示)。覆核結果回流為下輪迭代標註。
評證:R8、F16、SRC-006(成效定義)。

## D5-r3 — Pattern 解釋結構 + 報告雙格式(round 7,擴充 D5-r2)

每張 pattern card 增加固定結構的 explanation(LLM 於 ④ 站生成、③ 站同款 verify 紀律覆核——每個斷言須可對回證據案例,防弱模型編故事):

1. `typology`(洗錢手法歸類)2. `mechanism`(此 pattern 對應的洗錢操作方式)3. `why_suspicious`(可疑判斷理由,引用證據案例與統計)4. `false_positive_scenarios`(可能誤判的正常情境——對齊誤判治理)5. `regulatory_mapping`(對應主管機關公告之疑似洗錢態樣代碼;無對應者標記「新態樣候選」)。

`regulatory_mapping` 為 analyst 主動加值項:態樣清單以設定檔(typologies.yaml)供給、可抽換,不寫死;使用者可否決。

報告:MD + HTML 皆必交(HTML 自 optional 升級)。同一份報告資料模型雙渲染;HTML 為單檔自含(無外部資源,離線瀏覽器可開),stdlib 字串模板產生。交付包:report.md / report.html / patterns.yaml / suspects.csv / run-manifest.json。
評證:R9、F15、F16(治理警示沿用:解釋描述 pattern,不對個人下斷言)。

## D11 — Schema-deferred 運作契約 + mine/screen 拆分定案(round 8)

- CLI 拆成兩個主命令:`run`(挖掘:①-④,schema 為選配)與 `screen`(補 schema + 母體後:grounding → calibrate → screen,即 ⑤⑥)。交接物 = patterns.yaml。
- Schema 從缺時:`run` 照常產出 pattern 集合 + 解釋 + MD/HTML 報告;deliverable 標註「未經母體校準——鑑別力未驗證」(evidence 紀律,防止未校準 pattern 被當成品使用)。
- Schema 到位後:`screen` 起手自動做 re-grounding pass,毋須重跑挖掘。
- Feature schema 內建量化核心欄位(F17 緩解 1)。
- O5(母體細節)順延至 screen 前供給,architecture 不受影響(F16 已載明兩讀法皆相容)。
評證:R10、F16、F17。

## Phase 1 完成判定

O1/O2/O4 已回應;A1 假設已兩輪未被反對,列入完成摘要待最終首肯。Phase 1 三檔案 + source registry(12 筆)齊備。**待使用者 acknowledgment 後進入 Phase 5(client 細部 spec:ADR + 模組設計)**;Phase 2/3 的分析與選型實質已完成於 D1-D8 與 registry,Level 2-3 諮詢不另開獨立分析文件。
