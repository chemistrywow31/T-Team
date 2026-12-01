#!/usr/bin/env python3
"""Resolve a T-Team dispatch against model capabilities; never launch a model.

The catalog is availability evidence, not a guarantee of account entitlement.
Pass --available-model for each model exposed by a more restrictive spawn tool.
This script uses only Python's standard library and makes no network calls.
"""

from __future__ import annotations

import argparse
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import sys

POLICY_PATH = Path(__file__).resolve().parents[1] / "model-routing.json"
TIER_ORDER = ("light", "standard", "frontier")
EFFORT_ORDER = ("low", "medium", "high", "xhigh", "max", "ultra")
TASK_KINDS = ("analysis", "research", "writing", "review", "mechanical", "coordination")
LEVELS = ("low", "medium", "high")


def normalize_catalog(data: dict) -> dict[str, set[str]]:
    """Read a Codex model cache or an exported model/list response.

    A bare API /v1/models listing lacks reasoning capabilities and is rejected.
    Hidden entries are not treated as available models. Onboarding NUX text is
    informational and is not evidence that a visible model is unavailable.
    """
    if not isinstance(data, dict):
        raise ValueError("Catalog must be a Codex models_cache or model/list object.")
    body = data.get("result", data)
    if not isinstance(body, dict):
        raise ValueError("Invalid catalog result object.")
    entries = body.get("models", body.get("data"))
    if not isinstance(entries, list):
        raise ValueError("Catalog needs a models or data list with reasoning capabilities.")
    if body.get("nextCursor") or body.get("next_cursor"):
        raise ValueError("Catalog is paginated; collect all model/list pages first.")
    result: dict[str, set[str]] = {}
    for item in entries:
        if not isinstance(item, dict):
            raise ValueError("Each catalog entry must be an object.")
        if item.get("visibility") in ("hide", "hidden") or item.get("hidden"):
            continue
        model_id = item.get("slug") or item.get("model") or item.get("id")
        levels = item.get("supported_reasoning_levels", item.get("supportedReasoningEfforts", []))
        if not isinstance(model_id, str) or not isinstance(levels, list):
            raise ValueError("Catalog entry needs an exact model ID and reasoning effort list.")
        supported = set()
        for level in levels:
            if isinstance(level, str):
                supported.add(level)
            elif isinstance(level, dict):
                value = level.get("effort", level.get("reasoningEffort"))
                if isinstance(value, str):
                    supported.add(value)
        if not supported:
            raise ValueError(f"No reasoning capabilities for {model_id}; use a Codex model catalog.")
        result[model_id] = supported
    return result


