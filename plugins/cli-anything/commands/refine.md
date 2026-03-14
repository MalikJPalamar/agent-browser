# cli-anything:refine

Expand an existing CLI harness by identifying and addressing capability gaps.

## Usage

```
/cli-anything:refine <path-or-github-url> [focus-area]
```

## Arguments

- `<path-or-github-url>` — Path or URL to the software source
- `[focus-area]` — Optional natural-language description to narrow the analysis to a specific functionality area

## Description

Analyzes gaps between the software's full capabilities and what the current CLI covers, then iteratively expands coverage. Each run is incremental and non-destructive — you can run it multiple times to steadily expand coverage.

## Refinement Process

1. **Inventory current coverage** — Examine existing CLI code and tests
2. **Analyze software capabilities** — Scan source for public APIs and batch operations
3. **Gap analysis** — Compare coverage against full capabilities, prioritized by impact and difficulty
4. **Implement new commands** — Follow established architectural patterns
5. **Expand tests** — Add unit, E2E, and workflow tests
6. **Update documentation** — Reflect all changes

## Requirements

- All new commands and tests must follow the same standards as the original build
- HARNESS.md is the authoritative reference for architecture and quality standards
- No test regressions
- Architectural consistency
- 100% new test passage
- Meaningful coverage improvements
- Complete documentation updates

## Examples

```bash
# Broad refinement
/cli-anything:refine /home/user/obs-studio

# Focused refinement
/cli-anything:refine /home/user/obs-studio "scene transitions and streaming profiles"
```
