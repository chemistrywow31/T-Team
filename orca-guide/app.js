'use strict';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const snippets = {
  bootstrap: `# 先確認版本與 runtime；未啟動時使用 orca open --json\norca --version\norca status --json\norca skills get orca-cli\norca skills get orchestration`,
  parallel: `# 兩個獨立任務；由你分別閱讀結果、審查及整合\norca worktree create --name ui-task --no-parent --agent claude --prompt "實作指定 UI；回報檔案與測試結果" --json\norca worktree create --name docs-task --no-parent --agent codex --prompt "撰寫指定文件；回報修改範圍" --json`,
  handoff: `orca worktree create --name fix-login --no-parent --agent codex --prompt "接手登入錯誤修復。先重現；只改登入模組；執行相關測試並回報。" --json`,
  supervised: `# 在 Orca 管理的協調者終端執行\norca orchestration run-create --objective "完成訂閱表單與測試" --json\norca orchestration worker-start --spec "<完整 task spec>" --worktree current --agent claude --json\norca orchestration check --wait --types "worker_done,escalation,question" --timeout-ms 60000 --json`
};
function codeBlock(text, title = 'TERMINAL · ZSH / BASH') {
  return `<div class="code-block"><div class="code-top"><span>${escapeHTML(title)}</span><button class="copy-button" data-copy>複製</button></div><pre><code>${escapeHTML(text)}</code></pre></div>`;
}
$$('[data-snippet]').forEach(el => el.innerHTML = codeBlock(snippets[el.dataset.snippet]));
const modes = {
  parallel: {kicker:'YOU ARE THE INTEGRATOR',title:'各自開工，由你收斂成果。',body:'適合互不依賴的小任務，或讓兩個 agent 分別提出方案。每個工作樹有獨立檔案；兩個終端不會因為並排就自動同步上下文。',note:'完成條件：你讀過各自結果並完成整合。沒有建立 Task / Dispatch，也沒有自動的協調者收件流程。'},
  handoff: {kicker:'TRANSFER THE OWNERSHIP',title:'把工作交出去，原代理停止接手。',body:'適合換 agent 或換工作空間繼續。交接說明應交代目標、已做的事、檔案路徑、限制及驗收；原代理確認交接收據後結束，不持續監督。',note:'交接完成：回報新 worktree ID、agent handle，且 prompt 收據 accepted: true。這只證明接收輸入，不代表修復成功。完整交接不建立 Run / Task / Dispatch。'},
  supervised: {kicker:'ONE COORDINATOR, EXPLICIT OUTCOMES',title:'協調者持續追蹤，直到每項任務有結果。',body:'適合 Claude 與 Codex 分工、相互審查或有先後依賴的任務。協調者建立 Run，以 worker-start 派工，處理問題與完成回報，驗收後重用或釋放 worker。',note:'完成條件：每個預期 Dispatch 都已結算、每批訊息處理後才 ack，且 worker 的後續歸屬已處理。下方實戰示範完整流程。'}
};
function selectMode(mode) {
  $$('.mode-tabs button').forEach(button => { const selected = button.dataset.mode === mode; button.setAttribute('aria-selected',selected); button.tabIndex = selected ? 0 : -1; });
  const value = modes[mode];
  $('#mode-panel').setAttribute('aria-labelledby',`tab-${mode}`);
  $('#mode-panel').innerHTML = `<div class="mode-kicker">${value.kicker}</div><h3>${value.title}</h3><p>${value.body}</p>${codeBlock(snippets[mode])}<p class="lesson-note">${value.note}</p>`;
}
$$('[data-mode]').forEach(button => {button.addEventListener('click',()=>selectMode(button.dataset.mode));button.addEventListener('keydown',event=>{const tabs=$$('[data-mode]');let index=tabs.indexOf(button);if(event.key==='ArrowRight') index=(index+1)%tabs.length;else if(event.key==='ArrowLeft') index=(index+tabs.length-1)%tabs.length;else if(event.key==='Home') index=0;else if(event.key==='End') index=tabs.length-1;else return;event.preventDefault();tabs[index].focus();selectMode(tabs[index].dataset.mode);});});
selectMode('parallel');

