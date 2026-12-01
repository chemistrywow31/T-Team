# Decisions — Phase 2/3 (壓縮)

- D-101 分卷預設 **15MB**(F-101/F-102),`--split-size` 可調;裝箱採兩趟實測法(F-106);每卷獨立合法 zip + 完整 manifest。
- D-102 依賴策略:預設不打包依賴(公司 Nexus 還原);Nexus 缺件走 `ship-deps/` 目錄慣例 + README SOP(F-103),**不做自動化**——極少數情境不值得自動化維護成本(pragmatism)。
- D-103 Go 缺件採 `go mod vendor` 全量方案(F-103);體積由分卷吸收。
- D-104 交付位置:`tools/txt-ship/{pack.py, deploy.py, README.md}`;兩腳本純標準庫、單檔、Python 3.8+(公司端最低摩擦)。
- D-105 明確不做(過度工程防線):(a) 自動寄信/Gmail API——外發動作留給人工,亦避免 OAuth 依賴 (b) 單一大檔跨卷切割——源碼壓後 >15MB 的單檔幾乎不存在,遇到即報錯建議 (c) gitignore 完整語法相容——自定簡化語法並文件化 (d) C4 圖——兩支 CLI 腳本無系統邊界可畫,屬儀式性產出 (e) GUI/安裝器。
- D-106 Tech Radar ring:Python stdlib(zipfile/base64/hashlib)= **Adopt**;自製 manifest/state 格式 = **Trial**(本地慣例,構件皆業界標準但組合無公開規範,由 ADR-001 承載);git bundle 方案 = **Hold**(對本通道:高熵內容未經閘道驗證,見 ADR-001 Alternatives)。
- D-107 Phase 2.5 觸發複評:條件仍全數不成立 → 不觸發(與 phase-1 D-001 一致)。
- D-108 安全底線:`.env` / `.env.*` 預設排除(re-include 白名單 .env.example/.env.sample/.env.template)——email 通道經公司閘道,機密不進通道;README 明文警示。
