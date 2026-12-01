#!/usr/bin/env python3
"""Check the repository's native Codex team configuration without dependencies."""

from __future__ import annotations

import argparse
import json
import re
import sys
import tomllib
from pathlib import Path
from urllib.parse import unquote


ROOT = Path(__file__).resolve().parents[3]
ROLES = {
    "solution-coordinator",
    "requirements-analyst",
    "solution-analyst",
    "solution-advocate",
    "solution-skeptic",
    "ux-designer",
    "spec-writer",
    "spec-reviewer",
    "code-reviewer",
    "process-reviewer",
}
SKILLS = {
    "adr-c4-authoring",
    "ux-flow-design",
    "reasoning-methodology",
    "technology-comparison",
    "adversarial-debate",
    "source-registry-management",
    "failure-mode-analysis",
    "multi-dimensional-analysis",
}
EFFORTS = {"low", "medium", "high", "xhigh", "max", "ultra"}
CLAUDE_ONLY = re.compile(
    r"\bsubagent_type\b|\bTask tool\b|\bAgent tool\b|\bCLAUDE\.md\b|"
    r"\bdisable-model-invocation\b|\ballowed-tools\b|\bargument-hint\b|"
    r"^\s*(?:model:\s*opus|effort:\s*max|benefits-from:)",
    re.IGNORECASE | re.MULTILINE,
)
MARKDOWN_LINK = re.compile(r"\[[^\]]+\]\((<[^>]+>|[^)]+)\)")


def read_toml(path: Path, errors: list[str]) -> dict:
    try:
        with path.open("rb") as stream:
            result = tomllib.load(stream)
        if not isinstance(result, dict):
            raise ValueError("top level must be a table")
        return result
    except (OSError, ValueError, tomllib.TOMLDecodeError) as exc:
        errors.append(f"{path}: {exc}")
        return {}


def read_json(path: Path, errors: list[str]) -> dict:
    try:
        result = json.loads(path.read_text(encoding="utf-8"))
        if not isinstance(result, dict):
            raise ValueError("top level must be an object")
        return result
    except (OSError, ValueError) as exc:
        errors.append(f"{path}: {exc}")
        return {}


def check_skills(root: Path, errors: list[str]) -> None:
    locations = {"boss": root / ".agents/skills/boss/SKILL.md"}
    locations.update(
        {name: root / ".codex/t-team/skills" / name / "SKILL.md" for name in SKILLS}
    )
    actual = {p.parent.name for p in (root / ".codex/t-team/skills").glob("*/SKILL.md")}
    if actual != SKILLS:
        errors.append(f"on-demand skills: expected {sorted(SKILLS)}, found {sorted(actual)}")
    for name, path in sorted(locations.items()):
        try:
            lines = path.read_text(encoding="utf-8").splitlines()
        except OSError as exc:
            errors.append(f"{path}: {exc}")
            continue
        if not lines or lines[0] != "---":
            errors.append(f"{path}: missing frontmatter")
            continue
        try:
            end = lines.index("---", 1)
        except ValueError:
            errors.append(f"{path}: unterminated frontmatter")
            continue
        fields = {}
        for line in lines[1:end]:
            if ":" not in line:
                errors.append(f"{path}: invalid frontmatter line {line!r}")
                continue
            key, value = line.split(":", 1)
            fields[key.strip()] = value.strip().strip('"\'')
        if fields.get("name") != name:
            errors.append(f"{path}: name must be {name!r}")
        if not fields.get("description"):
            errors.append(f"{path}: missing description")
        if not re.fullmatch(r"[a-z0-9-]{1,63}", fields.get("name", "")):
            errors.append(f"{path}: invalid skill name")
        if set(fields) - {"name", "description"}:
            errors.append(f"{path}: unexpected frontmatter fields {sorted(set(fields) - {'name', 'description'})}")


def check_roles(root: Path, errors: list[str]) -> None:
    role_dir = root / ".codex/agents"
    actual = {p.stem for p in role_dir.glob("*.toml")}
    if actual != ROLES:
        errors.append(f"native roles: expected {sorted(ROLES)}, found {sorted(actual)}")
    for name in sorted(ROLES):
        role_path = role_dir / f"{name}.toml"
        role = read_toml(role_path, errors)
        for field in ("name", "description", "developer_instructions"):
            if not isinstance(role.get(field), str) or not role[field].strip():
                errors.append(f"{role_path}: missing native field {field}")
        if role.get("name") != name:
            errors.append(f"{role_path}: name must match filename")
        instruction = role.get("developer_instructions", "")
        if isinstance(instruction, str) and (match := CLAUDE_ONLY.search(instruction)):
            errors.append(f"{role_path}: Claude-specific native instruction {match.group(0)!r}")
        for field in ("model", "model_reasoning_effort"):
            if field in role:
                errors.append(f"{role_path}: {field} pins routing and overrides explicit spawn")
        agent_md = root / ".codex/t-team/agents" / f"{name}.md"
        if not agent_md.is_file():
            errors.append(f"{agent_md}: missing role instructions")


