# T-Team native runtime setup

Updated 2026-10-22. Shared authority is current Codex v3.0 in `AGENTS.md`,
`.codex/t-team/` and `.agents/skills/boss/SKILL.md`. Claude and Grok are native
projections; `.codex/docs/format-mapping.manifest.yaml` records exact mappings.

## Launch and selection

Open a new CLI session at `/Users/wow/wrk/sp/T-Team`:

```sh
cd /Users/wow/wrk/sp/T-Team
codex -m gpt-6-astra '用 T-Team 評估：{你的技術問題}'
# Or launch separately:
claude
# In Claude: /boss 評估：{你的技術問題}
# Or launch separately:
grok
# In Grok: 用 T-Team 評估：{你的技術問題}
```

Use one main-session coordinator per consultation. Run different CLIs in separate
sessions with disjoint owned paths; never have two coordinators write the same
artifact. Project config only takes effect when loaded; it cannot switch an
already running root session. Preserve each user's existing settings and auth.

## Supported native surfaces

| Runtime | Native registration and retained controls | Limits |
|---|---|---|
| Codex | Ten documented native standalone `.codex/agents/*.toml` definitions; project `.codex/config.toml` loaded in the independent probe | Root `gpt-6-astra/high`, fallback `gpt-6-sol/medium`, three spawned children; TOMLs deliberately omit model/effort/sandbox pins |
| Claude Code | Ten `.claude/agents/**/*.md` definitions and nine `.claude/skills/` entries | Existing Opus/effort/tool/skill settings retained; coordinator `max`, UX/writer `high`, other roles `xhigh`; root model stays host-selected |
| Grok | Nine flat `.grok/agents/*.md` native specialists | Parent model inheritance, no adapter pins, root-only spawning/depth one, three-child policy subject to host capacity |

[Official OpenAI documentation](https://learn.chatgpt.com/docs/agent-configuration/subagents#custom-agents)
defines project custom agents as standalone `.codex/agents/*.toml` files with
`name`, `description` and `developer_instructions`. All ten retained T-Team files
satisfy that schema. This documented standalone layout does not require duplicate
per-role registrations in project config. Schema support, project-config loading
and live roster activation are separate checks; the latter remains UNVERIFIED.

Codex retains its dynamic `.codex/t-team/model-routing.json`, `route.py` and live
catalog checks. Claude/Grok do not run that router for model selection. Existing
Codex and Claude coordinator definitions are blueprints, never child coordinators.
Grok compatibility can additionally list `Solution Coordinator` from the Claude
root agent file; it is explicitly non-dispatchable. Use only the nine native
specialist IDs in `.grok/runtime.md` for Grok child dispatch.

The installed assessment versions are Codex 0.163.0, Claude Code 2.1.290 and Grok
1.0.62. Recheck the local version when deploying elsewhere. No new Grok config,
GROK.md, role model/effort pin or invented project agent-registration table exists.
The native Grok lifecycle uses `spawn_subagent`, `get_command_or_subagent_output`,
`wait_commands_or_subagents` and `kill_command_or_subagent` as exposed by that
runtime; helper requests return to root. Do not copy Codex API parameters.

## Focused static and native checks

Python 3.11+ is required for `tomllib`; this machine's default `python3` may be
3.9. Select a suitable interpreter explicitly:

```sh
/Users/wow/.pyenv/versions/3.13.14/bin/python3 -B .codex/t-team/scripts/validate.py
/Users/wow/.pyenv/versions/3.13.14/bin/python3 -B -m unittest discover -s .codex/t-team/tests -v
```

The preserved baseline is ten roles, nine skills and 17 routing tests. Also parse
all native YAML/TOML, resolve mapped paths, compare retained input hashes, verify
Claude model/effort/tools/skills metadata and inspect every new Grok name/source.
The default Python failure is an interpreter prerequisite, not a routing defect.

For credential-free Grok discovery, use process-local trust and a disposable
HOME/GROK_HOME. This does not change the user's trust store or run a model turn:

```sh
t_team_probe_home=$(mktemp -d)
env -i PATH=/usr/bin:/bin HOME="$t_team_probe_home" GROK_HOME="$t_team_probe_home"   TERM=xterm-256color /Users/wow/.grok/bin/grok --trust   --cwd /Users/wow/wrk/sp/T-Team inspect --json
# Remove only this disposable directory when finished.
```

Require nine project agents whose exact source paths are
`/Users/wow/wrk/sp/T-Team/.grok/agents/<id>.md` and whose names match the bridge.
Require both root entries and five Claude rules in `projectInstructions`;
case-insensitive filesystems may report `Agents.md`/`Claude.md` aliases. Check
file identity rather than spelling alone. Record compatibility entries separately.
Native inspect confirms registration and instruction discovery, not a model turn,
effective tool permissions or operating-system isolation. The adapters inherit
tools; even an explicit shell allowlist would not be a read-only filesystem sandbox.

**Observed Codex project-config load: PASS.** The independent Codex 0.163.0
`app-server --strict-config --listen stdio://` probe completed `initialize`,
`initialized` and `config/read` for this exact cwd, exited 0 with empty stderr,
and returned the T-Team project layer: root `gpt-6-astra/high`, fallback
`gpt-6-sol/medium`, and three spawned children. The probe used a disposable
`CODEX_HOME` with temporary trust; it made no model/auth calls or normal user-home
changes. See the [config/read evidence](../../A-Team/.worklog/202610/grok-fleet-compatibility/phase-4-review/native-preflight-t-ctbc-t-codex-config-read.json)
and [standalone-layout evidence](../../A-Team/.worklog/202610/grok-fleet-compatibility/phase-4-review/t-standalone-evidence.md).

The response contains no explicit per-role registry entries. `config/read`
reports configuration layering, not the standalone loader's live agent roster;
that absence is neither a configuration failure nor proof of role activation.
Live Codex roster activation and child dispatch remain UNVERIFIED. Retain the
existing standalone files and project settings without duplicate registrations.

To repeat this model-free check, use a disposable `CODEX_HOME`, temporary trust
for this workspace, the strict app-server command above and the full JSON-RPC
exchange. Confirm the returned project layer and selected settings. EOF or a
successful process exit alone does not prove loading. Never change normal home
trust/auth or infer model access from this probe.
`claude agents` manages background sessions; it is not a project-roster validator.

## Acceptance evidence and remaining limits

Generation evidence, preimages, native inspect, final checks and all 42 postimage
hashes are persisted in the A-Team maintenance workspace at
`.worklog/202610/grok-fleet-compatibility/phase-3-generation/t_team*`.
The full setup document is included in that producer freeze. Independent artifact
review and runtime preflight inspect the frozen target read-only; any correction
reopens only affected files and dependent mapping/parity criteria.

Authenticated model access, live Codex roster activation, live child dispatch,
effective permissions and complete
consultation outcomes remain UNVERIFIED until observed in an authorized session.
No measured token/cost savings are claimed. Native static discovery and the routing
tests must not be presented as proof of these live properties.

## Guarded task-family rollback

Restore only the exact 42 task-owned paths using the saved current-byte preimages,
including originally dirty/untracked files. Before restoring an existing file or
removing a task-created file, require its bytes and mode to match the frozen task
postimage; stop for any intervening edit. Restore original modes and leave every
unowned file intact. Never use a whole-root reset/checkout/clean. Keep the mapping,
root entries and derived runtime family coherent during rollback. The maintenance
worklog contains `t_team-rollback.py`; its default mode only previews this check.

Generated by A-Team on 2026-10-22 — T-Team Codex v3.0 shared authority; native runtime compatibility.
