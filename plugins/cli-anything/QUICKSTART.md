# Quick Start Guide

Get started with the cli-anything plugin in 5 minutes.

## Your First CLI Harness

```bash
# Build a complete CLI harness for GIMP
/cli-anything /home/user/gimp
```

This will analyze the source, design the CLI structure, implement all core modules, create and run tests, and install to PATH.

## Install the Generated CLI

```bash
cd /root/cli-anything/gimp/agent-harness
pip install -e .
which cli-anything-gimp
cli-anything-gimp --help
```

## Test It

```bash
/cli-anything:test /home/user/gimp
```

## Validate Quality

```bash
/cli-anything:validate /home/user/gimp
```

## Refine Coverage

```bash
# Broad refinement
/cli-anything:refine /home/user/gimp

# Focused refinement
/cli-anything:refine /home/user/gimp "layer operations and blend modes"
```

## Common Workflows

### Build and Test
```bash
/cli-anything /home/user/gimp
/cli-anything:test /home/user/gimp
```

### Build, Validate, Test, Install
```bash
/cli-anything /home/user/blender
/cli-anything:validate /home/user/blender
/cli-anything:test /home/user/blender
cd /root/cli-anything/blender/agent-harness && pip install -e .
```

## Requirements

- Python 3.10+
- click (`pip install click`)
- pytest (`pip install pytest`)

## Next Steps

- Read [HARNESS.md](./HARNESS.md) for the full methodology
- Run `/cli-anything:list` to see all available CLI tools
