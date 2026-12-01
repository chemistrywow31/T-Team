---
name: multi-dimensional-analysis
description: Assess a T-Team solution across six engineering dimensions while distinguishing idea origin from production evidence.
---

# Multi-dimensional analysis

Ground the assessment in objectives, current system, scale, budget, timeline, team capability, and relevant legal or security constraints. Evaluate the whole proposal and the components whose choice could change the recommendation:

1. Technical feasibility and unknowns.
2. Performance and scalability against stated targets.
3. Security, privacy, and compliance exposure.
4. Build and operating cost.
5. Maintainability and team fit.
6. Operational and business risk, including [failure modes](../failure-mode-analysis/SKILL.md).

Use a compact table with each dimension's finding, evidence, confidence, and mitigation or condition. State cross-dimension trade-offs and the overall recommendation: proceed, proceed with conditions, or reconsider. A low-confidence fact should trigger verification or a conditional decision, not an automatic ceremony.

Keep two labels separate when they add insight:

- **Knowledge origin 1/2/3:** established practice, current practice, or first-principles proposal. Explain why an emerging or novel approach is needed when an established one would meet the requirement.
- **Existence evidence A/B/C:** production evidence for individual components, for the combined orchestration pattern, or for the proposed cross-domain integration. Mark a first-of-kind integration as inference and name what must be validated. Do not infer B or C merely from strong A evidence.

These are axes for claims, not an automatic approval scale or a numeric deployment threshold. Apply them especially to agentic or unusual architectures, citing material external evidence through the [source registry](../source-registry-management/SKILL.md). Prefer a reversible, simpler solution when it meets the actual requirements.
