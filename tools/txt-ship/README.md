# txt-ship — 用 email 把程式碼送進公司

Mac 開發 → 打包成「全部是 .txt」的 zip → Gmail 寄出 → 公司 Windows 還原、部署、執行。
同一套指令,**第一次部署新專案**和**之後每次更新**都適用。

## 這包資料夾有什麼

```
txt-ship/
├── pack.py      ← Mac 用:打包
├── deploy.py    ← 公司 Windows 用:還原 + 部署
└── README.md    ← 本說明
```

整個資料夾可以複製到任何位置使用,不用安裝任何東西(兩邊有 Python 3.8+ 即可,macOS 內建)。

---

## 第一次使用(一次性設定)

**把 deploy.py 帶進公司(只需做一次):**

1. 在 Mac 上把 `deploy.py` 複製一份,改名成 `deploy.py.txt`
2. 夾在信裡寄進公司
3. 公司端下載後,把檔名改回 `deploy.py`,放到好找的位置(例:`D:\tools\deploy.py`)

之後所有專案的還原都用這一支,不用再寄。

---

## 日常流程(每次要送 / 更新程式)

### Step 1|Mac:打包

```bash
python3 pack.py ~/dev/myproj
```

- 產物在 `~/dev/myproj/ship-out/`,檔名像 `myproj-s003-20260724.zip`
- `s003` = 第 3 次寄送,序號自動遞增,不用管它
- 超過 15MB 會自動拆卷:`...-p1of3.zip`、`...-p2of3.zip`…

想先看會打包哪些東西、分幾卷(不真的產出):

```bash
python3 pack.py ~/dev/myproj --dry-run
```

### Step 2|寄信

- **一封信夾一個 zip**(拆了幾卷就寄幾封)
- 主旨建議:`myproj s003 第1/3卷` —— 哪封寄丟了好認、好補

### Step 3|公司 Windows:還原 + 部署

1. 把這批附件**全部下載到同一個資料夾**(例:`D:\Downloads\ship-in`)
2. 執行:

```bat
python D:\tools\deploy.py D:\Downloads\ship-in D:\work\myproj
```

- 目標資料夾是空的 → 自動當**新專案**整包建立
- 目標已部署過 → 自動變成**更新**:只動有變的檔,Mac 刪掉的檔也會同步刪掉
- 你在公司放的 `.env`、`node_modules`、本地資料 → **一律不會被動到**

想先看它打算做什麼(不真的動檔案):

```bat
python D:\tools\deploy.py D:\Downloads\ship-in D:\work\myproj --dry-run
```

### Step 4|公司端:裝依賴、跑起來

deploy 結束會依專案類型提示,照做即可:

- Go:`go build ./...`
- Node:`npm install`(走公司 Nexus)
- Python:`pip install -r requirements.txt`

---

## 它會自動幫你擋的事(看到訊息不用慌)

| 看到什麼 | 意思 | 怎麼做 |
|---|---|---|
| `舊包不往回蓋` | 套到舊的一包(信亂序很常見) | 用最新序號那包 |
| `sNNN 已套用過` | 這包部署過了 | 不用重跑;真要重套加 `--force` |
| `偵測到本地修改` | 公司端改過的檔會被蓋掉 | 確認後加 `--force`(會先自動備份) |
| `缺第 N 卷` | 有一封信沒收到 / 沒下載 | 補下載;寄丟請 Mac 端補寄那一卷 |
| `SHA-256 不符` | 附件在路上被改壞 | 重寄 / 重下載該卷 |
| `非空且沒有部署紀錄` | 目標資料夾不是這套流程建的 | 換空資料夾;確定要疊上去加 `--adopt` |
| `偵測到多個不同 shipment` | 下載資料夾混到別批的 zip | 清掉舊 zip,或用 `"myproj-s005-*.zip"` 指定要套的那一批 |
| `檔案被占用` | 目標程式還在跑 | 關掉程式,重跑同一條指令就會補完 |
| `Windows 保留裝置名` | 檔名叫 con、aux 之類(打包時就擋) | 改檔名再打包 |

被覆蓋 / 刪除的檔案會自動備份在 `目標\.ship\backup\`(保留最近 3 份)。

---

## 常見問題

**Q:附件太大寄不出去?**
預設每卷 15MB(Gmail 單封 25MB,扣掉編碼膨脹再留餘裕;超限 Gmail 會把附件轉成 Drive 連結,公司必擋)。公司信箱限制更小就調小:

```bash
python3 pack.py ~/dev/myproj --split-size 8m
```

**Q:有東西不想寄(測試資料、大檔)?**
專案根目錄放 `.shipignore`,一行一條:

```gitignore
testdata/
*.sqlite
```

`.git`、`node_modules`、`.env`、快取與編譯產物本來就不會被打包。

**Q:公司 Nexus 抓不到某個套件?**
在 Mac 把套件檔放進專案的 `ship-deps/` 資料夾,會自動隨包寄入:

```bash
# Python(抓 Windows 用的 wheel)
pip download <套件>==<版本> -d ship-deps/ --only-binary=:all: --platform win_amd64
# Node
npm pack <套件>@<版本> --pack-destination ship-deps/
# Go(整包 vendor,公司端改用:go build -mod=vendor ./...)
go mod vendor
```

公司端安裝:

```bat
pip install --no-index --find-links ship-deps <套件>
npm install .\ship-deps\<套件>-<版本>.tgz
```

**Q:可以用檔案總管解 zip 嗎?**
不要。中文檔名會亂碼、副檔名不會還原、也沒有任何驗證。一律用 deploy.py。

**Q:`.env` 怎麼過去?**
故意不讓它過去 —— 信會經過公司郵件閘道,金鑰不該進郵件。公司端自己建一次 `.env`,之後更新永遠不會動它(`.env.example` 會照常寄入當範本)。

---

## 進階備忘

- `pack.py` 選項:`-o 輸出資料夾`.`--split-size 8m`.`--name 專案名`.`--dry-run`.`--skip-unsafe`
- `deploy.py` 選項:`--dry-run`.`-y`(不問確認).`--force`.`--adopt`.`--no-backup`.`--run-hook`(部署後執行專案內 `ship-hook.py`)
- 序號記在專案根 `.shipmeta.json`(pack 自動維護);部署紀錄在目標的 `.ship\state.json`
- 同一個專案固定由同一台 Mac 打包(序號計數在那台的 `.shipmeta.json`);換機時把這個檔一起帶走,不然序號會重複
- 每一包都是完整快照,「差異」是部署當下算的 → 可以跳版直接套最新(漏收 s004 不影響套 s005);舊包 + `--force` = 回滾(會刪掉後來新增的檔,動手前有自動備份)
- 每一卷都是獨立合法的 zip、各含完整清單(manifest):亂序、缺卷、壞卷都能精確處理
- 逐檔 SHA-256 驗證防的是傳輸損壞與閘道改寫;符號連結會略過;單檔壓縮後超過卷上限會直接報錯