const lessons = [
  {short:'定義契約',title:'01 / 先把共同規格說清楚',body:`<p>先由協調者把以下規格交給兩位 worker。示例假設 repo 已有 React 與測試環境；請替換成你的實際框架與既有測試指令。</p><ol><li><strong>介面：</strong><code>Newsletter</code> 為預設匯出的元件；email 欄位有可存取的標籤；送出按鈕名稱為「Subscribe」。</li><li><strong>行為：</strong>空白與無效 email 顯示提示；有效 email 送出後顯示「Subscribed」。本次先使用本機狀態，不新增後端 API。</li><li><strong>所有權：</strong>Claude 只改 <code>src/components/Newsletter.tsx</code>；Codex 只改 <code>tests/newsletter.test.tsx</code>。共用設定與 lockfile 由協調者處理。</li><li><strong>驗收：</strong>依現有測試工具完成三種行為測試，提供實際執行指令、exit code、修改檔案與仍未解決的問題。</li></ol>`,note:'同一工作空間適合檔案責任清楚互斥的任務。若兩者都要改共用設定或大幅重構，採用獨立 worktree，並安排整合步驟。'},
  {short:'建立與派工',title:'02 / 一個 Run，兩個供應商',body:'<p>從 Orca 管理的協調者終端執行。<code>worker-start --spec</code> 會建立 Task 與該次 Dispatch。先派出整個獨立工作批次，再開始等待；記下每次回傳的 Task / Dispatch ID。</p>',code:`orca orchestration run-create --objective "依共同契約完成 Newsletter 元件與測試" --json\n\norca orchestration worker-start --spec "目標：實作預設匯出的 Newsletter 元件。只可改 src/components/Newsletter.tsx。React 與測試設定已存在，不修改設定或 lockfile。email 需有標籤，Subscribe 按鈕送出；空白與無效 email 顯示提示，有效 email 顯示 Subscribed；只用本機狀態。Codex 同時編寫測試，不覆寫其檔案。按既有指令驗證並回報修改、指令、exit code 及風險。遵循注入的協作 preamble。" --worktree current --agent claude --json\n\norca orchestration worker-start --spec "目標：撰寫 Newsletter 驗收測試。只可改 tests/newsletter.test.tsx。元件預設匯出位於 src/components/Newsletter.tsx，由 Claude 實作；不修改元件、設定或 lockfile。email 有標籤，Subscribe 按鈕送出；驗證空白與無效 email 提示，以及有效 email 顯示 Subscribed。依既有測試工具編寫；元件未就緒時明確回報暫未驗證，請協調者整合後重跑。回報檔案、指令、exit code 與風險。遵循注入的協作 preamble。" --worktree current --agent codex --json`,note:'代理使用各自已設定的預設模型。只有指定且支援時才加 --model / --effort；--effort 必須搭配 --model。實際模型需核對 launch.effective，不能從請求參數推定。'},
  {short:'傳遞與提問',title:'03 / 用訊息補充上下文',body:'<p>發給某次執行的後續指示，使用 <code>dispatch:&lt;dispatch_id&gt;</code>。worker 遇到阻礙時，使用注入 preamble 提供的 <code>ask</code>；協調者回覆原問題 ID。</p>',code:`# 協調者補充該次任務的規格\norca orchestration send --to dispatch:<dispatch_id> --subject "驗收補充" --body "錯誤訊息必須可被輔助技術讀取；請把測試結果與未解問題寫入回報。" --json\n\n# 收到 question 後，回覆同一個 message ID\norca orchestration reply --id <message_id> --body "沿用專案現有驗證方式，不新增套件。" --json`,note:'send 成功只證明訊息已入列，不證明對方已讀。worker 應在自然工作節點與送出 worker_done 前讀取 follow-up。ask 逾時沿用同一問題 ID，不重複開問題。'},
  {short:'等待與驗收',title:'04 / 收到回報後，驗證結果再 ack',body:'<p><code>check</code> 取得 Run 信箱最早的一批 Delivery，未 ack 前會重送同一批。逐則處理問題、核對 Task / active Dispatch ID、閱讀成果與測試證據，再決定每個 worker 的後續歸屬。</p>',code:`orca orchestration check --wait --types "worker_done,escalation,question" --timeout-ms 60000 --json\n\n# 查看該次執行及輸出\norca orchestration worker-show --dispatch <dispatch_id> --json\norca orchestration worker-read --dispatch <dispatch_id> --limit 100 --json`,note:'worker_done 必須由被派工的 worker 按 live preamble 送出，包含兩個 lifecycle ID 與 succeeded / failed；協調者不能代造完成回報。成功的 worker_done 會自動結算，不再補 task-update completed。'},
  {short:'整合與審查',title:'05 / 把交付成果放到同一個版本',body:'<p>同一工作空間的互斥檔案可直接在停止寫入後一起驗證。獨立 worktree 則由指定的整合者檢查 diff 與 commit，再以團隊的 merge / cherry-pick 流程帶入整合分支；父子工作區關係不會自動合併檔案。</p><ol><li>確認兩個實作任務已結算，記錄交付的 commit 或檔案狀態，避免審查時仍有寫入。</li><li>在整合 checkout 重跑相關測試與必要 build；先解決規格不一致和環境問題。</li><li>派一個唯讀審查 Task，要求 Codex 檢查 Claude 的實作，或交換角色；明確指定整合後的工作區。</li><li>審查發現交由有修改所有權的 agent 修正，再驗證受影響部分。</li></ol>',code:`# 改用實際整合工作區的完整 ID\norca orchestration worker-start --spec "唯讀審查已整合的 Newsletter 元件與測試，不修改任何檔案。確認共同契約、錯誤處理與測試涵蓋；回報具體檔案位置、重現方式及嚴重性。" --worktree "id:<repo_id>::<integration_path>" --agent codex --json`,note:'若先建立審查 Task，可使用 task-create --deps 記錄兩個前置 Task ID，再透過 task-list --ready 檢查。Run 與依賴紀錄不會自行啟動 worker，仍需協調者派工。'},
  {short:'結算與清理',title:'06 / 每個 worker 都要有下一步',body:'<p>每個成功或失敗回報被接受後，立即選擇一項：同一 agent 接續新 Dispatch、依使用者要求保留，或釋放。閱讀輸出可使用封存紀錄，不必因此留下空閒 worker。</p>',code:`# 只對已接受結算的 Dispatch 釋放\norca orchestration worker-release --dispatch <settled_dispatch_id> --json\n\n# 整批訊息與 worker 歸屬處理完，才確認 Delivery\norca orchestration check --ack <delivery_id> --json\n\n# 最後核對是否仍有待處理的終端\norca orchestration worker-list --run <run_id> --terminal-state reclaimable --json`,note:'若還有未結算 Dispatch，繼續 check --wait。空結果、逾時、斷線都不是完成或死亡證據；release 是結算後的清理，不是取消。最後回報每項 Task 結果、驗收依據和未解阻礙。'}
];
let lessonIndex = 0;
$('.lesson-steps').innerHTML = lessons.map((lesson,index)=>`<button data-lesson="${index}" aria-pressed="${index===0}"><span>0${index+1}</span>${lesson.short}</button>`).join('');
function lessonHTML(lesson) { return `<h3>${lesson.title}</h3>${lesson.body}${lesson.code?codeBlock(lesson.code):''}<div class="lesson-note">${lesson.note}</div>`; }
function renderLesson(index) {
  lessonIndex=index;
  $$('[data-lesson]').forEach(button=>{const selected=Number(button.dataset.lesson)===index;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',selected);});
  $('#lesson-content').innerHTML=lessonHTML(lessons[index])+`<div class="lesson-nav"><button data-lesson-nav="prev" ${index===0?'disabled':''}>← 上一步</button><button data-lesson-nav="next" ${index===lessons.length-1?'disabled':''}>下一步 →</button></div>`;
}
$$('[data-lesson]').forEach(button=>button.addEventListener('click',()=>renderLesson(Number(button.dataset.lesson))));
renderLesson(0);
document.addEventListener('click',event=>{const button=event.target.closest('[data-lesson-nav]');if(button&&!button.disabled)renderLesson(lessonIndex+(button.dataset.lessonNav==='next'?1:-1));});

function renderBrief() {
  const implementation=$('#implementation-agent').value==='claude'?'Claude Code':'Codex';
  const testing=implementation==='Claude Code'?'Codex':'Claude Code';
  const isolated=$('#workspace-mode').value==='isolated';
  $('#brief-text').textContent=`請擔任 Orca 協調者，持續監督到驗收與結算完成。\n\n目標：${$('#task-goal').value.trim()||'［填寫目標］'}\n\n共同契約：先明確定義介面、輸入輸出、錯誤行為與現有測試指令，再派工。\n\nWorker A / ${implementation}\n責任：功能實作。只可修改 ${$('#owned-files').value.trim()||'［實作路徑］'}。\n\nWorker B / ${testing}\n責任：依共同契約編寫測試。只可修改 ${$('#test-files').value.trim()||'［測試路徑］'}。測試與實作平行時，區分測試已撰寫和整合後已通過。\n\n工作空間：${isolated?'兩個獨立 worktree；你負責確認相同基準、交付 commit，並在整合 checkout 收斂變更。':'同一工作空間，編輯所有權互斥；共用設定與 lockfile 由你統一處理。若路徑重疊，先調整分工再派工。'}\n\n驗收：${$('#acceptance').value.trim()||'［填寫可觀察的驗收條件］'}\n\n協作規則：\n1. 使用目前版本的 orca-cli 與 orchestration 指南。\n2. 建立 Run，先派出獨立工作批次，再等待回報。\n3. worker 問題用 ask / reply； follow-up 指向正確 Dispatch。\n4. 不覆蓋其他人的修改；不擅自更動公共介面。\n5. 回報修改、實際測試指令、結果和未解阻礙。worker 依注入 preamble 發送一次 worker_done。\n6. 整合後指派唯讀交叉審查，再由原責任人修正並重跑測試。\n7. 核對所有 Dispatch 結果，處理 worker 重用／保留／釋放後才 ack；確認無待處理終端。\n8. 最後交付逐項結果與證據；模型未指定時沿用各 agent 的設定。`;
}
$('#brief-form').addEventListener('input',renderBrief);$('#brief-form').addEventListener('submit',event=>event.preventDefault());renderBrief();

const features=window.ORCA_FEATURES||[];
let currentCategory='全部';
const categories=['全部',...new Set(features.map(feature=>feature.category))];
$('#feature-filters').innerHTML=categories.map(category=>`<button data-category="${escapeHTML(category)}" class="${category==='全部'?'active':''}" aria-pressed="${category==='全部'}">${escapeHTML(category)}</button>`).join('');
function renderFeatures(){
  const query=$('#feature-search').value.trim().toLocaleLowerCase();
  const selected=features.filter(feature=>(currentCategory==='全部'||feature.category===currentCategory)&&[feature.title,feature.summary,feature.tip,feature.command,feature.category,...feature.steps].join(' ').toLocaleLowerCase().includes(query));
  $('#feature-grid').innerHTML=selected.map(feature=>`<details class="feature-card" id="feature-${escapeHTML(feature.id)}"><summary><span class="category">${escapeHTML(feature.category)}</span><h3>${escapeHTML(feature.title)}</h3><p>${escapeHTML(feature.summary)}</p></summary><div class="feature-content"><ol>${feature.steps.map(step=>`<li>${escapeHTML(step)}</li>`).join('')}</ol><p>${escapeHTML(feature.tip)}</p>${feature.command?codeBlock(feature.command):''}<a href="${escapeHTML(feature.source)}" target="_blank" rel="noopener noreferrer">${feature.source.startsWith('http')?'官方說明':'版本對應指南'} ↗</a>${(feature.sources||[]).map(source=>` · <a href="${escapeHTML(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(source.label)} ↗</a>`).join('')}</div></details>`).join('');
  $('#feature-count').textContent=`${selected.length} / ${features.length} 項功能`;
  $('#feature-empty').hidden=selected.length>0;
}
$$('[data-category]').forEach(button=>button.addEventListener('click',()=>{currentCategory=button.dataset.category;$$('[data-category]').forEach(item=>{item.classList.toggle('active',item===button);item.setAttribute('aria-pressed',item===button);});renderFeatures();}));
$('#feature-search').addEventListener('input',renderFeatures);renderFeatures();

const commands=[
  {title:'註冊 repo 與查看工作區',note:'repo add 需要 Git repo。純資料夾使用 project setup 流程。',code:'orca repo add --path /absolute/path/to/repo --json\norca repo list --json\norca worktree ps --json\norca worktree current --json'},
  {title:'同一 checkout 開一個新 agent',note:'terminal create 只開新終端；worktree create 才建立另一份 checkout。',code:'orca terminal create --worktree active --command "codex" --json\norca terminal list --worktree active --json'},
  {title:'讀取輸出，再送一次提示',note:'accepted 是輸入接收；turn_started 才是開始執行的證據。無回應時不要重複送出。',code:'orca terminal read --terminal <handle> --json\norca terminal wait --terminal <handle> --for tui-idle --timeout-ms 60000 --json\n# 只有 wait.satisfied: true 才送\norca terminal send --terminal <handle> --text "<prompt>" --enter --wait-submit 10 --json'},
  {title:'工作卡片與狀態',note:'comment 是進度文字；workspace-status 是卡片狀態，不代表 Dispatch 結算。',code:'orca worktree set --worktree active --comment "已實作；等待整合測試" --json\norca worktree set --worktree active --workspace-status in-review --json'},
  {title:'DAG：審查等待兩項任務',note:'用前兩個 Task 的真實 ID 取代 task_A / task_B；ready 後仍需 worker-start。',code:'orca orchestration task-create --spec "<完整審查規格>" --deps \'["task_A","task_B"]\' --json\norca orchestration task-list --ready --brief --json\norca orchestration worker-start --task <review_task_id> --worktree current --agent codex --json'},
  {title:'把有檔案衝突的任務放到獨立 worktree',note:'兩個 worker 使用相同、已確認的基準。--base-branch 選 Git 起點；Orca 父子關係是另一件事。完成後仍需整合。',code:'orca orchestration worker-start --task <implementation_task_id> --worktree new-top-level --name newsletter-ui --base-branch <verified_base_ref> --agent claude --setup run --json\norca orchestration worker-start --task <test_task_id> --worktree new-top-level --name newsletter-tests --base-branch <verified_base_ref> --agent codex --setup run --json'},
  {title:'決策關卡與一般提問',note:'gate 用來暫停 Task DAG 中的選擇；worker 的一般 ask 用 reply 回覆，不另建 gate。',code:'orca orchestration gate-create --task <task_id> --question "這項任務採哪種資料來源？" --options \'["現有 API","本機 mock"]\' --json\norca orchestration gate-list --task <task_id> --json\norca orchestration gate-resolve --id <gate_id> --resolution "現有 API" --json'},
  {title:'結算後讓同一 agent 接續工作',note:'確認同一 agent 的 handle 與精確工作區後重用；--terminal 不可搭配 --agent、--model 或 --effort。',code:'orca orchestration worker-show --dispatch <settled_dispatch_id> --json\norca orchestration worker-start --task <next_task_id> --terminal <proven_agent_handle> --worktree "id:<repo_id>::<exact_path>" --json'},
  {title:'遠端也能跨供應商',note:'先確認遠端 repo、帳號、CLI 與 capabilities；Run 留在協調端，worker 在指定主機。',code:'orca environment list --json\norca orchestration worker-start --task <task_id> --on <environment> --worktree new-top-level --repo <exact_remote_repo_selector> --name remote-test --agent codex --setup run --json\norca orchestration worker-read --dispatch <dispatch_id> --limit 50 --json'},
  {title:'監看 fleet 與回收狀態',note:'三次空等待後主動檢查。依 projection.nextAction 的實際 argv 行動；失聯不等於退出。',code:'orca orchestration worker-list --run <run_id> --include-remote --json\norca orchestration worker-show --dispatch <dispatch_id> --json'},
  {title:'內建瀏覽器：觀察再操作',note:'每次頁面變動後重新 snapshot。並行操作用該 tab 的 browserPageId，避免控制錯頁。',code:'orca tab create --url http://localhost:3000 --json\norca tab list --json\norca snapshot --page <browserPageId> --json\n# 取本次 snapshot 的 ref\norca click --page <browserPageId> --element <ref> --json\norca snapshot --page <browserPageId> --json'},
  {title:'搜尋過去的 agent 紀錄',note:'索引需由人先在設定啟用；每次只搜尋一個主機，索引進行中可能不完整。',code:'orca search --index-status --json\norca search "distinctive error message" --scope conversation --json'},
  {title:'查詢目前版本的完整用法',note:'缺少選項時先讀 help；不要直接套用其他版本或同名 Orca 工具的指令。',code:'orca --help\norca orchestration worker-start --help\norca skills get orchestration --references\norca skills get orchestration --reference references/recovery-and-cleanup.md'}
];
$('#command-list').innerHTML=commands.map(command=>`<article><h3>${command.title}</h3><p>${command.note}</p>${codeBlock(command.code)}</article>`).join('');
const faqs=[
  ['Claude 與 Codex 會自動共享對話嗎？','不會。透過 task spec、Orca 訊息及雙方可存取的契約文件傳遞脈絡。新 agent 應知道目標、路徑、責任、驗收與既有決策；不同主機還需要能讀取的檔案或 commit。'],
  ['worktree 與供應商是同一層隔離嗎？','不是。供應商決定模型與 agent 帳號，worktree 決定 Git checkout。獨立 worktree 避免直接編輯同一份檔案，但不會自動消除整合衝突，也不是容器式的權限隔離。服務 port、資料庫、共用目錄仍需安排。'],
  ['check 等待逾時，可以重新派工嗎？','逾時只是檢查點。持續等待或檢查 worker；三次空等待後列出該 Run 的 worker 並依 attention / nextAction 處理。只有正面的退出證據才進入停止、abandon 或 retry 的恢復流程；unverifiable 不能當作退出。'],
  ['worker-start 出錯，怎麼避免多開一份？','不要立刻重跑。先讀 failedStage、residualResources 與 recovery 收據，再載入 recovery-and-cleanup.md。若結果不明，保留權威狀態，不以新終端或本機替代遠端 worker。'],
  ['已送提示卻沒動，是否要再送一次？','terminal send 的 accepted: true 只證明接收。查看收據是否到 turn_started；需要觀察時用 --wait-submit。含糊的傳輸失敗按收據使用同一 --retry-request ID，不因安靜重複發送。'],
  ['兩個 agent 都要修改 package.json 怎麼辦？','先拆出公共設定責任人，讓其完成依賴變更，再開平行實作；或在不同 worktree 修改，交給單一整合者解衝突。請勿讓多位 writer 無協調地同時改共用設定與 lockfile。'],
  ['本機 Claude 和遠端 Codex 如何合作？','用 worker-start --on 選執行主機；遠端使用精確工作區 selector 或 new-top-level 與精確 repo，不用 current / new-child。之後以 Dispatch ID 讀取、傳訊與清理。斷線記為 unverifiable，不改成本機重新執行。'],
  ['如何選模型、控制額度與成本？','先用兩個有明確分工的 worker；只有真正獨立且有驗收的任務才擴大並行。模型沿用使用者設定；指定模型後需確認供應商支援與 launch.effective。各自觀察用量和限流；跨供應商不保證比較便宜或比較快。'],
  ['AGENTS.md、CLAUDE.md 與 skills 如何共用？','將共用目標與規格放在供應商中立的文件，並在每份 task spec 明確要求讀取。各 agent 原生規則入口與 hooks 保留各自格式；不要假定任一工具一定會讀取另一供應商的記憶檔。Orca 技能以 skills get 提供的版本指南為準。'],
  ['worker 完成後，可以直接關終端嗎？','監督協作先驗證並接受 worker_done，再重用、按要求 retain 或 worker-release；不要用 terminal close 代替不確定的 release 恢復。一般終端的 close 會停止程序並移除復原狀態，想日後接續時使用 workspace Sleep。'],
  ['browser_stale_ref 或 terminal_handle_stale 是什麼？','頁面導覽或切換後重新 snapshot，使用新的元素 ref。Orca 重啟後重新 terminal list 取得新的 handle，只向新 handle 送出一次；不要同時對新舊 handle 發送。']
];
$('#faq-list').innerHTML=faqs.map(([question,answer])=>`<details><summary>${question}</summary><p>${answer}</p></details>`).join('');
const checkLabels=['每項 Task 都有明確結果與對應 Dispatch','所有修改已在指定版本完成整合','已閱讀 diff，相關測試與必要 build 通過','審查意見已處理，未解風險明確記錄','每批 Delivery 已處理後 ack，worker 已重用、保留或釋放'];
let checkState=[];
try{const stored=JSON.parse(localStorage.getItem('orca-guide-checks')||'[]');if(Array.isArray(stored))checkState=stored;}catch{}
$('#delivery-checks').innerHTML=checkLabels.map((label,index)=>`<label><input type="checkbox" data-check="${index}" ${checkState[index]?'checked':''}><span>${label}</span></label>`).join('');
function updateChecks(){const checks=$$('[data-check]');$('#check-progress').textContent=`${checks.filter(check=>check.checked).length} / ${checks.length} 已確認`;try{localStorage.setItem('orca-guide-checks',JSON.stringify(checks.map(check=>check.checked)));}catch{}}
$$('[data-check]').forEach(check=>check.addEventListener('change',updateChecks));$('#reset-checks').addEventListener('click',()=>{$$('[data-check]').forEach(check=>check.checked=false);updateChecks();});updateChecks();

let toastTimer;
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),2600);}
async function copyText(text,button){
  let copied=false;
  if(navigator.clipboard&&window.isSecureContext){try{await navigator.clipboard.writeText(text);copied=true;}catch{}}
  if(!copied){const area=document.createElement('textarea');area.value=text;area.style.cssText='position:fixed;left:-9999px;top:0';document.body.append(area);area.select();try{copied=document.execCommand('copy');}catch{}finally{area.remove();button?.focus({preventScroll:true});}}
  if(copied){toast('已複製，可貼到你的工作流程');if(button){const original=button.textContent;button.textContent='已複製 ✓';setTimeout(()=>button.textContent=original,1700);}}
  else{toast('無法存取剪貼簿，請選取文字手動複製');}
}
document.addEventListener('click',event=>{const button=event.target.closest('[data-copy]');if(button)copyText($('pre',button.closest('.code-block')).textContent,button);});
$('#copy-brief').addEventListener('click',()=>copyText($('#brief-text').textContent,$('#copy-brief')));

