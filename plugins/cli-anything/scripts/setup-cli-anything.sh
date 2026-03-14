#!/usr/bin/env bash
# cli-anything Plugin Setup v1.0.0
# Builds command-line interfaces for GUI applications

set -euo pipefail

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

echo ""
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "  ${BLUE}cli-anything${NC} plugin v1.0.0"
echo -e "  Making ALL Software Agent-Native"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Check Python
if command -v python3 &>/dev/null; then
    PY_VERSION=$(python3 --version 2>&1)
    echo -e "  ${GREEN}✔${NC} Python found: ${PY_VERSION}"
else
    echo -e "  ${RED}✘${NC} Python 3 is required but not found"
    echo -e "    Install Python 3.10+ to use cli-anything"
    exit 1
fi

# Check dependencies
for pkg in click pytest; do
    if python3 -c "import ${pkg}" 2>/dev/null; then
        echo -e "  ${GREEN}✔${NC} ${pkg} is installed"
    else
        echo -e "  ${YELLOW}⚠${NC} ${pkg} not found — install with: pip install ${pkg}"
    fi
done

# Check HARNESS.md
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
if [ -f "${SCRIPT_DIR}/HARNESS.md" ]; then
    echo -e "  ${GREEN}✔${NC} HARNESS.md found"
else
    echo -e "  ${YELLOW}⚠${NC} HARNESS.md not found at ${SCRIPT_DIR}/HARNESS.md"
fi

echo ""
echo -e "  ${BLUE}Available commands:${NC}"
echo -e "    /cli-anything <path>           Build a complete CLI harness"
echo -e "    /cli-anything:refine <path>    Refine an existing harness"
echo -e "    /cli-anything:test <path>      Run tests and update TEST.md"
echo -e "    /cli-anything:validate <path>  Validate against standards"
echo -e "    /cli-anything:list             List available CLI tools"
echo ""
echo -e "  ${GREEN}Ready to build CLI harnesses!${NC}"
echo ""
