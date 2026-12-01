# Spec Review Report — sar-llm-pipeline-architecture

- **審查者**:Spec Reviewer(T-Team Phase 6)
- **日期**:2026-07-25
- **審查對象**:`phase-5-spec/spec.md`、`adrs/adr-001~008.md`、`diagrams/c4-context-*.md`、`diagrams/c4-container-*.md`
- **對照基準**:`phase-1-discovery/decisions.md`(D1–D11 最終修訂版)、`findings.md`(F1–F17)、`phase-2-analysis/source-registry.yaml`(SRC-001~012)

---

## 總評:**有條件通過(Pass with Issues)**

Spec 品質高:忠實正式化 Phase 1 D1–D11 最終定案、八份 ADR 六節齊全、Layer 標註誠實(無 Layer-C 漂白成 A/B)、SRC-011 vision 的 UNVERIFIED 標註全程保留未被漂白、過度工程檢查通過(F15「明確不做」清單未被違反)、AI 決策樹 trace 完整、治理警示(名單=排序非判定)跨文件一致。

**放行條件**:修正 2 項 Major(ADR-008 複合決策拆分;SRC-007 反向引用)後即可核准進入實作。6 項 Minor 建議修正但不阻塞。無 Critical。

**統計**:Critical 0 · Major 2 · Minor 6 · 觀察/建議 2。

---

## 逐項發現

### A. 忠實度(Fidelity)— 大致通過

D1–D11 最終修訂版逐項對應:D1-r2→ADR-001(colocate 退回 Alternatives)、D2→外部事實取代(未另立 ADR,正確)、D3→ADR-002、D4-r2/r3/r4→ADR-003+004、D5-r2/r3→ADR-008、D6-r2→§6.1+ADR-001/003/008、D7 vision probe→ADR-003/§9、D8→§1.4、D9→§5、D10 七站→§1.2+ADR-006、D11→ADR-005/§1.3。**未發現發明 upstream 未定案的架構決策。** D5-r3 五欄 explanation(typology/mechanism/why_suspicious/false_positive_scenarios/regulatory_mapping)於 §6.3 與 ADR-008 完整呈現。§3 決策樹 trace 忠實引用 decisions.md(capability-unlock 例外兩條件齊備)。

#### A-1 [Minor] D9 十三項 UX 中「執行結束摘要」缺具體規格
- **位置**:spec §5(CLI/UX);§5.6 僅以「納入本版 13 項(見 D9)」指標引用。
- **問題**:D9 承諾的 13 項 UX 中,11 項有具體規格(選單/dry-run/進度/graceful cancel/circuit breaker/retry-failed/sample-case-id/stage-timeout/繁中/token 遮罩/多環境 config)。但「執行結束摘要」僅以指標引用 D9,無具體內容/格式;開發者無從得知結束摘要應印什麼。(「資料驗證摘要」已由 §5.3 dry-run 欄位檢查 + ingest 自報部分覆蓋。)
- **建議**:新增 §5 子節,規定結束摘要內容——實際上 `run-manifest.json`(§6.5)欄位(cases_ok/failed、patterns_generated、耗時、deliverable_flags、交付路徑)即為其資料模型,一句話定為「run 結束時將 manifest 渲染為 console 摘要」即可。

### B. ADR 格式 — 六節齊全,Layer 誠實;一項複合決策

八份 ADR 皆含 Status/Date/Context/Decision/Consequences(Positive/Negative/Trade-offs)/Alternatives Considered/Layer-A/B/C 六節;Decision 皆主動語態(「我們將…」);sequential 編號 001–008。Layer-C 揭示全數誠實(001 gateway 協定未查證、003/011 vision UNVERIFIED、004 self-consistency 推論、005 re-grounding 推論、006 lift 閾值推論、008 regulatory_mapping 推論),**無 Layer-C 推論被寫成 Layer-A/B**。

#### B-1 [Major] ADR-008 為複合決策,違反 Nygard「單一決策一份 ADR」
- **位置**:`adrs/adr-008.md`。
- **問題**:ADR-008 綁定兩組可分離決策——(a)交付物/五欄 explanation/MD+HTML 雙渲染(溯源 D5-r2/r3),與(b)**DPAPI token 加密落地**(溯源 D6/F15 安全需求,與交付格式正交)。佐證:其 Alternatives Considered 同時列「token 明文存 config」(token 儲存決策的替代)與「只交 patterns.yaml 無報告 / 只出 HTML」(報告格式決策的替代)——單一 ADR 出現橫跨兩個決策的替代方案,即為複合決策的判別特徵。ADR-004 對比:三個替代皆屬同一抽取策略,為合規的單一決策。
- **建議**:將 DPAPI token 儲存抽出為 **ADR-009(token 靜態加密與遮罩)**,或併入 ADR-001(config/連線/安全面)。交付物/explanation/雙渲染三者屬同一「交付」決策,可續留 ADR-008。spec §4/§8 對 ADR-008 的引用相應更新。

