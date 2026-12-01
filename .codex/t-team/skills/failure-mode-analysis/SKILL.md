---
name: failure-mode-analysis
description: Analyze operational and AI-specific failure scenarios, their detection, impact, mitigation, and recovery.
---

# Failure mode analysis

For each consequential component or boundary, identify its inputs, dependencies, owned state, and consumers. Consider unavailability, bad data, latency, security, and dependency failure. For each plausible scenario, record user or business impact, how it would be detected, approximate detection delay, blast radius, prevention or containment, and recovery. Prioritize by consequence and detectability; a silent security or quality defect can matter more than an obvious outage. Feed material risks into the [six-dimension analysis](../multi-dimensional-analysis/SKILL.md) and the architecture spec.

For AI or agentic systems, explicitly consider:

- Invalid tool calls or schema mismatches: validate arguments, measure failures, and give a bounded recovery path.
- Context loss or stale state: identify what critical information may disappear and verify the model has the state needed for the task.
- Retry loops or runaway tool use: cap attempts or resources and surface persistent failure.
- Silent semantic degradation: evaluate correctness and completeness on representative cases, sample production outcomes as warranted, and provide review or rollback paths.

Choose thresholds, validators, observability tools, and evaluation cadence from the system's risk and traffic. Avoid hard-coded vendor products, retry counts, token percentages, or sampling rates without local justification.
