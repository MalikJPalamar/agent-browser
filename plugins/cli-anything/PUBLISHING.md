# Publishing Generated CLIs

After building a CLI harness with cli-anything, publish it to PyPI for easy distribution.

## Package and Publish

```bash
cd /root/cli-anything/<software>/agent-harness

# Install build tools
pip install build twine

# Build distribution packages
python -m build

# Upload to PyPI (requires account)
twine upload dist/*
```

## Install Published CLIs

Multiple CLIs coexist without conflicts thanks to PEP 420 namespace packages:

```bash
pip install cli-anything-gimp cli-anything-blender
cli-anything-gimp --help
cli-anything-blender --help
```

## Versioning

Follow semantic versioning:
- **Major** (1.0.0 -> 2.0.0): Breaking changes
- **Minor** (1.0.0 -> 1.1.0): New features, backward compatible
- **Patch** (1.0.0 -> 1.0.1): Bug fixes

## Distribution Checklist

- [ ] All commands tested and working
- [ ] README.md is comprehensive
- [ ] LICENSE file included
- [ ] No hardcoded paths or credentials
- [ ] Documentation is up to date
- [ ] Version number is correct
- [ ] Tests pass (`/cli-anything:test`)
- [ ] Validation passes (`/cli-anything:validate`)
