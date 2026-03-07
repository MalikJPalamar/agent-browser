/**
 * HTTP MCP server for agent-browser.
 *
 * Exposes the agent-browser MCP server over HTTP (MCP Streamable HTTP transport),
 * making it accessible to agents running in separate Docker containers on the same
 * Docker network.
 *
 * Usage (standalone):
 *   node dist/mcp-http-server.js --port 9229
 *   AGENT_BROWSER_MCP_PORT=9229 node dist/mcp-http-server.js
 *
 * Claude Code settings for Nova/Cody (connect over Docker network):
 *   {
 *     "mcpServers": {
 *       "agent-browser": {
 *         "type": "http",
 *         "url": "http://agent-browser-mcp:9229/mcp"
 *       }
 *     }
 *   }
 */

import * as http from 'http';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { createAgentBrowserMcpServer } from './sdk-mcp-server.js';
import type { AgentBrowserMcpServerOptions } from './sdk-mcp-server.js';

export interface AgentBrowserHttpServerOptions extends AgentBrowserMcpServerOptions {
  /** Port to listen on (default: 9229) */
  port?: number;
  /** Host to bind to (default: 0.0.0.0) */
  host?: string;
  /** Path for MCP endpoint (default: /mcp) */
  path?: string;
}

/**
 * Start an HTTP MCP server for agent-browser.
 *
 * Returns a cleanup function that shuts down the server.
 *
 * @example
 * const stop = await startAgentBrowserHttpServer({ port: 9229 });
 * // ...
 * await stop();
 */
export async function startAgentBrowserHttpServer(
  options: AgentBrowserHttpServerOptions = {}
): Promise<() => Promise<void>> {
  const port = options.port ?? parseInt(process.env.AGENT_BROWSER_MCP_PORT ?? '9229', 10);
  const host = options.host ?? '0.0.0.0';
  const mcpPath = options.path ?? '/mcp';

  const { port: _port, host: _host, path: _path, ...browserOptions } = options;
  const serverConfig = createAgentBrowserMcpServer(browserOptions);
  const mcpInstance = serverConfig.instance;

  // Each request gets its own stateless transport session
  const server = http.createServer(async (req, res) => {
    if (req.url !== mcpPath && req.url !== `${mcpPath}/`) {
      res.writeHead(404).end('Not found');
      return;
    }

    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined, // stateless
    });

    res.on('close', () => transport.close());

    try {
      await mcpInstance.connect(transport);
      await transport.handleRequest(req, res);
    } catch (err) {
      if (!res.headersSent) {
        res.writeHead(500).end('Internal server error');
      }
    }
  });

  await new Promise<void>((resolve, reject) => {
    server.listen(port, host, () => resolve());
    server.once('error', reject);
  });

  const addr = `http://${host === '0.0.0.0' ? 'localhost' : host}:${port}${mcpPath}`;
  process.stderr.write(`agent-browser MCP server listening at ${addr}\n`);

  return () =>
    new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
}

// ── CLI entry point ────────────────────────────────────────────────────────────
if (
  process.argv[1]?.endsWith('mcp-http-server.js') ||
  process.argv[1]?.endsWith('mcp-http-server.ts')
) {
  const args = process.argv.slice(2);
  const get = (flag: string): string | undefined => {
    const i = args.indexOf(flag);
    return i !== -1 ? args[i + 1] : undefined;
  };

  const port = parseInt(get('--port') ?? process.env.AGENT_BROWSER_MCP_PORT ?? '9229', 10);
  const headless = get('--no-headless') === undefined;

  startAgentBrowserHttpServer({ port, headless }).catch((err) => {
    process.stderr.write(`Failed to start: ${err.message}\n`);
    process.exit(1);
  });
}