*(附註:ADR-004 綁 map-reduce/constrained-decoding/verify/選擇性 self-consistency 屬同一「弱模型補償策略」的內聚 facet,替代方案亦全屬該策略,判定為合規單一決策,不列為 finding。)*

### C. Evidence chain — 大致完整;一項反向引用

技術主張引用密集且 SRC 皆真實存在(spec 引用 SRC-001/003/004/005/006/007/009/010/011/012 皆在 registry;無 EVIDENCE_GAP)。**SRC-011 vision「驗證可用」的 UNVERIFIED — community report 標註於全部四處使用(§9 runbook、§10 Tech Radar、ADR-003 Layer-C、§12 [TODO-vision])完整保留,未被漂白。** Recency:82% 6mo / 100% 12mo 達 rapid_change 目標(70%/90%),spec 正確聲明無需 Recency Warning(即使改採 SRC-002 vision-merge 日計齡,73% 仍達標)。

#### C-1 [Major] ADR-002 以 [SRC-007] 佐證「Nexus 同時支援 go get 與 pip」,與 registry key_claim 相矛盾
- **位置**:`adrs/adr-002.md` Context(「Nexus 同時支援 `go get` 與 `pip`(F13、[SRC-007])」);連帶 §10 Tech Radar「Go 薄殼=Assess」、D8 未來 exe 兩路依賴面的證據基礎。
- **問題**:SRC-007 登錄的 key_claims 明列「**Go toolchain 於公司內可用性:未確認**」(registry line 98),與被引用支撐的「Nexus 支援 go get」**方向相反**。「Nexus 同時支援 go get + pip」的真正依據是使用者 round-4 確認(R6/F13,2026-07-25),但 **R6 從未登錄為 SRC**,且 SRC-007(2026-07-24)仍載舊的「未確認」主張。此為 evidence chain 斷鏈:引用的 SRC 不含(且反對)該主張。
- **建議**:二擇一——(a)更新 SRC-007 key_claims,以 round-4 確認取代「Go toolchain 未確認」一行(改為「Nexus 確認同時支援 go get + pip;Python 已確認」);或(b)將 R6 round-4 環境事實登錄為 SRC-013 並改引之。修正後 ADR-002/§10/D8 的 Go 路線證據方為自洽。

#### C-2 [Minor] 多份 ADR 的 Layer-B「成熟/常見樣式」主張未附 SRC
- **位置**:ADR-002/004/005/006/007/008 Layer-B(「社群佐證充分」「社群廣用」「資料 pipeline 常見樣式」「AML 篩選常見樣式」「ETL/批處理標準樣式」「報告產生標準樣式」等)。
- **問題**:這些屬架構樣式成熟度主張,依 evidence-standards 應溯源;現以「一般工程常識」隱式框定,未附 SRC,亦未依 worklog.md「無既有參考」協定顯式聲明。
- **建議**:低風險 foundational 樣式可就地標「一般工程common knowledge,無特定來源」以符 worklog.md 規範;非 benchmark/pricing 故不升級嚴重度。

### D. 一致性 — 通過

config.json(§6.1)⇄ ADR-001/003/008(health_path fallback、單一 model{name,ctx_budget,vision}、token_dpapi_path)一致;子命令清單 run/screen/preflight/retry-failed/report 於 §5.1 選單、§5.2 表、C4 L2 legend 三處一致(config wizard 為自動流+選單項,非第六子命令,SD4 一致);pattern card(§6.3)欄位 ⇄ ADR-006 lift/calibration、ADR-008 五欄、D5-r2 誤判象限一致;七站 ①–⑦ 於 §1.2/§4/C4 L2 編號一致;治理警示「名單=審查優先排序非判定」於 §6.4/§8/ADR-006/008/C4 L1 legend/F16 高度一致。**每個 C4 L2 容器皆有對應 ADR,無 orphan**(SF2 已自檢,本審查覆核成立)。

#### D-1 [Minor] `prompts` 模組於 C4 L2 未獨立成容器框
- **位置**:§4 模組表列 `prompts` 為獨立模組;C4 L2 將其摺入「prompts + engine ②③」節點。
- **問題**:模組↔容器非嚴格 1:1(prompts 無獨立框);legend 6 有提及「由 prompts 供模板」故非遺漏,僅圖元粒度不齊。
- **建議**:C4 L2 為 `prompts` 補一獨立框,或於 legend 註明「prompts 為 map/verify 的邏輯子模組,不獨立部署」。

### E. 過度工程檢查(rules/pragmatism.md)— 通過

