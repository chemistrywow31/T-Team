---
name: reasoning-methodology
description: Verify consequential claims and structure difficult T-Team architecture or technology decisions without excessive reasoning rituals.
---

# Reasoning methodology

Use the lightest method that resolves the actual uncertainty:

- For a choice among options, state the decision criteria, compare viable candidates, and identify the trade-off that controls the result. Use [technology comparison](../technology-comparison/SKILL.md) when candidate evaluation is substantial.
- For exact numbers, versions, APIs, production cases, or citations, check the underlying source and whether it supports the specific claim. Correct mismatches and label vendor-only or otherwise unverified claims through the [source registry](../source-registry-management/SKILL.md).
- For an unexpected result or failed review, diagnose the concrete failure, revise, and verify the affected claim or artifact. Stop repeating an approach that produces no new evidence.
- For a high-impact design with plausible competing interpretations, seek a focused independent challenge through [adversarial debate](../adversarial-debate/SKILL.md).

Do not require Tree of Thoughts branching, repeated answer sampling, majority voting, hidden chain-of-thought disclosure, or a fixed number of reasoning passes. The user-facing record should contain the evidence, assumptions, decision, and remaining uncertainty needed to evaluate the result.
