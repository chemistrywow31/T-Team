# Findings — Phase 5 Spec Authoring
# Task: sar-llm-pipeline-architecture · Date: 2026-07-25
# (由 Solution Coordinator 代 Spec Writer 落檔:原寫入遭 harness 檔名規則阻擋,內容為 Spec Writer 原文)

spec 撰寫過程的設計層發現(將決策落為可實作規格時浮現;皆可追溯至上游 F/D)。

## SF1 — 決策集無矛盾,修訂為乾淨 supersession(← decisions.md 全讀)
D1→D1-r2、D2→(外部事實取代)、D4→D4-r2/r3/r4、D5→D5-r2/r3、D6→D6-r2 皆為單向取代,無互相衝突的並存決策。八個 ADR 一對一涵蓋最終定案版,無需合併或拆分決策。→ Spec 可直接正式化,不需回退 Solution Analyst。

## SF2 — 每個 C4 L2 容器皆有對應 ADR,無 orphan(← 一致性自檢)
config/api→ADR-001/002/008;engine→ADR-004/007;reduce→ADR-004/005/008;backtest→ADR-006;report→ADR-008;preflight→ADR-003;cli→ADR-002/007。反向亦成立(每 ADR Decision 皆引 ≥1 C4 元件名)。

## SF3 — backtest 模組承載 ⑤⑥ 兩站是刻意設計(← D10/F16)
calibrate 與 screen 為「同一掃描機制的兩次應用」,故合為單一 backtest 模組。lift 校準(⑤)與名單產生(⑥)共用母體掃描,一石二鳥,避免兩次全母體 I/O。

## SF4 — 五個子命令的命令集需含 config wizard 作為隱含入口(← D6/D9)
定版:run/screen/preflight/retry-failed/report 五個顯式子命令 + 選單模式 + 首次執行自動觸發 config wizard(非獨立子命令,而是無有效 config 時的自動流,D6)。config 亦可經選單項 6 進入。

## SF5 — schema-deferred 使 pattern card 需雙態欄位(← D11/ADR-005)
calibration 與 grounding/status_note 為雙態:run(未校準)時 calibration=null、status_note 帶「未經母體校準」警示;screen 後回填。pattern card schema 必須容納兩態,否則 run-only 產物無合法表示。

## SF6 — 三段式錯誤五類與 preflight 分層探測對齊(← F15/D6/D7)
網路/token(401/403 分開)/模型(含 vision probe 降級)/資料/伺服器(5xx+circuit breaker)五類,恰好對應 preflight 可達性→token→試推→vision probe 分層,以及 engine 失敗隔離。錯誤目錄與可靠性機制同源。

## SF7 — Tech Radar 需標「本地 radar,非 ThoughtWorks 對照」(← skill Part 3)
本案多數技術(txt 通道、EDR、Nexus toolchain)為公司環境約束,ThoughtWorks Vol.34 無直接對應條目。PyInstaller=Hold / Go 薄殼=Assess 純本地依據。§10 divergence 註記已聲明,不虛構與公開 radar 的一致或衝突。

## SF8 — 升級目標模型 ring = Trial 非 Adopt(← SRC-011 UNVERIFIED)
12B UD-Q4_K_XL + mmproj 的 vision 為社群回報 [UNVERIFIED][SRC-011],且尚未部署 → Layer-B 僅部分 → Trial。升級日 vision probe 實機驗證後方可轉 Adopt。此為 evidence 紀律的直接後果,非保守偏好。
