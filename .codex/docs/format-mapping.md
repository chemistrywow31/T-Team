# T-Team native runtime mapping

The user selected current Codex v3.0 on 2026-10-22. `AGENTS.md`, `.codex/t-team/`
shared contracts and `.agents/skills/boss/SKILL.md` are canonical. Claude and Grok
are derived native surfaces. The machine manifest is
`format-mapping.manifest.yaml` in this directory (JSON is valid YAML).

Canonical entry/bridge edits precede these mappings and projection regeneration.
Edit the declared source first, then regenerate only mapped affected projections
under one owner. Preserve native runtime inputs and existing dirty working bytes.

## Exact source relations

| Canonical source | Native/derived targets | Adaptation |
|---|---|---|
| `AGENTS.md` | `CLAUDE.md`, `README.md` | shared-entry-and-usage |
| `.codex/t-team/runtime-compatibility.md` | `.claude/t-team-runtime.md`, `.grok/runtime.md`, `docs/RUNTIME-SETUP.md` | native-runtime-adaptation |
| `.codex/t-team/agents/solution-coordinator.md` | `.codex/agents/solution-coordinator.toml`, `.claude/agents/solution-coordinator.md` | role-bootstrap |
| `.codex/t-team/agents/requirements-analyst.md` | `.codex/agents/requirements-analyst.toml`, `.claude/agents/discovery/requirements-analyst.md`, `.grok/agents/requirements-analyst.md` | role-bootstrap |
| `.codex/t-team/agents/solution-analyst.md` | `.codex/agents/solution-analyst.toml`, `.claude/agents/analysis/solution-analyst.md`, `.grok/agents/solution-analyst.md` | role-bootstrap |
| `.codex/t-team/agents/solution-advocate.md` | `.codex/agents/solution-advocate.toml`, `.claude/agents/analysis/solution-advocate.md`, `.grok/agents/solution-advocate.md` | role-bootstrap |
| `.codex/t-team/agents/solution-skeptic.md` | `.codex/agents/solution-skeptic.toml`, `.claude/agents/analysis/solution-skeptic.md`, `.grok/agents/solution-skeptic.md` | role-bootstrap |
| `.codex/t-team/agents/ux-designer.md` | `.codex/agents/ux-designer.toml`, `.claude/agents/design/ux-designer.md`, `.grok/agents/ux-designer.md` | role-bootstrap |
| `.codex/t-team/agents/spec-writer.md` | `.codex/agents/spec-writer.toml`, `.claude/agents/generation/spec-writer.md`, `.grok/agents/spec-writer.md` | role-bootstrap |
| `.codex/t-team/agents/spec-reviewer.md` | `.codex/agents/spec-reviewer.toml`, `.claude/agents/review/spec-reviewer.md`, `.grok/agents/spec-reviewer.md` | role-bootstrap |
| `.codex/t-team/agents/code-reviewer.md` | `.codex/agents/code-reviewer.toml`, `.claude/agents/review/code-reviewer.md`, `.grok/agents/code-reviewer.md` | role-bootstrap |
| `.codex/t-team/agents/process-reviewer.md` | `.codex/agents/process-reviewer.toml`, `.claude/agents/review/process-reviewer.md`, `.grok/agents/process-reviewer.md` | role-bootstrap |
| `.codex/t-team/rules/context-management.md` | `.claude/rules/context-management.md` | shared-rule-adapter |
| `.codex/t-team/rules/evidence-standards.md` | `.claude/rules/evidence-standards.md` | shared-rule-adapter |
| `.codex/t-team/rules/interactive-discussion.md` | `.claude/rules/interactive-discussion.md` | shared-rule-adapter |
| `.codex/t-team/rules/pragmatism.md` | `.claude/rules/pragmatism.md` | shared-rule-adapter |
| `.codex/t-team/rules/worklog.md` | `.claude/rules/worklog.md` | shared-rule-adapter |
| `.codex/t-team/skills/adr-c4-authoring/SKILL.md` | `.claude/skills/adr-c4-authoring/SKILL.md` | on-demand-methodology |
| `.codex/t-team/skills/adversarial-debate/SKILL.md` | `.claude/skills/adversarial-debate/SKILL.md` | on-demand-methodology |
| `.codex/t-team/skills/failure-mode-analysis/SKILL.md` | `.claude/skills/failure-mode-analysis/SKILL.md` | on-demand-methodology |
| `.codex/t-team/skills/multi-dimensional-analysis/SKILL.md` | `.claude/skills/multi-dimensional-analysis/SKILL.md` | on-demand-methodology |
| `.codex/t-team/skills/reasoning-methodology/SKILL.md` | `.claude/skills/reasoning-methodology/SKILL.md` | on-demand-methodology |
| `.codex/t-team/skills/source-registry-management/SKILL.md` | `.claude/skills/source-registry-management/SKILL.md` | on-demand-methodology |
| `.codex/t-team/skills/technology-comparison/SKILL.md` | `.claude/skills/technology-comparison/SKILL.md` | on-demand-methodology |
| `.codex/t-team/skills/ux-flow-design/SKILL.md` | `.claude/skills/ux-flow-design/SKILL.md` | on-demand-methodology |
| `.agents/skills/boss/SKILL.md` | `.claude/skills/boss/SKILL.md` | main-session-entry |

