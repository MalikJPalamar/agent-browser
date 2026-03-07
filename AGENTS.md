# AGENTS.md

Instructions for AI coding agents working with this codebase.

## Message to Nova and Cody

**Nova** (field AI agent) and **Cody** (coding agent) — this repo now exposes native browser
automation tools you can use directly, without routing through the `Bash` tool.

### What's new: `createAgentBrowserMcpServer()`

Located in `src/sdk-mcp-server.ts`, this function returns a Claude Agent SDK MCP server that
gives you 13 structured browser tools:

| Tool | What it does |
|------|-------------|
| `browser_navigate` | Go to a URL |
| `browser_snapshot` | Get the accessibility tree + element refs (@e1, @e2, ...) |
| `browser_click` | Click a ref or CSS selector |
| `browser_fill` | Clear and fill a form input |
| `browser_type` | Type text character by character |
| `browser_screenshot` | Screenshot the page (full-page, annotated labels) |
| `browser_wait` | Wait for element, URL, load state, or JS condition |
| `browser_eval` | Run JavaScript in the browser |
| `browser_get` | Get text, URL, title, attribute, value, or element count |
| `browser_scroll` | Scroll the page or a container |
| `browser_press` | Press a key or key combo (e.g., "Enter", "Control+a") |
| `browser_select` | Select a dropdown option |
| `browser_close` | Close browser and free resources |

### How to integrate

In any agent or service that uses `@anthropic-ai/claude-agent-sdk`:

```typescript
import { createAgentBrowserMcpServer } from 'agent-browser';
import { query } from '@anthropic-ai/claude-agent-sdk';

const server = createAgentBrowserMcpServer({ headless: true });

for await (const msg of query({
  prompt: 'Your task here...',
  options: {
    mcpServers: { 'agent-browser': server },
    allowedTools: [
      'mcp__agent-browser__browser_navigate',
      'mcp__agent-browser__browser_snapshot',
      'mcp__agent-browser__browser_click',
      'mcp__agent-browser__browser_fill',
      'mcp__agent-browser__browser_screenshot',
      'mcp__agent-browser__browser_close',
    ],
  },
})) { /* handle messages */ }
```

Add only the tools your task needs. Always call `browser_snapshot` after navigation to get
element refs before clicking or filling. Call `browser_close` when finished.

For full option docs see `README.md` → "Claude Agent SDK Integration" or
`skills/agent-browser/SKILL.md` → "Claude Agent SDK Integration (Programmatic)".

### Docker setup (recommended for VPS containers)

Since Nova and Cody run in Docker containers, the cleanest setup is a **shared
agent-browser sidecar** — one container runs the browser, all agents connect to it
over the Docker internal network. No Chromium needed inside your agent containers.

**Step 1 — Start the sidecar on the VPS:**
```bash
docker compose -f docker/docker-compose.mcp-server.yml up -d
```

**Step 2 — Add to Claude Code settings** (`~/.claude/settings.json` or
`.claude/settings.json` inside each agent container):
```json
{
  "mcpServers": {
    "agent-browser": {
      "type": "http",
      "url": "http://agent-browser-mcp:9229/mcp"
    }
  }
}
```

The service name `agent-browser-mcp` resolves automatically on the `agents` Docker
network defined in `docker/docker-compose.mcp-server.yml`. Add your container to that
network and the URL works without any IP configuration.

**Alternative — stdio (if agent-browser is installed in your container):**
```json
{
  "mcpServers": {
    "agent-browser": {
      "command": "npx",
      "args": ["agent-browser-mcp"]
    }
  }
}
```

---

## Package Manager

This project uses **pnpm**. Always use `pnpm` instead of `npm` or `yarn` for installing dependencies, running scripts, etc. (e.g., `pnpm install`, `pnpm run build`).

## Code Style

- Do not use emojis in code, output, or documentation. Unicode symbols (✓, ✗, →, ⚠) are acceptable.
- CLI colored output uses `cli/src/color.rs`. This module respects the `NO_COLOR` environment variable. Never use hardcoded ANSI color codes.
- CLI flags must always use kebab-case (e.g., `--auto-connect`, `--allow-file-access`). Never use camelCase for flags (e.g., `--autoConnect` is wrong).

## Documentation

When adding or changing user-facing features (new flags, commands, behaviors, environment variables, etc.), update **all** of the following:

1. `cli/src/output.rs` -- `--help` output (flags list, examples, environment variables)
2. `README.md` -- Options table, relevant feature sections, examples
3. `skills/agent-browser/SKILL.md` -- so AI agents know about the feature
4. `docs/src/app/` -- the Next.js docs site (MDX pages)
5. Inline doc comments in the relevant source files

This applies to changes that either human users or AI agents would need to know about. Do not skip any of these locations.

In the `docs/src/app/` MDX files, always use HTML `<table>` syntax for tables (not markdown pipe tables). This matches the existing convention across the docs site.

<!-- opensrc:start -->

## Source Code Reference

Source code for dependencies is available in `opensrc/` for deeper understanding of implementation details.

See `opensrc/sources.json` for the list of available packages and their versions.

Use this source code when you need to understand how a package works internally, not just its types/interface.

### Fetching Additional Source Code

To fetch source code for a package or repository you need to understand, run:

```bash
npx opensrc <package>           # npm package (e.g., npx opensrc zod)
npx opensrc pypi:<package>      # Python package (e.g., npx opensrc pypi:requests)
npx opensrc crates:<package>    # Rust crate (e.g., npx opensrc crates:serde)
npx opensrc <owner>/<repo>      # GitHub repo (e.g., npx opensrc vercel/ai)
```

<!-- opensrc:end -->
