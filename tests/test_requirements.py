"""Every package app/ imports must be installed by requirements.txt, not only by the dev extras.

On 7 Dec 2026 app/gemini.py imported httpx, which only requirements-dev.txt lists (the Gemini SDK
uses httpx2). Tests passed locally and the Cloud Run revision crashed on start."""

import ast
import re
import sys
from importlib import metadata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def _name(req: str) -> str:
    return re.split(r"[\s\[<>=!~;]", req.strip(), maxsplit=1)[0].lower().replace("_", "-")


def _installed_by_requirements() -> set[str]:
    """requirements.txt and everything it pulls in, following only the extras it asks for."""
    todo = []
    for line in (ROOT / "requirements.txt").read_text().splitlines():
        line = line.split("#")[0].strip()
        if line:
            extras = set(re.findall(r"\[([^\]]+)\]", line)[0].split(",")) if "[" in line else set()
            todo.append((_name(line), {x.strip() for x in extras}))
    seen: set[str] = set()
    while todo:
        name, extras = todo.pop()
        if name in seen:
            continue
        seen.add(name)
        try:
            requires = metadata.requires(name) or []
        except metadata.PackageNotFoundError:
            continue
        for r in requires:
            m = re.search(r"extra\s*==\s*['\"]([^'\"]+)['\"]", r)
            if m and m.group(1) not in extras:
                continue
            todo.append((_name(r), set(re.findall(r"\[([^\]]+)\]", r.split(";")[0])[0].split(",")) if "[" in r.split(";")[0] else set()))
    return seen


def _imports_in_app() -> set[str]:
    names = set()
    for path in (ROOT / "app").rglob("*.py"):
        for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
            if isinstance(node, ast.Import):
                names |= {a.name.split(".")[0] for a in node.names}
            elif isinstance(node, ast.ImportFrom) and node.module and node.level == 0:
                names.add(node.module.split(".")[0])
    return {n for n in names if n not in sys.stdlib_module_names and n != "app"}


def test_every_package_app_imports_comes_from_requirements_txt():
    allowed = _installed_by_requirements()
    dists = metadata.packages_distributions()
    missing = {}
    for mod in sorted(_imports_in_app()):
        owners = {d.lower().replace("_", "-") for d in dists.get(mod, [])}
        if not owners & allowed:
            missing[mod] = sorted(owners) or ["(not installed)"]
    assert not missing, f"imported by app/ but not installed by requirements.txt: {missing}"