The machine manifest separately inventories the other shared rules and Codex-only routing rule, native
routing/config/scripts/tests, every retained input hash and all 42 owned paths.
The coordinator-mandate and anti-sycophancy rules are direct on-demand inputs;
model-routing is Codex-only. No copied Grok skill family or agent-registration
TOML exists. Both mapping files describe this relation rather than a new authority.

## Exact native identities

| Canonical/Codex ID | Claude native name and source | Grok native name and source |
|---|---|---|
| `solution-coordinator` | `Solution Coordinator` — `.claude/agents/solution-coordinator.md` | Main session only; no Grok child |
| `requirements-analyst` | `Requirements Analyst` — `.claude/agents/discovery/requirements-analyst.md` | `requirements-analyst` — `.grok/agents/requirements-analyst.md` |
| `solution-analyst` | `Solution Analyst` — `.claude/agents/analysis/solution-analyst.md` | `solution-analyst` — `.grok/agents/solution-analyst.md` |
| `solution-advocate` | `Solution Advocate` — `.claude/agents/analysis/solution-advocate.md` | `solution-advocate` — `.grok/agents/solution-advocate.md` |
| `solution-skeptic` | `Solution Skeptic` — `.claude/agents/analysis/solution-skeptic.md` | `solution-skeptic` — `.grok/agents/solution-skeptic.md` |
| `ux-designer` | `UX Designer` — `.claude/agents/design/ux-designer.md` | `ux-designer` — `.grok/agents/ux-designer.md` |
| `spec-writer` | `Spec Writer` — `.claude/agents/generation/spec-writer.md` | `spec-writer` — `.grok/agents/spec-writer.md` |
| `spec-reviewer` | `Spec Reviewer` — `.claude/agents/review/spec-reviewer.md` | `spec-reviewer` — `.grok/agents/spec-reviewer.md` |
| `code-reviewer` | `Code Reviewer` — `.claude/agents/review/code-reviewer.md` | `code-reviewer` — `.grok/agents/code-reviewer.md` |
| `process-reviewer` | `Process Reviewer` — `.claude/agents/review/process-reviewer.md` | `process-reviewer` — `.grok/agents/process-reviewer.md` |

Use the selected native name; never assume a display name equals a router role ID.
The retained coordinator names are lookup blueprints only, not child targets.

## Native metadata and lifecycle

Codex keeps ten native standalone TOML definitions in `.codex/agents/`, matching
[documented custom-agent support](https://learn.chatgpt.com/docs/agent-configuration/subagents#custom-agents).
No migration to root `agents/` or added registry table is needed. Every TOML name matches its
filename and its canonical role; model/effort/sandbox absence remains unchanged.
The project retains Astra/high root, Sol/medium fallback and three children;
JSON routing v3.0 and runtime catalog resolution remain authoritative in Codex.

Claude retains ten native role definitions, all existing Opus/model, effort,
tools and skills metadata; coordinator effort `max`, UX/spec-writer `high`,
others `xhigh`. Descriptions and bodies follow v3.0, including the five auto-loaded
rules and nine skills. `/boss` adopts the coordinator in the main session.
Existing Claude settings remain untouched. Names stay as their original title
case values; Grok uses the kebab-case canonical specialist IDs.

Grok has exactly nine native specialists at `.grok/agents/<id>.md`, with no model,
effort or tools override. The native adapters load one canonical role and required
rules/methods. Grok's depth-one lifecycle returns helper requests to root. The
compatibility-discovered `Solution Coordinator` remains explicitly non-dispatchable;
it is not an additional coordinator or native specialist. Claude/Codex metadata
is never treated as Grok model routing, permission enforcement or lifecycle API.

## Activation and conversion limits

Independent Codex 0.163.0 strict app-server initialize/config-read evidence
confirms the project layer, root/fallback settings and three-child capacity.
The empty explicit per-role registry is not a failure of standalone definitions;
this endpoint does not prove their live roster activation. Live roster activation,
authenticated model access and child dispatch remain UNVERIFIED. Evidence paths
and the documented schema are linked from `docs/RUNTIME-SETUP.md`.

Static artifacts and native discovery are distinct from authenticated model
execution. `docs/RUNTIME-SETUP.md` records supported launch/check procedures and
unverified live behavior. Both recognized root instruction files and five Claude
rules are intentionally compatible when Grok loads them together.

For future conversion, retain the shared source, native metadata and exact mapping;
never reverse-merge an adapter's runtime restrictions into shared domain policy.
Keep each CLI in a separate session and give writers disjoint files. Guarded
rollback uses current preimages and matching task postimages, never a whole-root
Git reset or cleanup.

Generated by A-Team on 2026-10-22 — T-Team Codex v3.0 shared authority; native runtime compatibility.
