# cli-anything

Build a complete CLI harness for a GUI application.

## Usage

```
/cli-anything <path-or-github-url>
```

## Arguments

- `<path-or-github-url>` — A local filesystem path to source code (e.g., `./blender`) or a GitHub repository URL (e.g., `https://github.com/blender/blender`). Software names alone are not accepted; actual source access is mandatory.

## Description

The `cli-anything` command builds stateful CLI interfaces for GUI applications by analyzing their source code and creating production-ready command harnesses.

**Mandatory first step:** Consult `HARNESS.md` before proceeding — it establishes the complete methodology and implementation standards.

## Implementation Pipeline

The workflow proceeds through seven sequential phases:

1. **Source Acquisition** — Clone GitHub repos if needed; verify local access
2. **Codebase Analysis** — Map GUI actions to APIs; document architecture
3. **Architecture Design** — Define command groups; create software-specific SOP
4. **Implementation** — Build Click-based CLI with REPL and JSON output modes
5. **Test Planning** — Document comprehensive test strategy
6. **Test Implementation** — Execute unit and E2E tests with subprocess validation
7. **PyPI Publishing** — Package using namespace packages; verify PATH installation

## Package Structure

Output uses PEP 420 namespace packages:
- `cli_anything/` contains no `__init__.py`
- `cli_anything/<software>/` includes implementation modules
- Entry point registers as `cli-anything-<software>` in PATH

## Success Criteria

- All core modules functional
- REPL and JSON modes operational
- 100% test pass rate
- Subprocess tests working
- Comprehensive documentation
- Successful PATH installation
