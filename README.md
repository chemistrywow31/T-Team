# T-Team — Tech-Advisor（Codex v3.0 共用規格）

T-Team 是可在 Codex、Claude Code 與 Grok 原生執行的技術方案顧問團隊；三者共用現行 Codex v3.0 規格。給它一個架構或技術選型問題，它會釐清需求、查證關鍵主張、比較選項，並在需要時產出 ADR、C4 架構圖與 Tech Radar。它會檢查 AI 系統的失敗模式，也會在高風險或證據不足時安排獨立的支持與質疑分析。

**適合：** 技術選型、系統設計、資料庫遷移、AI 可行性、複雜整合與設計規格。單純寫一個函式或修一個局部 bug，直接交給一般 Codex 任務即可。

[快速開始](#快速開始) · [工作方式](#工作方式) · [角色與模型](#角色與模型) · [檔案與移植](#檔案與移植) · [English](#english)

## 快速開始

在這個 repo 中啟動新的 Codex CLI 工作階段：

```bash
codex -m gpt-6-astra '用 T-Team 評估：{你的技術問題}'
```

也可以在 Codex 對話輸入 `用 T-Team 評估……`，或使用原生 skill 名稱 `$boss`。若從 shell 傳入 `$boss`，請用單引號包住整個提示，以免 shell 展開 `$`：

```bash
codex -m gpt-6-astra '$boss 評估：{你的技術問題}'
```

`/boss` 是 Claude Code 的入口，會由主對話承接 coordinator；它**不是** Codex skill 保證提供的 slash 指令。既有對話不會因 repo 設定變更而自動換模型；請在介面選模型，或開新的工作階段。專案 `.codex/config.toml` 只會在 Codex 將 repo 視為 trusted project 時載入；若設定未生效，先檢查信任狀態，不要直接修改全域 trust 設定。[Codex skills](https://developers.openai.com/codex/skills)、[專案設定與 trust](https://learn.chatgpt.com/docs/config-file/config-reference)。

### 驗證安裝

需要 Python 3.11+；在 repo 根目錄執行：

```bash
python3 .codex/t-team/scripts/validate.py
python3 -m unittest discover -s .codex/t-team/tests -v
```

`.codex/t-team/scripts/validate-codex.sh` 是快速驗證入口。這些檢查驗證檔案與路由邏輯；不代表某個模型已在你的帳號可用，也不等於整場諮詢的品質測試。

## 工作方式

主對話就是 **Solution Coordinator**，不再額外啟動一個 coordinator。它可直接完成小型分析、和你討論、整合結論；只有獨立且值得分派的工作才交給專家角色。預設同時最多三個子代理，每份檔案只有一位寫入者。專家依任務讀取所需規則與方法，不會把所有角色檔、歷史對話或全部方法一次載入。[Codex subagents](https://developers.openai.com/codex/multi-agent)。

完整諮詢可經過下列步驟；小問題會合併或略過無關步驟：

1. **需求探索：** 確認目標、約束、成功條件及未解資訊。
2. **方案分析：** 比較可行性、效能、安全、成本、維護及營運風險；區分既有事實、類比與推論。
3. **條件式辯論：** 生產環境 multi-agent 架構、高影響範圍、你要求挑戰方案，或分析仍有重大不確定性時，Advocate 與 Skeptic 可獨立提出第一輪論點；只針對尚未解決的具體衝突進行至多一次回應。
4. **選型與設計：** 比較務實選項及遷移路徑；需要介面時才畫使用者流程。
5. **規格與審查：** 依需求撰寫 ADR、C4、API／資料／部署細節與 Tech Radar，再檢查一致性、證據與範例。

證據存於 `.worklog/YYYYMM/<task>/`：來源、發現和決策可互相追溯；重要主張引用 source ID，未獨立驗證的數據標為 `UNVERIFIED`。過時的價格、API 或產品能力需重新查證。AI 方案會從一般自動化、單次模型使用、單代理工具／檢索逐步比較到多代理；ROI 與工程資源須依個案估算，沒有通用的 15× 或固定 FTE 門檻。你已授權自主進行的可逆工作，不需要每階段重新批准。

**規格術語：** ADR（Architecture Decision Record）記錄背景、決策、後果與替代方案；C4 用 Context、Container、Component 層級呈現架構；Tech Radar 將技術標為 Adopt、Trial、Assess 或 Hold。Layer 1/2/3 表示主張來自既有實務、當前社群實務或第一性原理推論；Layer A/B/C 表示單一元件、組合編排或跨領域整合有多少存在性證據。這兩條軸是分析標籤，不是模型內部推理紀錄。

## 角色與模型（以下路由僅適用 Codex）

專案 coordinator 基準為 `gpt-6-astra`／`high`；子代理備援預設是 `gpt-6-sol`／`medium`。以下是 T-Team 的**派工偏好**，不是角色檔鎖定，也不是實測成本最優解：

| 角色 | 職責 | 預設模型／effort |
|---|---|---|
| Solution Coordinator | 範圍、派工、證據整合、最後建議；由主對話擔任 | Astra / high |
| Requirements Analyst | 需求、約束、成功條件 | Sol / medium |
| Solution Analyst | 六面向分析與技術比較 | Sol / high |
| Solution Advocate | 建立方案最強支持論點 | Sol / high |
| Solution Skeptic | 找反證、脆弱假設與失敗情境 | Astra / high |
| UX Designer | 使用者流程與狀態 | Sol / medium |
| Spec Writer | ADR、C4 與實作規格 | Sol / medium |
| Spec Reviewer | 規格完整性、一致性與證據 | Sol / high |
| Code Reviewer | 規格內程式範例與明確指定的程式碼 | Sol / high |
| Process Reviewer | 證據鏈、協作成本與流程缺口 | Luna / low |

高複雜度、高風險、高不確定性，或失敗後需要升級的**任何角色**都可派給 Astra；範圍清楚、低風險的機械工作可選 Luna。第一次失敗升至 Astra/high，第二次升至 Astra/xhigh，第三次回報阻塞；高風險任務若 Astra 不可用，不會默默降級執行。這是品質與成本的初始假設；真正優化須用代表性任務，比較可接受品質、重試、延遲，以及 input／output 總量及其中的 reasoning／cached tokens（子集合不重複加總）。[OpenAI 模型指南](https://developers.openai.com/api/docs/guides/latest-model)。

每次建立子代理前，coordinator 先取得路由建議：

```bash
python3 .codex/t-team/scripts/route.py \
  --role solution-analyst --task-kind analysis \
  --complexity high --risk medium --uncertainty high --attempts 0
```

`--task-kind` 可用 `analysis|research|writing|review|mechanical|coordination`；三個評級使用 `low|medium|high`。可加 `--model`（精確 ID 或已驗證的 `astra|sol|luna` 別名）、`--effort` 指定偏好；指定模型的層級不能低於高風險／高複雜度任務所需層級。`--available-model` 可重複傳入，把可選模型縮到執行環境實際允許的集合。預設 catalog 讀 `CODEX_HOME/models_cache.json`（未設 `CODEX_HOME` 時使用 Codex 預設位置）；`--catalog PATH` 可改用 Codex cache 或 model/list 資料。請以目前環境可用的**精確 model ID**為準。`fable` 不在目前工具清單或本機 cache 中，不能猜測它的 ID，也不能視為 Astra 同義詞；registry 僅預留擴充別名。

**App 與 CLI 模型清單不同時：** 用目前 spawn 工具公開的模型與 effort 建立路由，不要用另一個 runtime 的快取推測。`--runtime-model` 可重複傳入，並直接略過 CLI 快取。例如工具確實支援下列模型與 effort 時：

```bash
python3 .codex/t-team/scripts/route.py --role process-reviewer \
  --runtime-model gpt-6-luna:low,medium,high,xhigh,max \
  --runtime-model gpt-6-astra:low,medium,high,xhigh,max,ultra
```

`--available-model` 是縮小既有 catalog；`--runtime-model` 則提供目前環境的完整候選能力。兩者用途不同。CLI 沒有 GPT-6 Sol／Luna 時，可在可用清單確認後使用 registry 中的 GPT-5.6 Sol／Luna 備援；高風險工作仍要求 frontier 層級。分類依子任務本身：付款架構決策屬高風險，單純檢查該文件的連結可以是低風險。

路由器輸出 JSON 決策，**不會**替你 spawn agent、變更執行中模型、強制 token 預算或證明節省成本。coordinator 依目前公開的協作 API，明確帶入模型與 effort；若 API 支援 `fork_turns`，用 `"none"` 加精簡任務包以便套用指定模型。`.codex/agents/*.toml` 是 Codex 原生角色發現檔，只放名稱、描述與指令，刻意不固定 `model`／`model_reasoning_effort`，因為角色檔的值會優先於派工時的指定值。[Codex subagent model precedence](https://developers.openai.com/codex/multi-agent)。

## 檔案與移植

| 路徑 | 用途 |
|---|---|
| `AGENTS.md` | 三個 runtime 共用行為的單一權威；Codex 入口 |
| `.agents/skills/boss/SKILL.md` | 原生 `$boss` skill |
| `.codex/config.toml` | coordinator 模型、子代理備援預設、最多三個子代理 |
| `.codex/agents/*.toml` | 10 個 Codex 原生可發現角色 |
| `.codex/t-team/agents/*.md` | 角色的詳細工作說明 |
| `.codex/t-team/rules/*.md` | 按需閱讀的團隊規則 |
| `.codex/t-team/skills/*/SKILL.md` | 8 個方法參考，按需閱讀 |
| `.codex/t-team/model-routing.json` | 派工偏好與模型別名 registry |
| `.codex/t-team/scripts/`、`.codex/t-team/tests/` | 路由、驗證與測試 |
| `.worklog/` | 每次諮詢的證據與決策紀錄 |
| `CLAUDE.md`、`.claude/` | 由現行 Codex v3.0 衍生的原生 Claude 入口、角色、規則與 skills |
| `.grok/agents/`、`.grok/runtime.md` | 9 個 Grok 原生專家與 root-only 生命週期轉接 |
| `.codex/docs/format-mapping.manifest.yaml` | 唯一來源宣告、精確映射與原生設定清單 |
| `docs/RUNTIME-SETUP.md` | 三個 CLI 的啟動、檢查與尚未驗證事項 |

移植到其他 repo 時，複製 `.agents/skills/boss/` 和所需的 `.codex/t-team/`；若要使用原生角色，也複製 `.codex/agents/`。審閱並**合併** `AGENTS.md` 與 `.codex/config.toml`，保留目標 repo 原有指引和設定，不要盲目覆寫。確認 Python 版本、模型可用性與該 repo 的信任狀態後再執行驗證。官方文件說明 Codex 的 [skills](https://developers.openai.com/codex/skills)、[subagents](https://developers.openai.com/codex/multi-agent) 和 [config](https://learn.chatgpt.com/docs/config-file/config-reference)。

## Claude Code 與 Grok

在本 repo 根目錄開獨立的 CLI 工作階段：

```bash
claude
# 對話中輸入：/boss 評估：{你的技術問題}
grok
# 對話中輸入：用 T-Team 評估：{你的技術問題}
```

主對話始終是唯一 coordinator；不同 CLI 若同時執行，必須使用不同任務與互斥的寫入路徑。
Claude 保留既有 Opus／effort／tools 設定。Grok 的 9 個 `.grok/agents/` 原生專家繼承父模型，
不使用 Codex JSON router，也不新增模型釘選；Grok 子代理不能再開子代理，額外查證需求回交 root。
相容載入可能顯示 `Solution Coordinator`，但該定義只供主對話承接，禁止派為子代理。
兩個 root 文件與五個 Claude 規則共用相同規格，不會將另一平台 API 或模型設定套入 Grok。

詳見 [啟動與驗證](docs/RUNTIME-SETUP.md)。原生 inspect、檔案解析及測試不證明帳號模型可用、
實際工具隔離或完整諮詢品質；shell 工具也不是唯讀檔案系統沙箱。

## English

T-Team is an evidence-based technical advisory workflow shared by Codex, Claude Code and Grok under the current Codex v3.0 authority. Ask for an architecture decision, technology comparison, AI feasibility study, or specification. The main Codex conversation acts as coordinator. It may delegate independent work to focused specialists, then integrates the findings. A full consultation can produce traceable recommendations, ADRs, C4 diagrams, a Tech Radar, and risk and failure analysis; smaller questions receive a proportionate answer.

Start a new CLI session with `codex -m gpt-6-astra 'Use T-Team to evaluate: {question}'`, or invoke the native `$boss` skill in Codex. The router recommends a model for each child task; it does not spawn agents or impose a budget. Role TOMLs omit fixed model settings so the coordinator can escalate any difficult role to Astra. Existing user authorization permits the workflow to continue without compulsory approval after each phase. Claude Code `/boss` adopts the coordinator in the main session; Grok uses nine native specialist adapters and inherits the parent model. See `docs/RUNTIME-SETUP.md` for runtime-specific checks.

---

Generated by A-Team on 2026-10-22 — T-Team Codex v3.0 shared authority; native runtime compatibility.
