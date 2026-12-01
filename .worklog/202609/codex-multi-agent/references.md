# Migration evidence — 2026-09-24

- SRC-001: [Codex subagents](https://developers.openai.com/codex/multi-agent), fetched 2026-09-24. Native `.codex/agents/*.toml` role discovery, model precedence, explicit delegation, and context costs. Role-file model settings override explicit spawn requests.
- SRC-002: [Codex configuration](https://learn.chatgpt.com/docs/config-file/config-reference), fetched 2026-09-24. Trusted project config, agent defaults, and concurrent child-thread cap. Provider and profile configuration have different scope.
- SRC-003: [Codex skills](https://developers.openai.com/codex/skills), fetched 2026-09-24. Repository `.agents/skills` discovery and progressive disclosure.
- SRC-004: [GPT-6 guide](https://developers.openai.com/api/docs/guides/latest-model), fetched 2026-09-24. Astra/Sol/Luna capability positioning and prompt adjustments for autonomy, delegation, scope, and proportionate testing. This is vendor guidance, not a T-Team benchmark.
- SRC-005: [Codex app-server](https://developers.openai.com/codex/app-server), fetched 2026-09-24, and local `codex app-server generate-json-schema`. Read-only initialization, effective `config/read`, and `skills/list` checks.
- LOCAL-001: `codex --version`: 0.156.1. Active collaboration schema exposes GPT-6 Astra, Sol, Luna, GPT-5.6 Sol, and GPT-5.6 Terra with explicit model/effort overrides on fresh forks.
- LOCAL-002: Codex CLI model cache initially included GPT-6 Sol/Luna; after a refresh it exposed GPT-6 Astra, GPT-5.6 Sol/Terra/Luna, and GPT-5.5. This demonstrates that catalogs can differ across clients and change during a session. Cache identifiers and account details were not copied into the repository.
- LOCAL-003: Neither inspected runtime provided a verified Fable coding model ID. Preserve the unresolved alias; do not infer an ID or map it to Astra.

Publication dates for live documentation are unknown; access date is not a publication date. Availability and pricing require fresh verification. No price or measured token-savings claim is made.