def select_route(
    policy: dict,
    *,
    role: str,
    catalog: dict[str, set[str]],
    task_kind: str | None = None,
    complexity: str = "low",
    risk: str = "low",
    uncertainty: str = "low",
    attempts: int = 0,
    model: str | None = None,
    effort: str | None = None,
    available_models: set[str] | None = None,
) -> dict:
    """Return a reproducible dispatch decision, or fail without guessing a model."""
    if role not in policy["roles"]:
        raise ValueError(f"Unknown role: {role}")
    if any(value not in LEVELS for value in (complexity, risk, uncertainty)):
        raise ValueError("Complexity, risk, and uncertainty must be low, medium, or high.")
    if isinstance(attempts, bool) or not isinstance(attempts, int) or attempts < 0:
        raise ValueError("Attempts must be the non-negative number of consecutive failed attempts.")
    if task_kind is not None and task_kind not in TASK_KINDS:
        raise ValueError(f"Unknown task kind: {task_kind}")
    if attempts >= policy["max_attempts"]:
        return {
            "action": "blocked", "role": role,
            "selection_reason": ["Attempt limit reached; summarize failures and change the scope, evidence, or approach before another dispatch."],
            "warnings": [],
        }

    role_policy = policy["roles"][role]
    task_kind = task_kind or role_policy["task_kind"]
    tier, wanted_effort = role_policy["tier"], role_policy["effort"]
    reasons = [f"Role default: {tier}/{wanted_effort}."]
    is_coordinator = role == policy["coordinator_role"] or task_kind == "coordination"
    high_need = any(value == "high" for value in (complexity, risk, uncertainty))
    medium_need = any(value == "medium" for value in (complexity, risk, uncertainty))
    if is_coordinator or high_need or attempts:
        tier, wanted_effort = "frontier", "xhigh" if attempts >= 2 else "high"
        if is_coordinator:
            reasons.append("Coordinator requires the configured frontier tier.")
        if high_need:
            reasons.append("High complexity, risk, or uncertainty requires frontier capability for this role.")
        if attempts:
            reasons.append(f"Escalated after {attempts} failed attempt(s); reuse evidence and revise the approach.")
    elif task_kind == "mechanical" and not medium_need:
        tier, wanted_effort = "light", "low"
        reasons.append("Bounded mechanical task with low complexity, risk, and uncertainty.")
    elif tier == "light" and (medium_need or task_kind != "mechanical"):
        tier, wanted_effort = "standard", "medium"
        reasons.append("Judgment or a less bounded task requires standard capability.")

    required_tier = tier
    minimum = TIER_ORDER.index(required_tier)
    allowed = set(catalog)
    if available_models is not None:
        allowed &= set(available_models)
    aliases = policy.get("aliases", {})
    if model is not None:
        requested = aliases.get(model, model)
        if requested is None:
            detail = policy.get("unresolved_models", {}).get(model, "No verified exact model ID.")
            raise ValueError(f"Unresolved model {model!r}: {detail}")
        if requested not in policy["models"]:
            raise ValueError(f"Unregistered model {requested!r}; verify its ID, tier, and efforts before adding it to model-routing.json.")
        requested_tier = policy["models"][requested]["tier"]
        if TIER_ORDER.index(requested_tier) < minimum:
            raise ValueError(f"{requested} is below this task's required {required_tier} tier.")
        candidates = [requested]
        reasons.append("Explicit verified model selection.")
    else:
        candidates = [candidate for level in TIER_ORDER[minimum:] for candidate in policy["tiers"][level]]

    wanted_effort = effort or wanted_effort
    if wanted_effort not in EFFORT_ORDER:
        raise ValueError(f"Unsupported effort {wanted_effort!r}; choose one of {', '.join(EFFORT_ORDER)}.")
    selected = None
    selected_effort = None
    for candidate in candidates:
        if candidate not in allowed:
            continue
        supported = set(policy["models"][candidate]["efforts"]) & set(catalog[candidate])
        # Never silently lower effort. An explicit request must be honored exactly.
        effort_choices = [wanted_effort] if effort else EFFORT_ORDER[EFFORT_ORDER.index(wanted_effort):]
        chosen = next((level for level in effort_choices if level in supported), None)
        if chosen:
            selected, selected_effort = candidate, chosen
            break
    if selected is None:
        raise ValueError(
            f"No available registered {required_tier}-or-higher model supports {wanted_effort}. "
            "Check the runtime model allowlist and refresh/export its Codex catalog; "
            "do not substitute a weaker model silently."
        )

    selected_tier = policy["models"][selected]["tier"]
    warnings = []
    if selected != candidates[0]:
        warnings.append(f"Using {selected}; preferred {candidates[0]} was unavailable or did not support the requested effort.")
    if selected_tier != required_tier:
        warnings.append(f"Using {selected_tier} because a compatible {required_tier} model was not selected; token cost may increase.")
    if selected_effort != wanted_effort:
        warnings.append(f"Raised unsupported default effort {wanted_effort} to {selected_effort}.")
    return {
        "action": "spawn", "role": role, "model": selected,
        "reasoning_effort": selected_effort, "fork_turns": "none",
        "required_tier": required_tier, "selected_tier": selected_tier,
        "task_kind": task_kind, "selection_reason": reasons, "warnings": warnings,
        "role_instructions": f".codex/t-team/agents/{role}.md",
        "soft_budget": {**policy["budgets"][selected_tier], "enforced": False},
    }


