# Findings — Phase 2 Analysis

- F-101 (R-101, R-109):Gmail 25MB 是「整封信編碼後」上限;附件經 MIME base64 膨脹 ≈ ×1.37(4/3 + 折行)→ 實際附件安全值 ≈ 18MB。公司收件端上限未知(R-108)→ 分卷預設取 **15MB**(留收件端緩衝),`--split-size` 可調。
- F-102 (R-101):附件超限時 Gmail「自動改為 Drive 連結」——公司閘道對外部雲端連結幾乎必擋,等於整封信失效。結論:寧可多分一卷,不可壓線。
- F-103 (R-103~R-105):三語言逃生艙均有官方離線安裝路徑:Go = `go mod vendor` 全量(純 .go 文字,txt 化天然相容);Python = `pip download` + `--no-index --find-links`(wheel 為二進位 → base64 通道);Node = `npm pack` + 安裝本地 tgz。不需自建任何自動化即可覆蓋「Nexus 缺極少數套件」情境。
- F-104 (R-106):Windows 檔名約束(保留名、非法字元、結尾點/空白)在 macOS 全部合法 → 必須在 pack 端預檢,否則到 deploy 端才爆。長路徑以 `\\?\` 前綴解。
- F-105 (R-107):Python zipfile 對非 ASCII 檔名寫 UTF-8 flag,雙端都用本工具則中文檔名無損;用 Windows 檔案總管解壓則亂碼且不會還原副檔名 → SOP 明令只用 deploy.py。
- F-106 (R-107):分卷若用估算值會不準(原始碼 DEFLATE 壓縮率 3–5×,base64 後的隨機二進位幾乎不可壓)→ 採「兩趟法」:第一趟壓量測 zip 取每檔實測 compress_size,第二趟依實測值裝箱寫最終卷。每卷為獨立合法 zip、各含完整 manifest(任一卷可知全貌、缺卷可精確報號),不用 zip spanning(z01 斷卷任一封被擋即全毀)。
- F-107 (R-108):serial 遞增 + state 比對可同時解:郵件亂序到達(舊包不回蓋)、重複套用(冪等)、刪除同步(state 有而 manifest 無 → 刪)、本地修改保護(現況 hash ≠ 上次部署 hash → 警告)。
