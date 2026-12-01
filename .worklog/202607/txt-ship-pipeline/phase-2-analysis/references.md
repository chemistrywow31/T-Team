# References — Phase 2 Analysis

對應條目詳見同目錄 `source-registry.yaml`(Level 1–2 輕量格式)。

- R-101 = SRC-001 Gmail 官方說明(support.google.com/mail/answer/6584):個人帳戶單封 25MB;超限自動改為 Google Drive 連結;因編碼緣故實際可夾附件小於 25MB。2026-07-24 經 WebSearch 佐證。用途:分卷預設值推導。
- R-102 = SRC-002 Google Workspace Updates(2026-02):僅 Enterprise Plus 提升至 50MB,一般帳戶維持 25MB。用途:確認 25MB 基準未過時。
- R-103 = SRC-003 Go Modules 官方文件(go.dev/ref/mod#vendoring):`go mod vendor` 為全量 vendor;`go build -mod=vendor` 使用之。用途:Nexus 缺 Go module 的逃生艙。
- R-104 = SRC-004 pip 官方文件:`pip download -d DIR` 與 `pip install --no-index --find-links DIR`。用途:Python 逃生艙。
- R-105 = SRC-005 npm 官方文件:`npm pack` 產生 tarball;`npm install ./x.tgz`。用途:Node 逃生艙。
- R-106 = SRC-006 Microsoft「Naming Files, Paths, and Namespaces」:保留裝置名(CON/PRN/AUX/NUL/COM1-9/LPT1-9)、非法字元、結尾點/空白、MAX_PATH 260 與 `\\?\` 長路徑前綴。用途:pack 端檔名預檢、deploy 端長路徑寫入。
- R-107 = SRC-007 Python `zipfile` 文件:ZIP_DEFLATED + compresslevel、非 ASCII 檔名以 UTF-8 flag 寫入。用途:中文檔名跨平台正確性;分卷以實測壓縮大小裝箱。
- R-108 = SRC-008(internal)使用者 Phase 1 陳述與回覆,見 `../phase-1-discovery/references.md` R-001/R-002。
- R-109 = SRC-009 RFC 2045:base64 編碼 3 bytes → 4 chars(≈ 4/3 膨脹)+ 76 字元折行。用途:附件實際可用大小推導、二進位檔運送格式。
