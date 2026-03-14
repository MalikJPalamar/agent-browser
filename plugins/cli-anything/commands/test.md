# cli-anything:test

Run tests for a CLI harness and update TEST.md with results.

## Usage

```
/cli-anything:test <path-or-github-url>
```

## Arguments

- `<path-or-github-url>` — Path or URL to the software source

## Description

Executes pytest on a specified software's CLI harness and documents the results. Consult `HARNESS.md` to understand test standards before running.

## Process

1. Locate the appropriate CLI harness
2. Execute pytest with verbose output
3. Verify the subprocess backend is properly configured
4. Record outcomes in TEST.md
5. Provide a summary of pass/fail results

## Success Criteria

- All tests pass (100% pass rate)
- Results properly documented in TEST.md
- Subprocess backend functioning correctly

## Failure Behavior

If tests don't pass, the command displays which tests failed but does **not** modify TEST.md, preserving previous successful results.
