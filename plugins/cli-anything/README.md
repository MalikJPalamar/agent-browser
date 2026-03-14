# cli-anything Plugin

> Making ALL Software Agent-Native

The cli-anything plugin automates the creation of production-ready command-line interfaces for GUI applications. It follows a proven methodology that has successfully generated CLIs for GIMP, Blender, Inkscape, Audacity, LibreOffice, OBS Studio, Kdenlive, and Shotcut — collectively achieving 1,245+ passing tests.

**Source:** [HKUDS/CLI-Anything](https://github.com/HKUDS/CLI-Anything)

## Commands

| Command | Description |
|---------|-------------|
| `/cli-anything <path>` | Build a complete CLI harness for a GUI application |
| `/cli-anything:refine <path>` | Expand coverage by identifying and addressing capability gaps |
| `/cli-anything:test <path>` | Run tests and update TEST.md with results |
| `/cli-anything:validate <path>` | Validate a CLI harness against HARNESS.md standards |
| `/cli-anything:list` | Discover and list all available CLI-Anything tools |

## Quick Start

```bash
# Build a CLI for GIMP
/cli-anything /home/user/gimp

# Install the generated CLI
cd /root/cli-anything/gimp/agent-harness
pip install -e .

# Use it
cli-anything-gimp --help
```

## How It Works

The plugin transforms GUI applications into agent-usable CLIs through seven phases:

1. **Source Acquisition** — Clone GitHub repos or verify local access
2. **Codebase Analysis** — Map GUI actions to APIs; document architecture
3. **Architecture Design** — Define command groups; create software-specific SOP
4. **Implementation** — Build Click-based CLI with REPL and JSON output modes
5. **Test Planning** — Document comprehensive test strategy
6. **Test Implementation** — Execute unit and E2E tests with subprocess validation
7. **PyPI Publishing** — Package using namespace packages; verify PATH installation

## Key Features

- Stateful session management with undo/redo
- Dual output modes: human-readable and JSON
- REPL mode with persistent history
- PEP 420 namespace packages for independent installation
- Comprehensive test coverage (unit, E2E, workflow)

## Methodology

See [HARNESS.md](./HARNESS.md) for the complete standard operating procedure.

## License

MIT — see [LICENSE](https://github.com/HKUDS/CLI-Anything/blob/main/LICENSE)
