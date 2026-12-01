window.ORCA_FEATURES = [
  {
    id: "install", title: "安裝與第一次啟動", category: "開始使用",
    summary: "Orca 提供 macOS、Windows、Linux 桌面版；首次啟動可匯入既有代理與終端設定。",
    steps: ["從官方下載頁選擇作業系統的安裝檔；macOS 也可用 Homebrew。", "開啟 Orca，依提示授予存取主目錄的權限。", "檢查 Claude、Codex 與 Ghostty 設定的匯入選項，再進入新增專案畫面。"],
    tip: "Linux 的命令列工具名稱為 orca-ide，以避開 GNOME Orca 同名衝突。",
    command: "brew install --cask stablyai/orca/orca", source: "https://www.onorca.dev/docs/install"
  },
  {
    id: "accounts", title: "管理代理帳號", category: "開始使用",
    summary: "可在 Orca 管理 Claude 與 Codex 帳號，並從狀態列切換目前使用的身分。",
    steps: ["先在本機安裝並登入要使用的代理 CLI。", "開啟 Settings → Agents，檢查偵測到的代理及其帳號。", "需要另一個帳號時加入帳號，再從狀態列帳號切換器選取。"],
    tip: "遠端伺服器的代理登入需在該伺服器設定；本機登入不會自動帶過去。",
    command: "orca account list", source: "https://www.onorca.dev/docs/remote-servers"
  },
  {
    id: "projects", title: "加入專案與儲存庫", category: "工作區",
    summary: "把現有 Git 儲存庫加入 Orca 後，就能替每項任務建立獨立工作區。",
    steps: ["在起始畫面新增專案，選擇現有資料夾或複製儲存庫。", "確認專案在側邊欄出現，並檢查其主要儲存庫。", "若加入含多個 Git 儲存庫的父資料夾，可選擇分開匯入或組成專案群組。"],
    tip: "Git 工作區使用真正的 git worktree；原有 Git 指令仍可在終端使用。",
    command: "orca repo list", source: "https://www.onorca.dev/docs/model/worktrees"
  },
  {
    id: "create-worktree", title: "建立任務工作區", category: "工作區",
    summary: "每個任務可擁有自己的分支、檔案、代理終端和瀏覽器分頁。",
    steps: ["從專案建立新工作區，輸入清楚的任務名稱。", "在 Branch from 選擇起點，並視需要連結 GitHub、GitLab、Linear 或 Jira 項目。", "選擇代理或 Blank Terminal 後送出；可在側邊欄觀察背景建立進度。"],
    tip: "建立失敗時，工作區分頁會顯示錯誤與 Retry；不必重新輸入整份設定。",
    command: "orca worktree create --name my-task --agent codex", source: "https://www.onorca.dev/docs/model/worktrees"
  },
  {
    id: "base-lineage", title: "設定基準與父子工作區", category: "工作區",
    summary: "基準參照決定新分支的預設起點；父工作區關係只控制側邊欄巢狀顯示。",
    steps: ["檢查儲存庫的 base ref，必要時設為團隊使用的遠端主分支。", "建立工作區時在 Branch from 選分支、提交或遠端分支。", "要整理相關任務，可在 Advanced 指定 Parent workspace，之後在側邊欄檢視父子層級。"],
    tip: "指定 Parent workspace 不會改變 Git 分支歷史；疊加開發仍要選對 Branch from。",
    command: "orca repo set-base-ref --repo name:my-repo --ref origin/main", source: "https://www.onorca.dev/docs/model/worktrees"
  },
  {
    id: "worktree-setup", title: "準備新工作區的依賴與設定", category: "工作區",
    summary: "新 worktree 是乾淨檢出，依賴與本機設定需另外準備。",
    steps: ["辨認需要的 gitignored 目錄與檔案。", "在 Settings → Repository 設 Worktree Shared Paths，或用 orca.yaml 的 sharedDirectories。", "獨立檔案列入 .worktreeinclude；必要時設定建立後 hooks。"],
    tip: "sharedDirectories 共用目錄；.worktreeinclude 複製字面路徑。",
    source: "https://www.onorca.dev/docs/model/worktrees"
  },
  {
    id: "quick-navigation", title: "快速尋找檔案與工作區", category: "工作區",
    summary: "Quick Open 查目前工作區檔案；Jump Palette 可跨工作區、最近終端與分頁跳轉。",
    steps: ["按 Cmd-P 輸入檔名片段，在目前工作區開啟檔案。", "按 Cmd-J 搜尋專案、工作區或已開啟分頁。", "在 Jump Palette 按 Tab 限縮主機與專案，再選取結果。"],
    tip: "這些是文件列出的 macOS 預設按鍵；可在 Settings → Shortcuts 改鍵。",
    source: "https://www.onorca.dev/docs/model/quick-open"
  },
  {
    id: "native-chat", title: "選擇代理與 Chat UI", category: "終端與工作階段",
    summary: "Orca 可啟動多種 CLI 代理；實驗性 Chat UI 為支援的工作階段提供對話檢視與輸入框。",
    steps: ["在 Settings → Agents 檢查已安裝代理及權限模式。", "在 Settings → Experimental → Chat UI 啟用功能，選擇新分頁預設檢視。", "從工作區啟動支援的代理，再由代理窗格切換 Chat UI 與終端。"],
    tip: "更新版結構化聊天限符合條件的本機 Claude/Codex；遠端及 SSH 仍採終端承載的 Chat UI。",
    source: "https://www.onorca.dev/docs/agents/native-chat",
    sources: [{ label: "支援的代理", url: "https://www.onorca.dev/docs/agents/supported" }]
  },
  {
    id: "tabs-layout", title: "安排分頁與分割窗格", category: "終端與工作階段",
    summary: "終端、編輯器、差異檢視與瀏覽器可同時放在同一工作區的不同窗格。",
    steps: ["打開要並排看的終端、檔案或差異分頁。", "將分頁拖到窗格右側或下緣建立分割，並拖曳邊界調整大小。", "切換至其他工作區再返回，確認該工作區的分頁與窗格配置。"],
    tip: "終端分頁內也能用分頁選單的 Split terminal right/down 再切出一個 shell。",
    source: "https://www.onorca.dev/docs/model/tabs-panes-splits"
  },
  {
    id: "session-restore", title: "接續上次工作階段", category: "終端與工作階段",
    summary: "重開 Orca 會還原工作區、分頁、分割配置、捲動紀錄與焦點。",
    steps: ["工作中照常關閉桌面應用程式。", "重新啟動 Orca，回到先前聚焦的工作區與分頁。", "查看終端捲動紀錄，再確認代理程序是否仍在執行。"],
    tip: "電腦重啟會結束代理程序；版面與最後保存的捲動紀錄仍可還原。",
    source: "https://www.onorca.dev/docs/model/session-restore"
  },
  {
    id: "sleep", title: "讓閒置工作區休眠", category: "終端與工作階段",
    summary: "實驗性的 Agent hibernation 可暫停符合條件的背景代理，返回工作區時嘗試續接。",
    steps: ["在 Settings → Experimental 開啟 Agent hibernation。", "設定 Hibernate after 的閒置時間，等待已完成且未被操作的背景代理休眠。", "再開啟該工作區，檢查代理是否以原工作階段續接。"],
    tip: "功能預設關閉；等待輸入、仍有子代理或不可續接的終端不會自動休眠。",
    source: "https://www.onorca.dev/docs/agents/hibernation"
  },
  {
    id: "history", title: "搜尋並續接代理紀錄", category: "終端與工作階段",
    summary: "Agent Session History 讀取代理留下的本機紀錄，可依範圍查找並從原工作目錄續接。",
    steps: ["開啟右側欄的 Agents 分頁，查看 Agent Session History。", "選 Workspace、Project 或 All 範圍，搜尋標題、分支或對話內容。", "打開紀錄詳情確認工作目錄與內容，再選 Resume 於新終端續接。"],
    tip: "各主機須分別啟用索引；CLI 搜尋一次選定一台主機。",
    command: "orca search --index-status --json", source: "https://www.onorca.dev/docs/agents/session-history"
  },
  {
    id: "usage", title: "追蹤代理用量", category: "終端與工作階段",
    summary: "狀態列顯示代理本機記錄的用量與額度重設時間。",
    steps: ["點擊狀態列的用量區，查看各供應商的額度與重設時間。", "切換 Detailed 或 Compact，找出最接近限制的項目。", "需要重讀數值時，用 Usage 視窗的重新整理控制更新本機狀態。"],
    tip: "用量讀值跟隨代理寫入本機資料的時間，並非供應商即時帳單。",
    source: "https://www.onorca.dev/docs/agents/usage-tracking"
  },
  {
    id: "hooks-memory", title: "設定代理 hooks 與記憶檔", category: "終端與工作階段",
    summary: "Orca 讀取 Claude/Codex 設定，也能執行工作區設定 hooks。",
    steps: ["保留既有 .claude/、.codex/ 與 CLAUDE.md、AGENTS.md。", "在 Settings → Repository → Hooks 設定建立後命令。", "在 Settings → Agents → Agent status hooks 檢查狀態回報。"],
    tip: "Orca 不會改寫記憶檔；狀態 hooks 用於顯示工作中、等待與完成。",
    source: "https://www.onorca.dev/docs/agents/hooks-memory"
  },
  {
    id: "terminal", title: "使用終端與搜尋輸出", category: "終端與工作階段",
    summary: "終端可分割、多分頁並搜尋捲動紀錄；代理分頁同時標示目前工作狀態。",
    steps: ["在工作區新增終端分頁，執行測試或代理 CLI。", "需要並行監看時，從終端分頁選單切分右側或下方窗格。", "按 Cmd-F 搜尋終端紀錄，或右鍵使用 Copy Context 複製近期內容。"],
    tip: "Settings → Terminal 可調整預設 shell、主題與 OSC 52 剪貼簿行為。",
    command: "orca terminal list --json", source: "https://www.onorca.dev/docs/terminal"
  },
  {
    id: "diff", title: "逐檔檢查與暫存差異", category: "審查與交付",
    summary: "差異檢視整合已暫存、未暫存及未追蹤檔案，並支援逐區塊或逐行暫存。",
    steps: ["打開工作區的差異檢視，先確認比較起點。", "依檔案與變更區塊檢查內容；必要時切換比較提交或分支。", "將確認過的行或區塊暫存，衝突時使用三方檢視處理。"],
    tip: "差異預設與工作區的 start-from ref 比較；圖像檔另有並排、滑動與疊合模式。",
    command: "orca file open-changed --mode diff", source: "https://www.onorca.dev/docs/review/diff-viewer"
  },
  {
    id: "annotate", title: "把逐行審查意見送回代理", category: "審查與交付",
    summary: "Annotate AI Diff 可將意見固定在差異行上，再一次送給代理修訂。",
    steps: ["在差異行邊緣按 +，或選取相鄰多行後新增註解。", "寫下具體修改要求並儲存，繼續標記其他問題。", "完成審查後按 Send to agent，選擇要接收整批意見的代理。"],
    tip: "代理修改後，未解決的註解仍可用來複查；確認完成再 Resolve。",
    source: "https://www.onorca.dev/docs/review/annotate-ai-diff"
  },
  {
    id: "attribution", title: "辨識 AI 修改來源", category: "審查與交付",
    summary: "Attribution 會在差異行邊標記 Orca 觀察到的代理修改範圍。",
    steps: ["讓代理在 Orca 工作區修改檔案。", "開啟差異檢視，查看行邊的來源標記並優先核對高風險改動。", "若要保留審查紀錄，從差異工具列匯出來源中繼資料。"],
    tip: "來源標記是 Orca 的本機資料，不會自動寫進 Git 提交。",
    source: "https://www.onorca.dev/docs/review/attribution"
  },
  {
    id: "commit-push", title: "提交、推送與建立審查", category: "審查與交付",
    summary: "Source Control 串起暫存、提交、推送及建立 PR/MR 的流程。",
    steps: ["先在差異檢視中暫存要交付的變更。", "於 Source Control 填寫提交訊息並 Commit；若 hook 失敗，先讀取輸出修復。", "Push 分支後開啟建立審查畫面，確認目標分支、標題、內文與草稿狀態。"],
    tip: "普通 Push 不會在分支落後時暗中強制推送；改寫歷史需明確選 Force push with lease。",
    source: "https://www.onorca.dev/docs/review/commit-push"
  },
  {
    id: "hosted-reviews", title: "連結託管審查與檢查", category: "審查與交付",
    summary: "可在工作區追蹤 GitHub PR、GitLab MR 及其他託管審查的狀態。",
    steps: ["在 Settings → Integrations 連接儲存庫使用的服務。", "將工作區連結審查，從側邊欄或 PR 分頁查看評論、檢查與狀態。", "檢查失敗時展開記錄，修正後再回來確認審查條件。"],
    tip: "GitHub 的 Actions 與議題支援較深；GitLab 可在同一審查流程查看 MR 與 pipeline 工作。",
    source: "https://www.onorca.dev/docs/review/github"
  },
  {
    id: "task-trackers", title: "從 Linear 或 Jira 任務開工", category: "審查與交付",
    summary: "Tasks 抽屜可瀏覽並連結 Linear 與 Jira 議題，再由議題建立工作區。",
    steps: ["Linear 在 Settings → Integrations 設定 token 與團隊；Jira 從 Tasks 的來源選單連接站台。", "搜尋議題並閱讀描述、狀態及附件。", "從議題建立工作區，確認任務名稱和連結已帶入建立畫面。"],
    tip: "Linear 可使用議題建議的分支名稱；Jira 支援 Cloud 與自架 Server/Data Center。",
    source: "https://www.onorca.dev/docs/review/linear",
    sources: [{ label: "Jira 任務", url: "https://www.onorca.dev/docs/review/jira" }]
  },
  {
    id: "editor", title: "編輯程式與 Markdown", category: "編輯與預覽",
    summary: "程式檔使用 Monaco 並自動儲存；Markdown 預設以富文字編輯器開啟。",
    steps: ["從檔案樹打開程式檔，直接編輯並等待失焦或短暫閒置後自動儲存。", "用編輯器的 Changes view 檢查同一檔案的工作樹差異。", "開啟 Markdown 檔，用斜線選單插入內容；需要原始語法時切換回 Monaco。"],
    tip: "過大的 Markdown 檔會先開原始編輯器，避免富文字模式拖慢輸入。",
    command: "orca file open src/App.tsx", source: "https://www.onorca.dev/docs/editing/monaco",
    sources: [{ label: "Markdown 編輯器", url: "https://www.onorca.dev/docs/editing/markdown" }]
  },
  {
    id: "viewers", title: "預覽檔案與處理拖放", category: "編輯與預覽",
    summary: "內建 HTML、Mermaid、PDF、圖片、CSV/TSV 與 Notebook 檢視，檔案樹同步磁碟變動。",
    steps: ["在檔案樹選擇檔案，依格式開啟預覽或表格檢視。", "查看 HTML 時可選 Open in Orca Browser 或 Open Preview to the Side。", "從系統檔案管理器拖檔到檔案樹，或把圖片拖進 Markdown 編輯器。"],
    tip: "HTML 預覽對額外資料夾讀取會先詢問；Notebook 編輯功能仍標為 beta。",
    source: "https://www.onorca.dev/docs/editing/viewers",
    sources: [{ label: "檔案總管與拖放", url: "https://www.onorca.dev/docs/editing/file-explorer" }]
  },
  {
    id: "browser", title: "使用工作區專屬瀏覽器", category: "瀏覽器與設計",
    summary: "每個工作區有自己的 Chromium 瀏覽器分頁，可與終端和差異檢視並排。",
    steps: ["在目前工作區開啟瀏覽器分頁並輸入本機開發網址。", "使用返回、重新整理與頁內搜尋檢查頁面。", "切到另一工作區再返回，確認原分頁和捲動位置仍屬於原工作區。"],
    tip: "可在 Settings → Browser → Link Routing 設定終端與編輯器連結的開啟位置。",
    command: "orca tab list --json", source: "https://www.onorca.dev/docs/browser/overview"
  },
  {
    id: "design-mode", title: "用 Design Mode 指出畫面問題", category: "瀏覽器與設計",
    summary: "點選頁面元素可將 DOM、樣式與截圖帶入代理對話，縮短視覺修改回合。",
    steps: ["在工作區瀏覽器開啟正在開發的頁面。", "按瀏覽器工具列的 Design Mode 切換鈕，指向並點擊有問題的元素。", "在代理終端補上想要的變更，待程式更新後重新檢查頁面。"],
    tip: "有開發模式來源對映時，附件還可能包含來源檔案與行號。",
    source: "https://www.onorca.dev/docs/browser/design-mode"
  },
  {
    id: "browser-profiles", title: "隔離瀏覽器登入身分", category: "瀏覽器與設計",
    summary: "Profile 分開保存 cookies、local storage 與快取，便於測試不同使用者。",
    steps: ["在 Settings → Browser → Profiles 新增並命名 profile。", "視需求匯入 Chrome/Edge cookies，或設定 user agent 與視窗大小。", "從瀏覽器工具列選取 profile，再用該身分重現頁面問題。"],
    tip: "Google cookies 不會從匯入流程帶入；需直接在 Orca 瀏覽器登入 Google。",
    command: "orca tab profile list --json", source: "https://www.onorca.dev/docs/browser/profiles"
  },
  {
    id: "cli-skills", title: "啟用 CLI、技能與 MCP", category: "CLI 與自動化",
    summary: "Orca CLI 可控制工作區、終端與瀏覽器；對應技能提供與目前版本相符的操作指南。",
    steps: ["在 Settings → General → Orca CLI 註冊隨桌面版附帶的指令。", "在終端檢查 Orca 是否可用，並列出隨 CLI 提供的技能指南。", "依工作需求安裝技能；使用 MCP 時先閱讀官方技能頁的設定方式。"],
    tip: "技能的命令細節以目前安裝的 orca binary 與 orca skills get 指南為準。",
    command: "orca skills list", source: "https://www.onorca.dev/docs/cli/skills"
  },
  {
    id: "computer-use", title: "用 CLI 操作桌面應用程式", category: "CLI 與自動化",
    summary: "Computer Use 透過輔助使用樹與畫面擷取，讓代理檢查及操作本機桌面應用程式。",
    steps: ["先確認 Orca Computer Use 所需的輔助使用權限；macOS 另需畫面錄製權限。", "列出可用應用程式，擷取目標視窗的目前狀態。", "依狀態中的元素執行動作，再重新擷取狀態確認結果。"],
    tip: "元素索引只對當次狀態有效；畫面變動後應重新讀取。此功能仍標為 beta。",
    command: "orca computer capabilities --json", source: "https://www.onorca.dev/docs/cli/computer-use"
  },
  {
    id: "ios-emulator", title: "從工作區控制 iOS Simulator", category: "CLI 與自動化",
    summary: "Orca 的 emulator 指令將 iOS Simulator 裝置與目前工作區關聯。",
    steps: ["先列出可用或執行中的模擬器。", "選定裝置並 attach 到目前工作區。", "操作時以 0 到 1 的座標 tap；拖動或多步觸控則使用 gesture。"],
    tip: "單次點按優先用 tap；指定裝置名稱或 UDID 可避免操作錯誤的模擬器。",
    command: "orca emulator list --worktree active --json", source: "https://www.onorca.dev/docs/cli/reference",
    sources: [{ label: "iOS 模擬器技能", url: "https://www.onorca.dev/docs/cli/skills" }]
  },
  {
    id: "artifacts", title: "分享 HTML 與 Markdown 成品", category: "CLI 與自動化",
    summary: "Artifacts 可把本機 HTML 或 Markdown 發布成公開檢視連結並管理既有連結。",
    steps: ["先在 Settings → Artifacts 了解並啟用公開成品連結的發佈權限。", "開啟本機 HTML 或 Markdown，從編輯器或瀏覽器選 Share as artifact。", "到側邊欄 Artifacts 頁檢查、更新或刪除連結。"],
    tip: "單檔上限 10 MiB；相對路徑 HTML 資源不會隨檔上傳。",
    command: "orca artifacts list --json", source: "https://www.onorca.dev/docs/cli/reference",
    sources: [{ label: "Markdown 分享入口", url: "https://www.onorca.dev/docs/editing/markdown" }]
  },
  {
    id: "skill-sharing", title: "分享已安裝的技能", category: "CLI 與自動化",
    summary: "Skills → Share skills 可將選定技能或技能組合建立為可撤銷的未列出連結。",
    steps: ["在 Skills 頁選 Share skills，檢查要包含的檔案、腳本與版本摘要。", "發佈後把連結交給需要安裝的人，讓對方先檢查版本與安裝範圍。", "從 Settings → Share Skills 複製或撤銷連結；已安裝的副本需另外管理。"],
    tip: "CLI 發佈另需啟用預設關閉的代理與 CLI 發佈權限；撤銷連結不會移除既有副本。",
    command: "orca skills installed --json", source: "https://www.onorca.dev/docs/cli/skills"
  },
  {
    id: "automations", title: "安排定期代理任務", category: "CLI 與自動化",
    summary: "Scheduled automations 可按排程對儲存庫或既有工作區送出代理提示。",
    steps: ["先定義清楚的提示、代理、執行主機與目標工作區。", "建立排程時先停用它，檢查設定與觸發時間。", "手動執行一次並看執行紀錄；確認結果後再啟用排程。"],
    tip: "可用時區、precheck 及錯過排程的寬限時間控制執行條件。",
    command: "orca automations list", source: "https://www.onorca.dev/docs/cli/automations"
  },
  {
    id: "checkpoints", title: "留下工作區進度註記", category: "CLI 與自動化",
    summary: "工作區 comment 會顯示在 UI；代理與腳本可用 CLI 更新目前進度。",
    steps: ["先讀取目前工作區資訊，保留既有目標與限制。", "完成一段實作或遇到阻礙時，寫一則簡短的狀態註記。", "階段轉換時同步更新卡片狀態，讓其他人從側邊欄理解進度。"],
    tip: "註記第一行宜寫已發生的動作與下一步；可用 todo、in-progress、in-review、completed 狀態。",
    command: "orca worktree set --worktree active --comment \"已完成修正；正在驗證\" --json", source: "https://www.onorca.dev/docs/cli/worktree-checkpoints"
  },
  {
    id: "ssh", title: "在 SSH 主機執行工作區", category: "遠端與行動",
    summary: "代理與 Git worktree 可放在 SSH 主機，編輯、差異與主要 UI 仍由本機 Orca 操作。",
    steps: ["在 Settings → SSH 新增目標，填寫連線資訊或選取 OpenSSH config 主機。", "按 Test 確認連線後儲存，建立工作區時在 Run on 選該主機。", "若連線中斷，查看工作區卡片的連線狀態並重新連接。"],
    tip: "第一次連線會安裝遠端 relay；遠端終端可能需要主機上的編譯工具。",
    source: "https://www.onorca.dev/docs/ssh"
  },
  {
    id: "server-vm", title: "選擇遠端伺服器或獨立 VM", category: "遠端與行動",
    summary: "Remote Orca Server 保存階段；Cloud VM 為各工作區建立環境。",
    steps: ["在自有主機設定 Remote Orca Server 並配對其他裝置。", "若需獨立運算，在 Settings → Experimental 啟用 Cloud VM 並準備 orca.yaml recipe。", "建立工作區時於 Run on 選已就緒的主機或 recipe。"],
    tip: "Cloud VM 用自己的雲端帳號；Remote Orca Server 仍是 beta。",
    command: "orca environment list --json", source: "https://www.onorca.dev/docs/ways-to-run",
    sources: [{ label: "遠端 Orca Server", url: "https://www.onorca.dev/docs/remote-servers" }]
  },
  {
    id: "mobile", title: "從手機查看與回覆代理", category: "遠端與行動",
    summary: "iOS/Android companion 可查看工作區、代理狀態與終端輸出，也能回覆等待中的代理。",
    steps: ["在桌面版的帳號或狀態選單開啟手機配對流程，取得一次性代碼。", "在手機 Orca 選 Pair 並輸入代碼。", "從手機查看代理工作階段，必要時閱讀輸出並送出簡短回覆。"],
    tip: "手機版屬 beta；桌面主機仍是工作階段的資料來源，需維持可連線。",
    source: "https://www.onorca.dev/docs/mobile"
  },
  {
    id: "notifications-privacy", title: "調整通知、設定與隱私", category: "個人化",
    summary: "完成通知集中在 Inbox；設定可搜尋，匿名使用資料可在 Privacy 關閉。",
    steps: ["點擊標題列通知鈴鐺，從未讀項目跳到對應工作區與窗格。", "在 Settings → Notifications 調整系統通知、聲音與工作區提示。", "使用 Settings 搜尋需要的選項，並到 Settings → Privacy 檢查 Share anonymous usage data。"],
    tip: "官方隱私文件指出遙測不含檔案、提示或終端內容；關閉選項會立即生效。",
    source: "https://www.onorca.dev/docs/telemetry",
    sources: [
      { label: "通知與 Inbox", url: "https://www.onorca.dev/docs/notifications" },
      { label: "設定參考", url: "https://www.onorca.dev/docs/settings" }
    ]
  }
];
