"""Behavioral checks for native model routing and critical role invariants."""

from __future__ import annotations

from contextlib import redirect_stderr, redirect_stdout
import importlib.util
import io
import json
import os
import tempfile
import tomllib
import unittest
from pathlib import Path
from unittest.mock import patch


ROOT = Path(__file__).resolve().parents[3]
TEAM = ROOT / ".codex/t-team"


class RoutingTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        path = TEAM / "scripts/route.py"
        spec = importlib.util.spec_from_file_location("t_team_route", path)
        if spec is None or spec.loader is None:
            raise RuntimeError(f"Cannot import {path}")
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        cls.route = module
        cls.policy = json.loads((TEAM / "model-routing.json").read_text(encoding="utf-8"))
        cls.catalog = {model_id: set(info["efforts"]) for model_id, info in cls.policy["models"].items()}

    def select(self, role: str, **kwargs: object) -> dict:
        return self.route.select_route(self.policy, role=role, catalog=self.catalog, **kwargs)

    def test_each_role_escalates_high_risk_to_frontier(self) -> None:
        for role in self.policy["roles"]:
            with self.subTest(role=role):
                result = self.select(role, risk="high")
                self.assertEqual(result["action"], "spawn")
                self.assertEqual(result["model"], "gpt-6-astra")
                self.assertEqual(result["role"], role)
                self.assertEqual(result["fork_turns"], "none")

    def test_high_complexity_and_uncertainty_escalate(self) -> None:
        for setting in ({"complexity": "high"}, {"uncertainty": "high"}):
            with self.subTest(setting=setting):
                result = self.select("spec-writer", **setting)
                self.assertEqual(result["model"], "gpt-6-astra")

    def test_routine_role_defaults(self) -> None:
        writer = self.select("spec-writer", task_kind="writing")
        self.assertEqual((writer["model"], writer["reasoning_effort"]), ("gpt-6-sol", "medium"))
        mechanical = self.select("process-reviewer", task_kind="mechanical")
        self.assertEqual((mechanical["model"], mechanical["reasoning_effort"]), ("gpt-6-luna", "low"))

    def test_coordinator_is_never_downgraded(self) -> None:
        result = self.select("solution-coordinator", task_kind="mechanical", complexity="low")
        self.assertEqual((result["model"], result["reasoning_effort"]), ("gpt-6-astra", "high"))

    def test_retries_escalate_then_block(self) -> None:
        first = self.select("spec-writer", attempts=1)
        second = self.select("spec-writer", attempts=2)
        stopped = self.select("spec-writer", attempts=3)
        self.assertEqual(first["model"], "gpt-6-astra")
        self.assertEqual((second["model"], second["reasoning_effort"]), ("gpt-6-astra", "xhigh"))
        self.assertEqual(stopped["action"], "blocked")

    def test_no_unsafe_downgrade_when_only_light_model_exists(self) -> None:
        with self.assertRaises(ValueError):
            self.route.select_route(
                self.policy,
                role="spec-writer",
                risk="high",
                catalog=self.catalog,
                available_models={"gpt-6-luna"},
            )

    def test_missing_standard_model_falls_upward(self) -> None:
        result = self.route.select_route(
            self.policy,
            role="spec-writer",
            catalog=self.catalog,
            available_models={"gpt-6-astra", "gpt-6-luna"},
        )
        self.assertEqual(result["model"], "gpt-6-astra")

    def test_older_same_tier_fallback_when_gpt6_absent(self) -> None:
        catalog = {
            "gpt-6-astra": {"high"},
            "gpt-5.6-sol": {"medium", "high"},
            "gpt-5.6-luna": {"low"},
        }
        writer = self.route.select_route(self.policy, role="spec-writer", catalog=catalog)
        process = self.route.select_route(self.policy, role="process-reviewer", catalog=catalog)
        self.assertEqual(writer["model"], "gpt-5.6-sol")
        self.assertEqual(process["model"], "gpt-5.6-luna")

    def test_runtime_model_cli_overrides_different_cli_cache(self) -> None:
        with tempfile.TemporaryDirectory() as cache_dir:
            cache_path = Path(cache_dir) / "models_cache.json"
            cache_path.write_text(json.dumps({"models": [{"slug": "gpt-6-astra", "supported_reasoning_levels": ["high"]}]}))
            output = io.StringIO()
            with patch.dict(os.environ, {"CODEX_HOME": cache_dir}), patch.object(
                self.route, "normalize_catalog", side_effect=AssertionError("CLI cache was consulted")
            ), redirect_stdout(output):
                status = self.route.main([
                    "--role", "process-reviewer", "--runtime-model", "gpt-6-luna:low,medium"
                ])
        self.assertEqual(status, 0)
        decision = json.loads(output.getvalue())
        self.assertEqual(decision["model"], "gpt-6-luna")
        self.assertEqual(decision["catalog_source"], "explicit current runtime models and efforts")

    def test_runtime_model_cli_refuses_high_risk_without_frontier(self) -> None:
        error = io.StringIO()
        with redirect_stderr(error):
            status = self.route.main([
                "--role", "spec-writer", "--risk", "high", "--runtime-model", "gpt-6-sol:medium,high"
            ])
        self.assertEqual(status, 2)
        self.assertEqual(json.loads(error.getvalue())["action"], "error")

    def test_rejects_unverified_alias_and_unsupported_effort(self) -> None:
        with self.assertRaises(ValueError):
            self.select("spec-writer", model="fable")
        with self.assertRaises(ValueError):
            self.select("process-reviewer", model="gpt-6-luna", effort="ultra")

    def test_live_allowlist_is_honored(self) -> None:
        result = self.route.select_route(
            self.policy,
            role="process-reviewer",
            catalog=self.catalog,
            available_models={"gpt-6-sol"},
        )
        self.assertEqual(result["model"], "gpt-6-sol")
        with self.assertRaises(ValueError):
            self.route.select_route(
                self.policy,
                role="process-reviewer",
                catalog=self.catalog,
                available_models={"made-up-model"},
            )

    def test_catalog_normalization_accepts_cache_and_model_list(self) -> None:
        cache = {
            "models": [
                {"slug": "gpt-6-astra", "availability_nux": {"message": "New model"}, "supported_reasoning_levels": [{"effort": "high"}, {"effort": "xhigh"}]},
                {"slug": "hidden-model", "hidden": True, "supported_reasoning_levels": ["high"]},
            ]
        }
        self.assertEqual(self.route.normalize_catalog(cache), {"gpt-6-astra": {"high", "xhigh"}})
        model_list = {"result": {"data": [{"id": "gpt-6-sol", "supportedReasoningEfforts": ["low", "medium"]}]}}
        self.assertEqual(self.route.normalize_catalog(model_list), {"gpt-6-sol": {"low", "medium"}})

    def test_catalog_rejects_missing_capabilities_and_incomplete_pages(self) -> None:
        with self.assertRaises(ValueError):
            self.route.normalize_catalog({"data": [{"id": "gpt-6-sol"}]})
        with self.assertRaises(ValueError):
            self.route.normalize_catalog({"result": {"data": [], "nextCursor": "next"}})

    def test_runtime_model_rejects_invalid_efforts_and_syntax(self) -> None:
        for entry in ("gpt-6-sol", "gpt-6-sol:", "gpt-6-sol:impossible", ":high"):
            with self.subTest(entry=entry), self.assertRaises(ValueError):
                self.route.runtime_catalog([entry])

    def test_route_rejects_negative_attempts_and_unknown_role(self) -> None:
        with self.assertRaises(ValueError):
            self.select("spec-writer", attempts=-1)
        with self.assertRaises(ValueError):
            self.select("spec-writre")

    def test_native_role_files_do_not_pin_models(self) -> None:
        for role in self.policy["roles"]:
            with self.subTest(role=role):
                path = ROOT / ".codex/agents" / f"{role}.toml"
                with path.open("rb") as stream:
                    config = tomllib.load(stream)
                self.assertNotIn("model", config)
                self.assertNotIn("model_reasoning_effort", config)


if __name__ == "__main__":
    unittest.main()
