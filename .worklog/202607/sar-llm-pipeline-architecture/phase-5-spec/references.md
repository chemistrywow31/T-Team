# References — Phase 5 Spec Authoring
# Task: sar-llm-pipeline-architecture · Date: 2026-07-25

本階段不新增外部來源;spec 為 Phase 1 收斂決策的正式化,所有技術主張沿用既有 registry。以引用取代內聯(rules/context-management.md)。

## 上游決策與發現(唯一輸入)
- `../phase-1-discovery/decisions.md` — D1–D11 含各修訂版(D1-r2/D4-r2/r3/r4/D5-r2/r3/D6-r2/D7–D11)。Spec 逐項對應正式化。
- `../phase-1-discovery/findings.md` — F1–F17。ADR 的 Context/Consequences/Layer 證明逐項引用。
- `../phase-1-discovery/references.md` — R1–R10 使用者諮詢原文與環境事實。

## 來源登錄(技術主張引用依據)
- `../phase-2-analysis/source-registry.yaml` — SRC-001~012。spec/ADR 中 `[SRC-NNN]` 皆指此檔。
  - SRC-001 llama-server 原生能力(--api-key/-np/OpenAI 相容/json_schema)→ ADR-001/004,Tech Radar。
  - SRC-005 PyInstaller EDR 誤判 → ADR-002,Tech Radar PyInstaller=Hold。
  - SRC-006 SAR 成效定義 → ADR-006/008,§1 目的。
  - SRC-007 txt 通道 + Nexus Python → ADR-002,Tech Radar stdlib。
  - SRC-009~011 Gemma 4 世代 → ADR-003,§9 runbook(SRC-011 為 UNVERIFIED community report)。
  - SRC-012 12B 檔案規格/VRAM 帳 → ADR-003,§9 runbook。

## 方法論來源(格式)
- `skills/adr-c4-authoring` — ADR Nygard 格式、C4 三層、Tech Radar ring 判定(Part 1-3)。
- Michael Nygard 2011(ADR)/ Simon Brown C4 — 格式 foundational,僅引方法非 benchmark。

## 無新參考聲明
本階段未進行新的外部查證。所有 spec 主張的證據鏈已於 Phase 1/2 建立;若審視發現主張缺源,應回溯上述 registry 而非本階段補源。
