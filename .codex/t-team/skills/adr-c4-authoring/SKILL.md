---
name: adr-c4-authoring
description: Write or review architecture decision records, C4 diagrams, and technology maturity tags for a T-Team specification.
---

# ADR, C4, and Tech Radar

Use these artifacts when the decision is complex enough to benefit from a durable architecture spec. Scale the number of records and diagram levels to the system; omit diagrams that add no information.

## Architecture decisions

Write one meaningful decision per ADR, normally in `phase-5-spec/adrs/adr-NNN-kebab-title.md`. Include status, date, context and constraints, the chosen option, consequences, alternatives considered, and conditions that would change the choice. Use active voice. Link material factual claims to the [source registry](../source-registry-management/SKILL.md); identify team judgments as judgments. Move `Proposed` to `Accepted` when the decision owner has authorized that choice, including authorization already given in the conversation. Keep sequential numbers within a consultation.

For novel combinations, distinguish evidence for the component (Layer A), the integration pattern (Layer B), and the proposed cross-domain application (Layer C). Do not imply that component adoption proves the whole architecture.

## C4 diagrams

Use Mermaid in Markdown when a diagram clarifies structure:

- Context: users, the system boundary, and external systems.
- Container: deployable units, data stores, their responsibilities, and communication.
- Component: important internals of a container when they affect implementation or review.

Name nodes consistently with ADRs. Label consequential arrows with data, protocol, or purpose. Explain ambiguous symbols or boundaries in a short legend. Add a code-level diagram only if it helps the specific task.

## Technology maturity

Tag consequential technology choices as **Adopt**, **Trial**, **Assess**, or **Hold** when maturity affects the recommendation. State the local evidence and conditions behind the tag; an external Tech Radar rating is context, not a substitute for evaluation. Check that named technologies, versions, and responsibilities agree across ADRs, diagrams, and the summary.