const searchDialog=$('#search-dialog');
const searchItems=[...$$('main>section[id]').map(section=>({title:$('h1,h2',section)?.textContent||section.id,category:'章節',text:section.textContent,href:`#${section.id}`})),...features.map(feature=>({title:feature.title,category:feature.category,text:[feature.title,feature.summary,...feature.steps,feature.tip,feature.command].join(' '),href:`#feature-${feature.id}`})),...commands.map(command=>({title:command.title,category:'指令速查',text:command.title+' '+command.note+' '+command.code,href:'#commands'}))];
lessons.forEach((lesson,index)=>searchItems.push({title:lesson.title,category:'協作實戰',text:lesson.title+' '+lesson.body+' '+lesson.code+' '+lesson.note,href:`#workshop-step-${index}`}));
function renderSearch(){const query=$('#global-search').value.trim().toLowerCase();const results=query?searchItems.filter(item=>item.text.toLowerCase().includes(query)).slice(0,18):searchItems.filter(item=>item.category==='章節');$('#search-results').innerHTML=results.length?results.map(item=>`<a href="${item.href}"><small>${escapeHTML(item.category)}</small>${escapeHTML(item.title)}</a>`).join(''):'<p>沒有符合的結果。試試「Claude」、「遠端」或「worker」。</p>';}
function openSearch(){if(!searchDialog.open)searchDialog.showModal();renderSearch();$('#global-search').focus();}
$('#open-search').addEventListener('click',openSearch);$('#close-search').addEventListener('click',()=>searchDialog.close());$('#global-search').addEventListener('input',renderSearch);
searchDialog.addEventListener('click',event=>{if(event.target===searchDialog){const bounds=searchDialog.getBoundingClientRect();if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)searchDialog.close();}});
$('#search-results').addEventListener('click',event=>{const link=event.target.closest('a');if(!link)return;searchDialog.close();if(link.hash.startsWith('#workshop-step-')){event.preventDefault();const index=Number(link.hash.split('-').at(-1));renderLesson(index);location.hash='workshop';$('#workshop').scrollIntoView();}if(link.hash.startsWith('#feature-')){currentCategory='全部';$('#feature-search').value='';$$('[data-category]').forEach(button=>{button.classList.toggle('active',button.dataset.category==='全部');button.setAttribute('aria-pressed',button.dataset.category==='全部');});renderFeatures();const target=$(link.hash);if(target)target.open=true;}});
document.addEventListener('keydown',event=>{if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();openSearch();}if(event.key==='Escape'){if(searchDialog.open)searchDialog.close();closeMenu();}});
function syncMenuAccessibility(){$('#sidebar').inert=innerWidth<=700&&!$('#sidebar').classList.contains('open');}
function closeMenu(){$('#sidebar').classList.remove('open');$('#menu-button').setAttribute('aria-expanded','false');syncMenuAccessibility();}
window.matchMedia('(max-width:700px)').addEventListener('change',closeMenu);syncMenuAccessibility();
$('#menu-button').addEventListener('click',()=>{const open=$('#sidebar').classList.toggle('open');$('#menu-button').setAttribute('aria-expanded',open);syncMenuAccessibility();});
$$('.sidebar a').forEach(link=>link.addEventListener('click',closeMenu));
document.addEventListener('click',event=>{if(!event.target.closest('.sidebar')&&!event.target.closest('#menu-button'))closeMenu();});
if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{const visible=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top);if(visible.length)$$('nav>a').forEach(link=>link.classList.toggle('active',link.hash===`#${visible[0].target.id}`));},{rootMargin:'-15% 0px -65% 0px',threshold:0});$$('main>section[id]').forEach(section=>observer.observe(section));}
let printState;
function preparePrint(){if(printState)return;printState={category:currentCategory,query:$('#feature-search').value,open:$$('details[open]').map(item=>item.id),faq:$$('#faq-list details').map(item=>item.open),mode:$$('[data-mode]').find(button=>button.getAttribute('aria-selected')==='true').dataset.mode};currentCategory='全部';$('#feature-search').value='';renderFeatures();$$('details').forEach(item=>item.open=true);$('#lesson-content').innerHTML=lessons.map(lesson=>`<article class="lesson-print">${lessonHTML(lesson)}</article>`).join('');$('#mode-panel').innerHTML=Object.entries(modes).map(([id,mode])=>`<article class="lesson-print"><h3>${mode.title}</h3><p>${mode.body}</p>${codeBlock(snippets[id])}<p>${mode.note}</p></article>`).join('');}
function restorePrint(){if(!printState)return;currentCategory=printState.category;$('#feature-search').value=printState.query;renderFeatures();printState.open.forEach(id=>{const item=document.getElementById(id);if(item)item.open=true;});$$('#faq-list details').forEach((item,index)=>item.open=printState.faq[index]);renderLesson(lessonIndex);selectMode(printState.mode);printState=null;}
window.addEventListener('beforeprint',preparePrint);window.addEventListener('afterprint',restorePrint);$('#print-button').addEventListener('click',()=>window.print());
function restoreHash(){if(location.hash.startsWith('#feature-')){const item=document.getElementById(location.hash.slice(1));if(item){item.open=true;item.scrollIntoView();}}}restoreHash();window.addEventListener('hashchange',restoreHash);