def check_models(root: Path, errors: list[str]) -> None:
    config_path = root / ".codex/config.toml"
    policy_path = root / ".codex/t-team/model-routing.json"
    config = read_toml(config_path, errors)
    policy = read_json(policy_path, errors)
    agents = config.get("agents", {})
    if not isinstance(agents, dict):
        errors.append(f"{config_path}: [agents] must be a table")
        agents = {}
    if agents.get("enabled") is not True:
        errors.append(f"{config_path}: [agents].enabled must be true")
    concurrency = agents.get("max_concurrent_threads_per_session")
    if type(concurrency) is not int or concurrency < 1:
        errors.append(f"{config_path}: max_concurrent_threads_per_session must be positive")

    models = policy.get("models", {})
    tiers = policy.get("tiers", {})
    roles = policy.get("roles", {})
    aliases = policy.get("aliases", {})
    if not all(isinstance(v, dict) for v in (models, tiers, roles, aliases)):
        errors.append(f"{policy_path}: models, tiers, roles, and aliases must be objects")
        return
    if set(tiers) != {"light", "standard", "frontier"}:
        errors.append(f"{policy_path}: tiers must be light, standard, and frontier")
    if set(roles) != ROLES:
        errors.append(f"{policy_path}: role set differs from native roles")
    for model_id, spec in models.items():
        if not isinstance(spec, dict) or spec.get("tier") not in tiers:
            errors.append(f"{policy_path}: invalid tier for model {model_id}")
            continue
        efforts = spec.get("efforts")
        if not isinstance(efforts, list) or not efforts or set(efforts) - EFFORTS:
            errors.append(f"{policy_path}: invalid efforts for model {model_id}")
    for tier, identifiers in tiers.items():
        if not isinstance(identifiers, list) or not identifiers:
            errors.append(f"{policy_path}: tier {tier} needs model ids")
            continue
        for model_id in identifiers:
            if model_id not in models or models[model_id].get("tier") != tier:
                errors.append(f"{policy_path}: tier {tier} references invalid model {model_id}")
    for alias, model_id in aliases.items():
        if model_id is not None and model_id not in models:
            errors.append(f"{policy_path}: alias {alias} references unknown model {model_id}")
    if type(policy.get("max_attempts")) is not int or policy["max_attempts"] < 1:
        errors.append(f"{policy_path}: max_attempts must be positive")
    budgets = policy.get("budgets", {})
    if not isinstance(budgets, dict) or set(budgets) != set(tiers):
        errors.append(f"{policy_path}: budgets must cover every model tier")
    else:
        for tier, budget in budgets.items():
            if not isinstance(budget, dict) or any(
                not isinstance(budget.get(key), int) or budget[key] <= 0
                for key in ("task_packet_target_tokens", "return_summary_target_tokens")
            ):
                errors.append(f"{policy_path}: invalid soft budget for {tier}")
    for name, spec in roles.items():
        if not isinstance(spec, dict):
            errors.append(f"{policy_path}: invalid role {name}")
            continue
        tier, effort = spec.get("tier"), spec.get("effort")
        if tier not in tiers or effort not in EFFORTS:
            errors.append(f"{policy_path}: invalid route for {name}")
        elif not any(effort in models.get(m, {}).get("efforts", []) for m in tiers[tier]):
            errors.append(f"{policy_path}: no {tier} model supports {effort} for {name}")
        if not isinstance(spec.get("task_kind"), str) or not spec["task_kind"]:
            errors.append(f"{policy_path}: missing task_kind for {name}")

    coord = policy.get("coordinator_role")
    if coord != "solution-coordinator":
        errors.append(f"{policy_path}: coordinator_role must be solution-coordinator")
    # Tier order is configurable so a newly verified frontier model can become
    # the coordinator without pretending that it is an alias for Astra.
    def preferred(tier: str) -> str | None:
        candidates = tiers.get(tier)
        return candidates[0] if isinstance(candidates, list) and candidates else None

    expected = (
        ("coordinator", config.get("model"), config.get("model_reasoning_effort"), preferred("frontier"), "high"),
        ("fallback", agents.get("default_subagent_model"), agents.get("default_subagent_reasoning_effort"), preferred("standard"), "medium"),
    )
    for label, model_id, effort, expected_id, expected_effort in expected:
        if model_id != expected_id or effort != expected_effort:
            errors.append(f"{config_path}: {label} must match routing registry ({expected_id}, {expected_effort})")
        if model_id not in models or effort not in models.get(model_id, {}).get("efforts", []):
            errors.append(f"{config_path}: {label} model/effort unsupported by registry")
    coord_spec = roles.get(coord, {})
    if isinstance(coord_spec, dict) and (coord_spec.get("tier"), coord_spec.get("effort")) != ("frontier", "high"):
        errors.append(f"{policy_path}: coordinator route must be frontier/high")


def check_markdown(root: Path, errors: list[str]) -> None:
    docs = [root / ".agents/skills/boss/SKILL.md"]
    docs.extend((root / ".codex/t-team").rglob("*.md"))
    for path in docs:
        try:
            body = path.read_text(encoding="utf-8")
        except OSError as exc:
            errors.append(f"{path}: {exc}")
            continue
        match = CLAUDE_ONLY.search(body)
        if match:
            errors.append(f"{path}: Claude-specific native instruction {match.group(0)!r}")
        for match in MARKDOWN_LINK.finditer(body):
            target = unquote(match.group(1).strip("<>"))
            if target.startswith(("http:", "https:", "mailto:", "#", "/")):
                continue
            filename = target.split("#", 1)[0]
            if filename and not (path.parent / filename).exists():
                errors.append(f"{path}: broken local link {target}")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=ROOT, help="repository root (default: derived from this script)")
    args = parser.parse_args()
    root = args.root.resolve()
    errors: list[str] = []
    check_skills(root, errors)
    check_roles(root, errors)
    check_models(root, errors)
    check_markdown(root, errors)
    if errors:
        for error in errors:
            print(f"ERROR: {error}", file=sys.stderr)
        print(f"Validation failed: {len(errors)} issue(s)", file=sys.stderr)
        return 1
    print("Native Codex T-Team validation passed (10 roles, 9 skills, routing and links).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
