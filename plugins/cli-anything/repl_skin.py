"""
ReplSkin: Unified Terminal Interface for CLI-Anything Harnesses

Provides consistent styling and UI components for command-line interfaces
built with the cli-anything methodology.

Features:
- Branded banner display with software-specific accent colors
- Styled prompt generation compatible with prompt_toolkit
- Message formatting (success, error, warning, info, hints)
- Status displays and progress indicators
- Formatted table output with box-drawing characters
- Help command formatting
- Persistent command history support

Usage:
    Copy this file into your CLI package at:
    cli_anything/<software>/utils/repl_skin.py

    Then instantiate:
    skin = ReplSkin("<software>", "1.0.0")
"""

import os
import sys
import shutil

# Respect NO_COLOR / CLI_ANYTHING_NO_COLOR
_NO_COLOR = os.environ.get("NO_COLOR") or os.environ.get("CLI_ANYTHING_NO_COLOR")

# Software-specific accent colors
ACCENT_COLORS = {
    "gimp": "\033[38;5;208m",      # Orange
    "blender": "\033[38;5;214m",   # Amber
    "inkscape": "\033[38;5;33m",   # Blue
    "audacity": "\033[38;5;196m",  # Red
    "libreoffice": "\033[38;5;34m",# Green
    "obs_studio": "\033[38;5;55m", # Purple
    "kdenlive": "\033[38;5;39m",   # Cyan
    "shotcut": "\033[38;5;70m",    # Lime
}

# Standard colors
RESET = "\033[0m"
BOLD = "\033[1m"
DIM = "\033[2m"
GREEN = "\033[32m"
RED = "\033[31m"
YELLOW = "\033[33m"
BLUE = "\033[34m"
CYAN = "\033[36m"


class ReplSkin:
    """Unified terminal UI for CLI-Anything harnesses."""

    def __init__(self, software: str, version: str):
        self.software = software
        self.version = version
        self.accent = ACCENT_COLORS.get(software, CYAN) if not _NO_COLOR else ""
        self._reset = RESET if not _NO_COLOR else ""
        self._bold = BOLD if not _NO_COLOR else ""
        self._dim = DIM if not _NO_COLOR else ""
        self._green = GREEN if not _NO_COLOR else ""
        self._red = RED if not _NO_COLOR else ""
        self._yellow = YELLOW if not _NO_COLOR else ""
        self._blue = BLUE if not _NO_COLOR else ""
        self._cyan = CYAN if not _NO_COLOR else ""

    # ── Banner ──────────────────────────────────────────────

    def banner(self) -> str:
        """Return a branded startup banner."""
        term_width = shutil.get_terminal_size((80, 24)).columns
        line = "\u2500" * min(term_width, 60)
        name = f"cli-anything-{self.software}"
        return (
            f"{self.accent}{line}{self._reset}\n"
            f"  {self._bold}{name}{self._reset}  v{self.version}\n"
            f"  Type {self._cyan}help{self._reset} for commands, "
            f"{self._cyan}exit{self._reset} to quit\n"
            f"{self.accent}{line}{self._reset}"
        )

    # ── Prompt ──────────────────────────────────────────────

    def prompt(self, project: str = None, modified: bool = False) -> str:
        """Return a styled prompt string."""
        mod = "*" if modified else ""
        ctx = f" [{project}{mod}]" if project else ""
        return f"{self.accent}{self.software}{self._reset}{ctx}> "

    # ── Messages ────────────────────────────────────────────

    def success(self, msg: str) -> None:
        print(f"  {self._green}\u2714{self._reset} {msg}")

    def error(self, msg: str) -> None:
        print(f"  {self._red}\u2718{self._reset} {msg}", file=sys.stderr)

    def warning(self, msg: str) -> None:
        print(f"  {self._yellow}\u26a0{self._reset} {msg}")

    def info(self, msg: str) -> None:
        print(f"  {self._blue}\u2139{self._reset} {msg}")

    def hint(self, msg: str) -> None:
        print(f"  {self._dim}{msg}{self._reset}")

    # ── Table ───────────────────────────────────────────────

    def table(self, headers: list[str], rows: list[list[str]]) -> None:
        """Print a formatted table with box-drawing characters."""
        if not rows:
            self.info("No data to display.")
            return

        col_widths = [len(h) for h in headers]
        for row in rows:
            for i, cell in enumerate(row):
                col_widths[i] = max(col_widths[i], len(str(cell)))

        sep = "\u2500"
        cross = "\u253c"
        header_line = f"  \u2502 ".join(
            f"{h:<{col_widths[i]}}" for i, h in enumerate(headers)
        )
        divider = f"{sep}{cross}{sep}".join(sep * w for w in col_widths)

        print(f"  {self._bold}{header_line}{self._reset}")
        print(f"  {divider}")
        for row in rows:
            line = f"  \u2502 ".join(
                f"{str(c):<{col_widths[i]}}" for i, c in enumerate(row)
            )
            print(f"  {line}")

    # ── Status ──────────────────────────────────────────────

    def status(self, label: str, value: str) -> None:
        """Display a key-value status line."""
        print(f"  {self._dim}{label}:{self._reset} {value}")
