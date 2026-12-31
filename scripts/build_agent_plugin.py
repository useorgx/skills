#!/usr/bin/env python3
"""Copy the chosen skills into the OrgX plugin, or check that the copies match.

`integrations/orgx` is OrgX as one Agent Plugins package (https://agent-plugins.org).
Its manifest, its connection and the `orgx-memory` skill are written there. The
skills in COPIED_SKILLS are written at the top of this repository and copied in.

    python3 scripts/build_agent_plugin.py          # copy the skills again
    python3 scripts/build_agent_plugin.py --check  # change nothing, fail on a difference
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PACKAGE = ROOT / "integrations" / "orgx"
COPIED_SKILLS = ("morning-briefing",)

# Only OrgX's own registry reads these. Agent Skills clients start from SKILL.md.
REGISTRY_FILES = {"skill.toml", "instructions.md"}

# The package is public, so the connection is an address and nothing else. Each
# person signs in from their own tool.
CONNECTION = {"orgx": {"type": "streamable-http", "url": "https://mcp.useorgx.com/mcp"}}

# Where tools look for the plugins a repository offers. Codex and the ChatGPT
# desktop app read the first file, GitHub Copilot and VS Code the second.
CATALOGS = (".agents/plugins/marketplace.json", ".github/plugin/marketplace.json")


def portable_frontmatter(name: str, text: str) -> str:
    """Fit SKILL.md to the Agent Skills format, which clients check before loading.

    The format wants `name` to equal the folder name, and `version` inside `metadata`.
    """
    _, frontmatter, body = text.split("---\n", 2)
    frontmatter = re.sub(r"^name:.*", f"name: {name}", frontmatter, flags=re.MULTILINE)
    frontmatter = re.sub(r"^version:", "metadata:\n  version:", frontmatter, flags=re.MULTILINE)
    return f"---\n{frontmatter}---\n{body}"


def files_in(folder: Path) -> list[Path]:
    return [p for p in sorted(folder.rglob("*")) if p.is_file() and p.name != ".DS_Store"]


def expected_copies() -> dict[Path, bytes]:
    copies: dict[Path, bytes] = {}
    for name in COPIED_SKILLS:
        source = ROOT / name
        for path in files_in(source):
            if path.name in REGISTRY_FILES:
                continue
            content = path.read_bytes()
            if path == source / "SKILL.md":
                content = portable_frontmatter(name, content.decode("utf-8")).encode("utf-8")
            copies[PACKAGE / "skills" / name / path.relative_to(source)] = content
    return copies


def copied_folders() -> list[Path]:
    """Package skills that also exist at the top of the repository, listed or not."""
    return [
        path
        for path in sorted((PACKAGE / "skills").iterdir())
        if (ROOT / path.name / "SKILL.md").exists()
    ]


def write_copies() -> None:
    for folder in copied_folders():
        shutil.rmtree(folder)
    for path, content in expected_copies().items():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(content)


def check_copies(errors: list[str]) -> None:
    expected = expected_copies()
    actual = {path: path.read_bytes() for folder in copied_folders() for path in files_in(folder)}
    for path in sorted(expected.keys() | actual.keys()):
        shown = path.relative_to(ROOT)
        source = path.relative_to(PACKAGE / "skills")
        if path not in actual:
            errors.append(f"{shown} is missing; it is copied from {source}")
        elif path not in expected:
            errors.append(f"{shown} is not a file this script copies")
        elif actual[path] != expected[path]:
            errors.append(f"{shown} does not match {source}")


def read_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def check_connection(manifest: dict, errors: list[str]) -> None:
    mcp = read_json(PACKAGE / "mcp.json")
    if mcp["mcpServers"] != CONNECTION:
        errors.append("integrations/orgx/mcp.json must hold only the OrgX address, with no login")
    # Clients refuse the connection when the two files name different versions.
    if manifest["$schema"].replace("/plugin.", "/mcp.") != mcp["$schema"]:
        errors.append("plugin.json and mcp.json must use the same Agent Plugins version")


def check_catalogs(manifest: dict, errors: list[str]) -> None:
    for name in CATALOGS:
        (entry,) = read_json(ROOT / name)["plugins"]
        source = entry["source"]
        folder = source["path"] if isinstance(source, dict) else source
        if ROOT / folder != PACKAGE or entry["name"] != manifest["name"]:
            errors.append(f"{name} must point to integrations/orgx by the name in its plugin.json")
        if entry.get("description", manifest["description"]) != manifest["description"]:
            errors.append(f"{name} must repeat the description in plugin.json")


def main() -> int:
    parser = argparse.ArgumentParser(description="Copy the chosen skills into the OrgX plugin.")
    parser.add_argument("--check", action="store_true", help="change nothing, fail on a difference")
    if not parser.parse_args().check:
        write_copies()

    errors: list[str] = []
    manifest = read_json(PACKAGE / "plugin.json")
    check_copies(errors)
    check_connection(manifest, errors)
    check_catalogs(manifest, errors)

    if errors:
        print("OrgX plugin check failed:\n")
        for error in errors:
            print(f"- {error}")
        print("\nEdit a copied skill at the top of the repository, then run scripts/build_agent_plugin.py.")
        return 1

    print(f"OrgX plugin check passed. Copied skills that match their source: {', '.join(COPIED_SKILLS)}.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