def catalog_warnings(data: dict) -> list[str]:
    fetched = data.get("fetched_at")
    if not fetched:
        return ["Catalog freshness is unknown; check it against the current runtime."]
    try:
        accessed = datetime.fromisoformat(fetched.replace("Z", "+00:00"))
        if accessed.tzinfo is None:
            raise ValueError("Missing timezone")
        age = (datetime.now(timezone.utc) - accessed).total_seconds()
    except (ValueError, TypeError, AttributeError):
        return ["Catalog timestamp is invalid; check it against the current runtime."]
    if age > 86400 or age < -300:
        return ["Catalog is older than 24 hours or its timestamp is in the future; verify current runtime access."]
    return []


def runtime_catalog(entries: list[str]) -> dict[str, set[str]]:
    """Use exact model IDs and efforts read from the current spawn schema."""
    result = {}
    for entry in entries:
        model_id, separator, levels = entry.partition(":")
        supported = set(levels.split(","))
        if not separator or not model_id or not supported <= set(EFFORT_ORDER):
            raise ValueError("--runtime-model requires MODEL:EFFORT[,EFFORT...] copied from the current spawn tool schema.")
        if model_id in result:
            raise ValueError(f"Duplicate runtime model: {model_id}")
        result[model_id] = supported
    return result


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--policy", type=Path, default=POLICY_PATH)
    parser.add_argument("--role", required=True)
    parser.add_argument("--task-kind", choices=TASK_KINDS)
    for flag in ("complexity", "risk", "uncertainty"):
        parser.add_argument(f"--{flag}", choices=LEVELS, default="low")
    parser.add_argument("--attempts", type=int, default=0, help="Consecutive failed attempts, not total tasks.")
    parser.add_argument("--model", help="Exact registered model ID or a verified alias.")
    parser.add_argument("--effort", choices=EFFORT_ORDER)
    source_group = parser.add_mutually_exclusive_group()
    source_group.add_argument("--catalog", type=Path, help="Codex models_cache.json or exported model/list result.")
    source_group.add_argument("--runtime-model", action="append", help="Repeat MODEL:EFFORT[,EFFORT...] from the current spawn schema; bypasses any CLI cache.")
    parser.add_argument("--available-model", action="append", help="Repeat for every exact ID exposed by the spawn tool; restricts catalog availability.")
    args = parser.parse_args(argv)
    try:
        policy = json.loads(args.policy.read_text())
        catalog_path = args.catalog or Path(os.environ.get("CODEX_HOME", str(Path.home() / ".codex"))) / "models_cache.json"
        if args.runtime_model:
            catalog = runtime_catalog(args.runtime_model)
            warnings = []
            source = "explicit current runtime models and efforts"
        elif catalog_path.exists():
            raw_catalog = json.loads(catalog_path.read_text())
            catalog = normalize_catalog(raw_catalog)
            warnings = catalog_warnings(raw_catalog)
            source = str(catalog_path)
        elif args.catalog is None and args.available_model:
            catalog = {name: set(policy["models"][name]["efforts"]) for name in args.available_model if name in policy["models"]}
            warnings = ["Using the explicit runtime model allowlist and registered efforts; confirm effort support in the exposed spawn schema."]
            source = "explicit runtime allowlist"
        else:
            raise ValueError(f"Model catalog not found: {catalog_path}. Supply --catalog or exact --available-model entries from the current spawn tool.")
        decision = select_route(
            policy, role=args.role, catalog=catalog, task_kind=args.task_kind,
            complexity=args.complexity, risk=args.risk, uncertainty=args.uncertainty,
            attempts=args.attempts, model=args.model, effort=args.effort,
            available_models=set(args.available_model) if args.available_model is not None else None,
        )
        decision["warnings"].extend(warnings)
        decision["catalog_source"] = source
        print(json.dumps(decision, ensure_ascii=False, indent=2))
        return 2 if decision["action"] == "blocked" else 0
    except (OSError, ValueError, KeyError, TypeError) as exc:
        print(json.dumps({"action": "error", "error": str(exc)}, ensure_ascii=False), file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
