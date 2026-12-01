# ADR-001: Manifest 驅動的 txt-ship 雙腳本交付通道

## Status

Accepted(2026-07-24)

## Context

公司環境禁用主流 coding harness,程式碼以「全檔改 `.txt` → zip → email → Windows 端還原」的人工流程進入公司(SRC-008)。人工流程無法安全支援:同專案反覆疊代(刪除不同步、殘檔汙染)、公司端本地檔保護、傳輸損壞偵測、郵件亂序。通道硬限制:Gmail 單封 25MB 且超限自動轉 Drive 連結(SRC-001/002);公司收件端上限未知;附加式雙副檔名 `main.go.txt` 已通過閘道實證(SRC-008)。

## Decision

以兩支純標準庫 Python 腳本構成通道:

1. **pack.py(macOS)**:排除規則(內建 + `.shipignore`)→ 內容嗅探分流(文字附加 `.txt` / 二進位 base64 為 `.b64.txt`,SRC-009)→ Windows 檔名預檢(SRC-006)→ manifest(路徑對照 + 逐檔 SHA-256 + 遞增 serial)→ 兩趟實測裝箱分卷(預設 15MB,SRC-001 推導),每卷獨立合法 zip 且各含完整 manifest。
2. **deploy.py(Windows)**:收齊同 shipment 各卷 → 逐檔 SHA-256 驗證 → 三模式(init / update / adopt);update 以 state 差異同步(新增/覆蓋/刪除/修復),只動 manifest 追蹤檔案;本地修改偵測、序號防回蓋、備份保留 3 份、`\\?\` 長路徑。

zip 內每個成員都是真文字 `.txt`,與既有已驗證的閘道通過形態同構。

## Consequences

- (+) 疊代與初始化同一條指令;刪除同步、冪等重跑、損壞可偵測、機密預設不出境(.env 排除)。
- (+) 公司端零第三方依賴(Python 3.8+ 即可)。
- (−) 自製 manifest/state 格式需隨 README 維護(Tech Radar: Trial)。
- (−) 單檔壓後超過卷上限不支援(明確報錯);symlink 略過。
- (−) SHA-256 防意外損壞/閘道改寫,不防惡意中間人(威脅模型明文於 README)。

## Alternatives

- **裸改名 + 覆蓋解壓(現狀自動化)**:無刪除同步、無完整性驗證、會誤觸公司端本地檔。拒絕。
- **git bundle(+base64)過信**:增量小、含歷史,但 zip 內成員為高熵內容,未經該閘道驗證,且要求公司端 git 工作流。對本通道 Hold;若日後閘道實測放行且需要歷史同步,可作為升級路徑。
- **雲端網盤 / Drive 連結**:公司閘道對外部雲端連結封鎖(F-102 推論 + 使用者現狀選擇 email 即為旁證)。拒絕。

## Layer-A/B/C Existence Proof

- 構件層 Layer-A:zip + per-file hash + manifest 是安裝包/封存工具的業界標準組合;base64 過文字通道為 MIME 既定機制(SRC-009)。
- 組合層 Layer-C:此特定「email .txt 通道 + 差異同步」組合無公開生產案例可引 —— [Layer-C: Analyst inference + 本地端到端測試示證](測試紀錄見 findings)。