單一 Python 套件、檔案式產物(yaml/csv/json,無 DB)、同步批次 + checkpoint(無 message queue)、無 microservices/K8s/多 DB。**明確拒絕 multi-agent**(§3 決策樹 Level 2-3 停於 Q3)、two-tier 改單模型(選較簡者,ADR-003)、self-consistency 僅邊界案例、pandas 僅 backtest 引入。**F15「明確不做」清單(plugin 架構 / GUI framework / web 服務化)於 §5.6 明列且未被違反。** circuit breaker/checkpoint 由 R7「過夜無人值守必備」justify,非臆測。`regulatory_mapping` 加值項為 D5-r3 定案且使用者可否決、typologies.yaml 可抽換,非 spec 階段臆造之 scope creep。**未發現超出 Level 2-3 定位的元素。**

#### E-1 [Minor] pandas 於 ADR-002/§10 具名引入,無明確 Phase-1 來源
- **位置**:ADR-002 Decision、§10 Tech Radar(pandas=Adopt)。
- **問題**:rich 於 F15 有上游依據;**pandas 無**——D1–D11/F1–F17 未具名 pandas(D4 僅稱「程式碼統計」)。屬 spec 階段新增之具名技術。惟與 D3 Python 方向一致、符 pragmatism(僅 backtest、最小引入面),風險低。
- **建議**:於 ADR-002 補一句「pandas 為 spec 階段就『程式碼統計』(D4)所選之實作元件」以補全溯源;或確認使用者接受。

### F. 完整性 — 通過

委派指定章節齊備:七站(§1.2)、決策樹 trace(§3,Q1/Q3 具論、Q2/Q4 標不適用、Phase 2.5 未觸發論述)、錯誤目錄五類各 1 例(§5.5 ①網路 ②Token ③模型 ④資料 ⑤伺服器)、Tech Radar 11 項各具 ring 且 divergence 註記(§10)、升級日 runbook(§9)、交付包五檔(§7)。§12 [TODO] 四項全數編目並標阻塞範圍(皆非架構未定、pipeline 以預設可運行)。

#### F-1 [Minor] C4 Level 3(Component)圖缺席,僅 L1/L2
- **位置**:`diagrams/` 僅 c4-context(L1)、c4-container(L2)兩份。
- **問題**:T-Team 格式標準與審查清單要求「L3 Component 圖(每個 significant container)」。本案缺 L3。緩解:單一部署程序,L2 已呈現模組級(近 component)粒度,§4 模組表含介面概念簽章,實作可行性未受阻。
- **建議**:二擇一——(a)於 spec 註明「單一部署程序,L2 已含 component 粒度,L3 刻意併入」;或(b)為 `engine`(並發/checkpoint/circuit-breaker/投票內部)或 `backtest`(calibrate/screen 掃描)補一份 L3 以增實作明確度。屬格式符合度缺口,非實作阻塞,故列 Minor。

#### F-2 [Minor] 交付依賴未鎖版本;升級 runbook 無明確 rollback 步
- **位置**:ADR-002 / §10(Python/pandas/rich 未列最低版本);§9 runbook。
- **問題**:(a)銀行 Nexus 安裝環境下依賴未鎖最低版本,重現性風險;(b)§9 升級步驟無明確 rollback(12B 表現不佳時回退 E4B config:ctx_budget:4000、vision:false)——雖僅 config 改動,未白紙黑字。
- **建議**:於 ADR-002/§10 補 Python/pandas/rich 最低版本;§9 末補一行 rollback 步(改回 E4B config + preflight 重測)。

---

## 觀察 / 建議(非阻塞)

- **O-1 Phase 2.5 未觸發之邊界性**:本案為 AML/SAR 受監理金融情境(CLAUDE.md Phase 2.5 觸發條件 #2 之候選)。Coordinator 論據(內部離線工具、pattern 經人工審視才可能入產線、非直接綁定 >10K 產線)已記於 decisions.md,spec §3 亦正確載明「若未來 pattern 直接接入 FCCM 產線監控,spec 階段重新評估」。判定合理且再評估閘門已就位;此屬 Coordinator/Process 範疇,列為治理可見性提醒,非 spec 缺陷。
- **O-2 regulatory_mapping 加值項**:D5-r3 定案、使用者可否決、typologies.yaml 可抽換——建議實作前向使用者再確認態樣清單來源與否決權運作,避免 LLM 對回主管機關代碼的品質風險(ADR-008 Layer-C 已誠實揭示)。

---

## 統計表

| 嚴重度 | 件數 | 條目 |
|--------|------|------|
| Critical | 0 | — |
| Major | 2 | B-1(ADR-008 複合決策)、C-1(SRC-007 反向引用) |
| Minor | 6 | A-1、C-2、D-1、E-1、F-1、F-2 |
| 觀察/建議 | 2 | O-1、O-2 |

**放行判定**:修正 B-1、C-1 後核准進入 Phase 6 其餘審查與實作;Minor 依時間修補。
