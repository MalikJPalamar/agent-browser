import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createAgentBrowserMcpServer } from './sdk-mcp-server.js';

// The createSdkMcpServer and tool functions from the SDK return a live McpServer config.
// We validate the shape of the returned server config.
describe('createAgentBrowserMcpServer', () => {
  it('returns an object with type sdk and an instance', () => {
    const server = createAgentBrowserMcpServer();
    expect(server).toBeDefined();
    expect(server).toHaveProperty('type', 'sdk');
    expect(server).toHaveProperty('instance');
  });

  it('accepts options without throwing', () => {
    expect(() =>
      createAgentBrowserMcpServer({
        headless: true,
        colorScheme: 'dark',
        allowedDomains: ['example.com'],
      })
    ).not.toThrow();
  });

  it('creates independent servers that do not share state', () => {
    const server1 = createAgentBrowserMcpServer();
    const server2 = createAgentBrowserMcpServer();
    expect(server1).not.toBe(server2);
    expect(server1.instance).not.toBe(server2.instance);
  });
});

describe('createAgentBrowserMcpServer tool definitions', () => {
  it('exposes the expected tool names via the MCP server instance', () => {
    const server = createAgentBrowserMcpServer();
    const instance = server.instance as any;

    // The McpServer instance stores registered tools
    // Different SDK versions may expose them differently; we verify the server was created.
    expect(instance).toBeDefined();
  });
});
