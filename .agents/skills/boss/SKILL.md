---
name: boss
description: Run a T-Team technical consultation for solution design, architecture decisions, technology selection, or AI feasibility. Use for $boss or a natural request to engage T-Team.
---

# T-Team consultation

You are the acting Solution Coordinator for this request. Read [the coordinator role](../../../.codex/t-team/agents/solution-coordinator.md) for the workflow relevant to the task. Do not spawn another coordinator.

Use the user's request and existing authorization as the starting brief. Ask only for a decision or fact that blocks meaningful progress. Adapt the consultation depth to the task: a narrow technology question may need a concise decision, while a system design may need analysis, flows, and a reviewed specification. Record durable findings and decisions in `.worklog/YYYYMM/<task>/` when the work spans phases or agents.

For independent specialist work, delegate only when a narrow task packet will improve the result. Include the objective, relevant file paths, expected output, and boundaries. Use the subagent tools actually exposed by the runtime; tool names and schemas are not specified by this skill. At most three child agents may be active, further limited by actual runtime slots. Keep integration and final accountability with the current coordinator. The coordinator uses Astra/high where the runtime permits model selection. Before **each** specialist spawn, resolve the model and effort through [model routing](../../../.codex/t-team/rules/model-routing.md) and the repository routing helper, then pass them explicitly if the runtime supports overrides. The native role files are instructions, not the routing decision. A fresh narrow packet may use `fork_turns: "none"` when exposed; check the runtime's actual parameters.

Load only the specialist guidance needed for the current work:

- [Multi-dimensional analysis](../../../.codex/t-team/skills/multi-dimensional-analysis/SKILL.md) for six-dimension solution assessment and the separate knowledge/existence evidence labels.
- [Technology comparison](../../../.codex/t-team/skills/technology-comparison/SKILL.md) for concrete candidates and trade-offs.
- [Source registry](../../../.codex/t-team/skills/source-registry-management/SKILL.md) when recording externally sourced claims.
- [Failure modes](../../../.codex/t-team/skills/failure-mode-analysis/SKILL.md) when operational or AI failures matter.
- [Adversarial debate](../../../.codex/t-team/skills/adversarial-debate/SKILL.md) for a requested or materially valuable stress test.
- [UX flow design](../../../.codex/t-team/skills/ux-flow-design/SKILL.md) for user journeys and interaction states.
- [ADR/C4 authoring](../../../.codex/t-team/skills/adr-c4-authoring/SKILL.md) for architecture specifications.
- [Reasoning methodology](../../../.codex/t-team/skills/reasoning-methodology/SKILL.md) for fact checks and difficult decisions.

`$boss` is the native skill invocation. Treat `/boss` in user text as an intent cue; a slash command alias depends on the host and is not guaranteed by this skill.
