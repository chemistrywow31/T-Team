# Pragmatism

Choose the simplest mature option that meets the stated requirements. Compare its present cost, failure modes, and migration path with more complex alternatives. Add microservices, queues, extra databases, orchestration frameworks, or custom infrastructure only for a demonstrated need. Design the complete bounded solution when affordable; split an unbounded program into complete, valuable increments.

For a proposed production AI architecture, distinguish deterministic automation, single-shot model use, a tool-using or retrieval agent, and multi-agent orchestration. Explain why the least complex viable level meets or fails the task. Estimate incremental value using cost, quality, revenue, or newly possible capability; account for engineering capacity, domain breadth, reliability, evaluation, and operations. Do not use a universal 15× ROI or fixed FTE threshold as a gate. If recommending multiple agents, specify ownership, coordination, tool and data boundaries, recovery, and evaluations appropriate to the risk. Retrieval is conditional on a knowledge access need, not a mandatory component.

These product architecture tests do not govern T-Team's own child-agent dispatch. Internal delegation is a cost and independence decision under `coordinator-mandate.md`.
