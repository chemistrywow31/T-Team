---
name: ux-flow-design
description: Design implementable user journeys, recovery paths, and interaction states for a T-Team product specification.
---

# UX flow design

Start from the user's intended outcome and the requirements. Identify the main actors and tasks, including occasional but consequential tasks such as recovery or deletion. For each core journey, show the entry point, user actions, system feedback, completion state, and any decision that changes the path.

Use Mermaid flows or a compact table where they make the path easier to inspect. Keep common paths short, but do not force an arbitrary step limit; split a journey when it has a meaningful handoff. Show important error, permission, timeout, cancellation, and offline paths when relevant. Every recoverable error should tell the user what happened and offer a next action; explain any genuinely terminal state.

Define observable states such as empty, loading, ready, saving, success, and error only where they affect behavior. Specify what the user sees, what actions remain available, and whether entered data survives a failure. For high-impact actions, cover confirmation, undo, or reversal as appropriate. Reconcile the flow with the architecture and API spec so the promised feedback and recovery can actually be implemented.
