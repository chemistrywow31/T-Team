# References — Phase 1 Discovery
# Task: sar-llm-pipeline-architecture(SAR pattern 分析工具:client-server LLM 架構與語言選型)
# Date: 2026-07-25

## R1 — 使用者諮詢原文(internal, 2026-07-25 本 session)

「SAR 洗錢防制資訊彙整」+ 本次需求陳述:

- 想把工具做成 Windows 執行檔(client),GPU 算力機當 server
- Server 端:API gateway 轉接 llama.cpp API,介面同 llama.cpp 但加 token 驗證
- Client 需求:連線測試、token 設定、選模型(打 `/v1/models`)、基本防呆
- 動機:辦公室環境特殊,部署線上服務非常麻煩、無現成算力 → 用有 GPU 的 Windows PC 提供 LLM 運算
- 模型:現用 Gemma 3n E4B;計劃升級 Gemma 3 12B + mmproj 多模態;client 須相容兩者
- 期望用工程解淡化小模型能力不足:多批次運算取代一次大量 context 推論
- 系統須相容「只有評述」與「評述 + raw data」兩種資料狀態
- Input:CSV 檔 + DB 結構;Output:有洗錢嫌疑的 data pattern(用作之後監控條件)
- 使用者自我懷疑:若只是分析,可能不需要 exe client,「有介面的腳本」也行
- 明確提問:client 工具用 Golang 還是 Python?使用者假說:Go 平行處理優勢可 cover 弱模型表現

用途:需求盤點、consultation level 分類、方案評估的輸入。

## R2 — memory/company-email-txt-channel.md(internal, 2026-07-24)

- 程式碼進公司唯一通道:全檔改 `.txt` → zip → Gmail(25MB 分卷)→ 公司端還原
- 公司端依賴經內部 Nexus 安裝(少數缺件需 ship-deps 逃生艙)
- **公司端已確認有 Python 可跑腳本**;團隊語言 go/py/js/ts 混合;Go toolchain 在公司內是否可用:未確認
- 已交付 tools/txt-ship(pack.py / deploy.py)

用途:部署可行性硬約束;語言選型的關鍵證據。

## R3 — tools/txt-ship/(internal repo)

現行交付通道實作(Python:pack.py / deploy.py)。佐證:公司內「跑 Python 腳本」路徑已被實際驗證過。

## R5 — 使用者指定之升級目標模型檔(internal, 2026-07-25 round 3)

- https://huggingface.co/unsloth/gemma-4-12b-it-GGUF/blob/main/gemma-4-12b-it-UD-Q4_K_XL.gguf
- https://huggingface.co/unsloth/gemma-4-12b-it-GGUF/blob/main/mmproj-F16.gguf

用途:12B 升級目標具體化;VRAM 估算與 client reduce profile 落地值。

## R6 — 使用者 round 4 回覆(internal, 2026-07-25;O1/O2/O4 全數回應)

- 現用模型確認為 Gemma 4 E4B(具體 quant 型號忘記,以 /v1/models 回報為準);目前未掛 mmproj,12B + mmproj 一起升級
- **要求整個流程使用同一個模型,不要動態挑模型**(使用者判斷較適當)
- 本次分析工作自用即可;但「以後工具若都採此模式,一定會有打包執行檔給其他單位 user 的情境」
- GPU PC 共兩台;gateway 將有 reverse proxy 作用
- Nexus 確認同時支援 golang `go get` 與 python `pip`

用途:Phase 1 收斂;D4-r4 / D6-r2 / D8 的直接依據。

## R7 — 使用者 round 5 UX 需求(internal, 2026-07-25)

- 工具需彈性 + 體驗優良;重試、接續進度、錯誤訊息為必備
- 介面淺顯易懂好操作、「一看就會」
- 需有預估執行流程、時間、進度顯示等體驗導向設計
- 委託 analyst 評估其餘未提及但適合導入的體驗設計

用途:Phase 4(UX)需求輸入,併入 Phase 5 spec;F15 / D9 的依據。

## R8 — 使用者 round 6:工具最終目的定義(internal, 2026-07-25)

「利用目前 table schema 跟一些確定的案例分析出 pattern → 產出洗錢 pattern 集合 → 對目前已有的母體資料分析、挑出疑似洗錢資料 → 交付 pattern 集合與疑似洗錢資料」

要點:(1) table schema 的角色明確化 = pattern 落地到欄位的依據;(2) 新增「母體篩選」與「疑似名單交付」兩個目的性階段;(3) 母體資料為「目前已有」,但具體內容/量級未述(O5)。

用途:D10 / D5-r2 / F16 的依據;交付物定義的最終輸入。

## R9 — 使用者 round 7:pattern 解釋需求(internal, 2026-07-25)

分析後每個 pattern 需給出解釋——為何懷疑此 pattern 涉洗錢的原因;產出於 MD 與 HTML 報告中。

用途:D5-r3(pattern card 增加 explanation 結構;HTML 升為必交)。

## R10 — 使用者 round 8:表結構延後供給(internal, 2026-07-25)

詢問 table schema 可否先從缺、之後回補(條件:不影響整體設計)。O5(母體細節)一併順延至 screen 階段前供給。

用途:D11(schema-deferred 運作契約;mine/screen 拆分定案);Phase 1 關閉的最後輸入。

## R4 — 外部技術查證(2026-07-25 WebSearch)

llama-server 能力(--api-key / -np / /v1/models / json_schema / Router Mode)、Gemma 3 vision via mmproj、llama-swap、PyInstaller AV 誤判。完整條目見 `../phase-2-analysis/source-registry.yaml` SRC-001 ~ SRC-008。
