# Agent Harness: GUI-to-CLI Standard Operating Procedure

> **Core Principle:** Invoke the actual software rather than reimplementing its functionality. The CLI MUST call the actual software for rendering and export — not reimplement the software's functionality in Python.

## Six-Phase Development Approach

### Phase 1: Codebase Analysis

- Identify backend engines and rendering pipelines
- Map GUI actions to API calls
- Understand data models and file formats
- Locate existing CLI tools and scripting interfaces
- Catalog command/undo systems

### Phase 2: CLI Architecture Design

- Choose model: stateful REPL, subcommand CLI, or hybrid
- Organize commands into logical groups
- Design state persistence and session management
- Plan output formats for both human and machine consumption (JSON)

### Phase 3: Implementation

- Start with the data layer (project, session, state)
- Add probe/info commands for inspection
- Implement mutation commands
- Integrate backend software invocation via subprocess
- Wrap in REPL interface with prompt_toolkit

### Phase 4: Test Planning

Document in TEST.md **before** writing test code:
- Unit tests with synthetic data
- E2E tests validating intermediate file structure
- Realistic workflow scenarios

### Phase 5: Test Implementation

- Unit tests with synthetic data
- Validate intermediate project file structure
- Invoke the real software to produce final output
- Run CLI subprocess tests against the installed command via `_resolve_cli()`

### Phase 6: Test Documentation

- Append full test results and coverage statistics to TEST.md
- Create a complete testing record

## Critical Warnings

### The Rendering Gap

Project files contain effects/filters, but naive rendering tools (like ffmpeg alone) ignore project-level modifications. Solutions:
- Use the native engine
- Build filter translation layers
- Generate render scripts

### Filter Translation Pitfalls

Converting effects between formats requires careful handling of:
- Duplicate filter types
- Stream ordering constraints (especially ffmpeg's concat filter requiring "interleaved" ordering)
- Parameter scaling differences
- Unmappable effects

## Testing Strategy

Four complementary test layers:
1. Unit tests using synthetic data
2. E2E tests validating intermediate file structure
3. E2E tests invoking real software producing verifiable output
4. CLI subprocess tests through `_resolve_cli()` helper

> Never assume an export is correct just because it ran without errors.

## Namespace Packaging

Applications use PEP 420 namespace packages:
- `cli_anything/` contains **no** `__init__.py`
- `cli_anything/<software>/` **does** have `__init__.py`
- Multiple independently-installable CLI packages coexist

## Required Deliverables

Every implementation must include:
- README.md explaining installation and basic usage
- TEST.md documenting coverage and results
- Real software as a hard dependency (not optional)
- REPL skin integration for interactive mode
- JSON output support for agent consumption
- Output verification beyond exit codes
