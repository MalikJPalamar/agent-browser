#!/usr/bin/env bash
# Verify cli-anything plugin structure
set -euo pipefail

ERRORS=0
PLUGIN_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

check_file() {
    local file="$1"
    if [ -e "${PLUGIN_DIR}/${file}" ]; then
        echo "  ✔ ${file}"
    else
        echo "  ✘ ${file} — MISSING"
        ERRORS=$((ERRORS + 1))
    fi
}

echo "Verifying cli-anything plugin structure..."
echo ""

echo "Required files:"
check_file ".claude-plugin/plugin.json"
check_file "HARNESS.md"
check_file "README.md"
check_file "QUICKSTART.md"
check_file "repl_skin.py"
check_file "commands/cli-anything.md"
check_file "commands/refine.md"
check_file "commands/test.md"
check_file "commands/validate.md"
check_file "commands/list.md"
check_file "scripts/setup-cli-anything.sh"

echo ""

# Validate JSON
if [ -f "${PLUGIN_DIR}/.claude-plugin/plugin.json" ]; then
    if python3 -c "import json; json.load(open('${PLUGIN_DIR}/.claude-plugin/plugin.json'))" 2>/dev/null; then
        echo "  ✔ plugin.json is valid JSON"
    else
        echo "  ✘ plugin.json has invalid JSON syntax"
        ERRORS=$((ERRORS + 1))
    fi
fi

# Check script permissions
if [ -x "${PLUGIN_DIR}/scripts/setup-cli-anything.sh" ]; then
    echo "  ✔ setup-cli-anything.sh is executable"
else
    echo "  ✘ setup-cli-anything.sh is not executable"
    ERRORS=$((ERRORS + 1))
fi

echo ""
if [ "$ERRORS" -eq 0 ]; then
    echo "All checks passed!"
    exit 0
else
    echo "${ERRORS} error(s) found."
    exit 1
fi
