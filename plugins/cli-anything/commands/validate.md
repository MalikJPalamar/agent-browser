# cli-anything:validate

Validate a CLI harness against HARNESS.md standards.

## Usage

```
/cli-anything:validate <path-or-github-url>
```

## Arguments

- `<path-or-github-url>` — Path or URL to the software source

## Description

Assesses whether a CLI harness meets the established standards outlined in HARNESS.md.

## Validation Categories

1. **Structure & Organization** — Proper namespace packaging with PEP 420 conventions; `cli_anything/` lacks `__init__.py` while sub-packages include one
2. **Essential Components** — Presence of README.md, core modules (project.py, session.py, export.py), and comprehensive test documentation
3. **CLI Framework** — Click implementation, command groups (not flat), `--json` and `--project` flags, REPL mode
4. **Core Functionality** — Project, session, and export modules with required methods, type hints, and docstrings
5. **Testing Rigor** — TEST.md with plans and results, E2E tests using `_resolve_cli()` without hardcoded paths, all tests passing
6. **Documentation Quality** — README.md with installation guidance and command references, software-specific analysis docs
7. **PyPI Standards** — Correct namespace conventions, `cli-anything-<software>` entry points, appropriate dependencies
8. **Code Standards** — No syntax errors, proper imports, PEP 8 compliance, robust error handling

## Output

A detailed report tallying passed checks across all categories.
