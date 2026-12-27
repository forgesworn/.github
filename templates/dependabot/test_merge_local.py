#!/usr/bin/env python3
"""Tests for merge-local.py, run against the real fragments.

Run: python3 templates/dependabot/test_merge_local.py
"""
import pathlib
import subprocess
import sys
import tempfile
import unittest

import yaml

HERE = pathlib.Path(__file__).resolve().parent

# The shape of heartwood-esp32: two entries for one ecosystem, each with its own
# `ignore` rules and the comment that says why.
TWO_CARGO = """\
version: 2
updates:
  - package-ecosystem: cargo
    directories:
      - "/common"
      - "/firmware"
    schedule:
      interval: weekly
    open-pull-requests-limit: 7
    # Held back: these move with the firmware.
    ignore:
      # Signs releases.
      - dependency-name: "ed25519-compact"
        versions: ["> 2.3.1"]
      - dependency-name: "sha2"
        versions: [">= 0.11"]
    # Not part of the rules above.
    groups:
      cargo-minor:
        update-types: ["patch", "minor"]

  # The compiler here is too old for sha2 0.11.1.
  - package-ecosystem: cargo
    directory: "/esp8266"
    schedule:
      interval: monthly
    ignore:
      - dependency-name: "sha2"
        versions: [">= 0.11.1"]

  - package-ecosystem: github-actions
    directory: "/"
    schedule:
      interval: monthly
"""


def sync(old, *ecosystems, flags=()):
    """Compose as propagate.sh does, then merge `old` in. Returns (exit code, text, output)."""
    def fragment(name):
        return (HERE / "fragments" / f"{name}.yml").read_text()

    composed = (fragment("header") + "".join(fragment(e) + "\n" for e in ecosystems)
                + fragment("github-actions"))
    with tempfile.TemporaryDirectory() as d:
        before, after = pathlib.Path(d, "before.yml"), pathlib.Path(d, "after.yml")
        before.write_text(old)
        after.write_text(composed)
        run = subprocess.run([sys.executable, *flags, HERE / "merge-local.py", before, after],
                             capture_output=True, text=True)
        return run.returncode, after.read_text(), run.stdout + run.stderr


def entries(text, ecosystem):
    return [u for u in yaml.safe_load(text)["updates"] if u["package-ecosystem"] == ecosystem]


class MergeLocal(unittest.TestCase):
    def test_every_entry_of_an_ecosystem_is_kept(self):
        code, text, _ = sync(TWO_CARGO, "cargo")
        self.assertEqual(code, 0)
        first, second = entries(text, "cargo")
        self.assertEqual(first["directories"], ["/common", "/firmware"])
        self.assertEqual(first["schedule"]["interval"], "weekly")
        self.assertEqual(first["open-pull-requests-limit"], 7)
        self.assertIn("rustcrypto", first["groups"])
        self.assertEqual(second, entries(TWO_CARGO, "cargo")[1])
        self.assertIn("  # The compiler here is too old for sha2 0.11.1.\n  - package-ecosystem: cargo\n", text)

    def test_own_ignore_rules_are_kept_with_their_comments(self):
        code, text, _ = sync(TWO_CARGO, "cargo")
        self.assertEqual(code, 0)
        self.assertEqual(entries(text, "cargo")[0]["ignore"], entries(TWO_CARGO, "cargo")[0]["ignore"])
        self.assertIn("    # Held back: these move with the firmware.\n    ignore:\n      # Signs releases.\n", text)
        self.assertNotIn("Not part of the rules above", text)

    def test_a_rule_lifted_from_the_template_goes(self):
        old = """\
version: 2
updates:
  - package-ecosystem: npm
    directory: "/"
    schedule:
      interval: weekly
    ignore:
      - dependency-name: "nostr-tools"
      - dependency-name: "lifted"
"""
        code, text, output = sync(old, "npm")
        self.assertEqual(code, 0)
        names = [r["dependency-name"] for r in entries(text, "npm")[0]["ignore"]]
        self.assertEqual(names, [r["dependency-name"] for r in entries(sync("", "npm")[1], "npm")[0]["ignore"]])
        self.assertIn("lifted", output)
        self.assertNotIn("nostr-tools", output)

    def test_an_ecosystem_without_a_fragment_is_kept(self):
        old = """\
version: 2
updates:
  # Base images are pinned by digest.
  - package-ecosystem: docker
    directory: "/"
    schedule:
      interval: weekly
  - package-ecosystem: github-actions
    directory: "/"
    schedule:
      interval: monthly"""
        code, text, _ = sync(old)
        self.assertEqual(code, 0)
        self.assertEqual(entries(text, "docker"), entries(old, "docker"))
        self.assertEqual(len(entries(text, "github-actions")), 1)
        self.assertIn("  # Base images are pinned by digest.\n  - package-ecosystem: docker\n", text)

    def test_refuses_what_it_cannot_carry_over(self):
        actions = 'version: 2\nupdates:\n  - package-ecosystem: github-actions\n    directory: "/"\n'
        for name, old in {
            "a setting the template lacks": actions + "    cooldown:\n      default-days: 7\n",
            "a top-level setting": actions + "registries:\n  own:\n    type: npm-registry\n",
            "rules laid out differently": actions + "    ignore:\n    - dependency-name: actions/checkout\n",
            "entries laid out differently": actions.replace("  - ", "- ").replace("    ", "  "),
            "invalid YAML": actions + "    groups: [\n",
        }.items():
            with self.subTest(name):
                code, _, output = sync(old)
                self.assertNotEqual(code, 0)
                self.assertTrue(output.strip())

    def test_refuses_without_pyyaml(self):
        self.assertNotEqual(sync(TWO_CARGO, "cargo", flags=["-S"])[0], 0)


if __name__ == "__main__":
    unittest.main()
