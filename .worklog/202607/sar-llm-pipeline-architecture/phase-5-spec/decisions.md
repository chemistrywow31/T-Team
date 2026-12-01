# Decisions — Phase 5 Spec Authoring
# Task: sar-llm-pipeline-architecture · Date: 2026-07-25

本階段為既有決策的正式化,不做新的架構決策。以下為 spec 層的**呈現/組織取捨**(presentation decisions),非技術方向決策——技術方向已於 Phase 1 D1–D11 定案。

## SD1 — 八個 ADR 一對一涵蓋最終定案版,不合併不拆分
決策:每個定案主題出一份 ADR(adr-001~008),取修訂鏈的最終版(如 D4-r4 而非 D4)。
理由:decisions.md 的修訂為乾淨 supersession(SF1),最終版無互斥;Nygard「單一決策一份 ADR」原則要求不合併。被取代的早期版(D1 colocate、D2 自製 gateway、two-tier)寫入對應 ADR 的 Alternatives Considered 而非另立 ADR。
影響:ADR 索引與 C4 元件一對一對齊,Phase 6 審查可逐項核對。

## SD2 — spec.md 採「決策正式化」而非「重新設計」結構
決策:spec 章節順序照 task 指定(目的→架構→決策樹→模組→CLI/UX→資料格式→交付→安全→runbook→Tech Radar),每節顯式回指 ADR/D/F/SRC。
理由:context-management 要求以引用取代內聯;boundary 要求不發明 upstream 未定案項。
影響:審查者可從任一 spec 主張追回 decisions.md 原始定案。

## SD3 — backtest 單模組承載 ⑤⑥,不拆兩模組
決策:calibrate 與 screen 合入單一 `backtest` 模組(task 模組清單即如此)。
理由:D10/F16 明示兩者為「同一掃描機制的兩次應用」,共用母體掃描;拆兩模組會重複全母體 I/O(SF3)。
替代:分 calibrate/screen 兩模組——駁回(違背 D10 的一次掃描設計)。

## SD4 — 命令集定版 run/screen/preflight/retry-failed/report + 選單 + config wizard 自動流
決策:五個顯式子命令含 screen;config wizard 為首次無有效 config 的自動觸發流 + 選單項,非第六個子命令。
理由:D11 定 run/screen 兩主命令;D9/F15 定 retry-failed、preflight、報告重渲染;D6 定 wizard 為首次執行流(SF4)。
影響:CLI §5 與 C4 L2 cli 元件一致。

## SD5 — pattern card 採雙態 schema(run-only 未校準 / screen 已校準)
決策:pattern card 的 `grounding`/`calibration`/`status_note` 為雙態欄位;run-only 時 calibration=null 且 status_note 帶「未經母體校準——鑑別力未驗證」。
理由:ADR-005 schema-deferred 契約要求 run 產物合法可表示且帶警示(SF5、evidence 紀律)。
影響:§6.3 pattern card 範例明列兩態;防未校準 pattern 被誤用為成品。

## SD6 — 升級目標模型 Tech Radar = Trial(非 Adopt)
決策:12B UD-Q4_K_XL + mmproj ring = Trial;現用 E4B = Adopt。
理由:vision mmproj 為 [UNVERIFIED community report][SRC-011] 且尚未部署,Layer-B 僅部分(SF8);升級日 vision probe 實機驗證後方轉 Adopt。
替代:直接標 Adopt——駁回(違反 evidence 標準,把未驗證能力當既成)。

## SD7 — Tech Radar 聲明為「團隊本地 radar」,不虛構 ThoughtWorks 對照
決策:§10 divergence 註記明言本表以公司環境約束為依據,不宣稱與 ThoughtWorks Vol.34 一致或衝突。
理由:本案多數技術為環境約束(txt 通道/EDR/Nexus),公開 radar 無直接對應條目(SF7);skill Part 3 要求 divergence 須本地佐證。
影響:PyInstaller=Hold / Go 薄殼=Assess 的判定證據自足,不依賴外部 radar。

## 無新技術方向決策聲明
本階段未產生任何新的技術選型或架構方向決策(rules/worklog.md 例外條款:呈現組織取捨已記錄如上;技術決策全數繼承 Phase 1)。若審查發現 spec 含 upstream 未定案的架構決策,屬 boundary 違規,應回報而非默認採納。
