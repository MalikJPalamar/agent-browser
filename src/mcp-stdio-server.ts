/**
 * Stdio MCP server entry point for agent-browser.
 *
 * Claude Code launches this as a subprocess and communicates over stdin/stdout.
 * Use this when agent-browser is installed directly in the same container as
 * the agent (Nova/Cody), or invoked via npx.
 *
 * Claude Code settings (~/.claude/settings.json or project .claude/settings.json):
 *   {
 *     "mcpServers": {
 *       "agent-browser": {
 *         "command": "npx",
 *         "args": ["agent-browser-mcp"]
 *       }
 *     }
 *   }
 *
 * Or if installed globally / in the same project:
 *   {
 *     "mcpServers": {
 *       "agent-browser": {
 *         "command": "node",
 *         "args": ["/app/node_modules/agent-browser/dist/mcp-stdio-server.js"]
 *       }
 *     }
 *   }
 */

import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createAgentBrowserMcpServer } from './sdk-mcp-server.js';

const args = process.argv.slice(2);
const headless = !args.includes('--no-headless');

const serverConfig = createAgentBrowserMcpServer({ headless });
const transport = new StdioServerTransport();

serverConfig.instance.connect(transport).catch((err: Error) => {
  process.stderr.write(`agent-browser MCP stdio server error: ${err.message}\n`);
  process.exit(1);
});
