# Findings and verification

The original README claimed a native Codex entry and runtime, but the tracked
repository contained only Claude agents, rules, and skills. Its coordinator
preloaded all roles/rules, enforced repeated user phase approvals, and fixed
judgment-bearing roles to Opus/max. These settings could not implement native
Codex model-aware dispatch.

The migration provides an AGENTS entry, one discovered boss skill, eight
on-demand methodologies, ten native role configurations, ten role guides,
eight rules, a capability-checked route planner, and validation. Legacy Claude
files and pre-existing untracked tools/worklogs were not edited.

Verification completed:

- Native structural validator passes: role TOML, config, registry, skills, and local links.
- 17 behavioral tests pass: every role escalates on high risk; routine defaults; complexity/uncertainty; retries; refusal to downgrade; actual runtime allowlists; unsupported Fable/efforts; catalog pagination; NUX onboarding; authoritative runtime catalog over a conflicting CLI cache; older same-tier availability fallbacks.
- All nine skills pass the skill-creator `quick_validate.py` validator, using transient `uv --with pyyaml` after the system Python lacked PyYAML.
- `codex app-server --stdio --strict-config` initialized successfully. Its actual `config/read` resolved project model `gpt-6-astra`, effort `high`, enabled agents, default child `gpt-6-sol`/`medium`, cap three, and an active project layer. No global trust edit was needed.
- Native `skills/list` discovered the repository boss skill as enabled with no project skill errors.
- Local routing smoke checks: CLI bounded process check selected GPT-5.6 Luna/low with an explicit fallback warning; high-risk writing selected Astra/high; current app catalog selected GPT-6 Luna/low; unresolved Fable returned a clear error.
- Independent Astra review and a hypothetical payment-architecture consultation found appropriate risk escalation and ownership boundaries. Its catalog mismatch finding was fixed and reviewed again.
- `git diff --check` passes.

The real implementation work was delegated to Sol for roles/skills/docs/tests,
Astra for consequential review, and Luna for the small language sidecar. This
was actual model-specific delegation in the current session. It was not an
end-to-end benchmark of the newly installed native role discovery/spawn path.
Actual consultation quality, billed token savings, and hosted runtimes remain
unmeasured; the validator and planner do not claim to prove them.
