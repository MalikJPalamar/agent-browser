# cli-anything:list

Discover and display all available CLI-Anything tools.

## Usage

```
/cli-anything:list [--depth N] [--path DIR] [--json]
```

## Options

- `--depth N` — Control directory traversal depth (unlimited by default)
- `--path DIR` — Specify search starting directory
- `--json` — Output as JSON instead of formatted table

## Description

Discovers available CLI-Anything tools through two mechanisms:

1. **Installed packages** — Uses `importlib.metadata` to identify packages matching `cli-anything-*`, extracting software names, versions, and executable locations
2. **Generated CLIs** — Glob-based search for local directories matching `**/agent-harness/cli_anything/*/__init__.py`

When tools exist in both forms, installed status takes precedence while preserving source path information.

## Output Formats

**Table format** — Columns for Name, Status, Version, and Source with aligned columns

**JSON format** — Tool arrays with metadata and summary statistics (total count, installed count, generated-only count)
