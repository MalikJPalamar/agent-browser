/**
 * Claude Agent SDK MCP server for agent-browser.
 *
 * Exposes browser automation capabilities as native Claude Code tools,
 * allowing AI agents to navigate, interact, and extract data from web pages
 * without going through the Bash tool or the agent-browser daemon.
 *
 * Usage:
 *   import { createAgentBrowserMcpServer } from 'agent-browser';
 *   import { query } from '@anthropic-ai/claude-agent-sdk';
 *
 *   const server = createAgentBrowserMcpServer();
 *
 *   for await (const message of query({
 *     prompt: 'Navigate to example.com and take a screenshot',
 *     options: {
 *       mcpServers: { 'agent-browser': server },
 *       allowedTools: ['mcp__agent-browser__browser_navigate', 'mcp__agent-browser__browser_snapshot'],
 *     },
 *   })) {
 *     // handle messages
 *   }
 */

import { z } from 'zod';
import { BrowserManager } from './browser.js';
import { executeCommand } from './actions.js';
import type { Command } from './types.js';
import { createSdkMcpServer, tool } from '@anthropic-ai/claude-agent-sdk';

// Generator for unique command IDs
let commandCounter = 0;
function genId(): string {
  return `sdk-${++commandCounter}-${Date.now()}`;
}

/**
 * Options for the agent-browser MCP server.
 */
export interface AgentBrowserMcpServerOptions {
  /** Run browser in headless mode (default: true) */
  headless?: boolean;
  /** Browser viewport size */
  viewport?: { width: number; height: number } | null;
  /** Browser executable path */
  executablePath?: string;
  /** Proxy server URL */
  proxy?: { server: string; bypass?: string; username?: string; password?: string };
  /** Custom user agent */
  userAgent?: string;
  /** Whether to ignore HTTPS errors */
  ignoreHTTPSErrors?: boolean;
  /** Allowed navigation domains (security restriction) */
  allowedDomains?: string[];
  /** Color scheme preference */
  colorScheme?: 'light' | 'dark' | 'no-preference';
  /** Directory for browser downloads */
  downloadPath?: string;
}

type TextContent = { type: 'text'; text: string };
type ImageContent = { type: 'image'; data: string; mimeType: string };
type CallToolResult = { content: Array<TextContent | ImageContent>; isError?: boolean };

function textResult(text: string): CallToolResult {
  return { content: [{ type: 'text', text }] };
}

function errorResult(message: string): CallToolResult {
  return { content: [{ type: 'text', text: `Error: ${message}` }], isError: true };
}

async function runCommand(
  browser: BrowserManager,
  commandData: Record<string, unknown>
): Promise<CallToolResult> {
  const command = { ...commandData, id: genId() } as Command;
  try {
    const response = await executeCommand(command, browser);
    if (!response.success) {
      return errorResult(response.error ?? 'Unknown error');
    }
    const data = response.data;
    return textResult(typeof data === 'string' ? data : JSON.stringify(data, null, 2));
  } catch (err) {
    return errorResult(err instanceof Error ? err.message : String(err));
  }
}

/**
 * Create a Claude Agent SDK MCP server that exposes agent-browser capabilities as tools.
 *
 * The returned server can be passed directly to the `mcpServers` option of `query()`.
 * Each tool is available as `mcp__agent-browser__<tool_name>`.
 *
 * Tools exposed:
 *   - browser_navigate   Navigate to a URL
 *   - browser_snapshot   Get accessibility tree with element refs
 *   - browser_click      Click an element
 *   - browser_fill       Clear and fill an input
 *   - browser_type       Type text into an element
 *   - browser_screenshot Take a screenshot
 *   - browser_wait       Wait for an element, time, or condition
 *   - browser_eval       Run JavaScript in the page
 *   - browser_get        Get text, URL, title, or attribute
 *   - browser_scroll     Scroll the page or an element
 *   - browser_press      Press a keyboard key
 *   - browser_select     Select a dropdown option
 *   - browser_close      Close the browser
 */
export function createAgentBrowserMcpServer(options: AgentBrowserMcpServerOptions = {}) {
  const browser = new BrowserManager();
  let launched = false;

  async function ensureLaunched(): Promise<void> {
    if (!launched) {
      const command: Command = {
        id: genId(),
        action: 'launch',
        headless: options.headless ?? true,
        viewport: options.viewport,
        executablePath: options.executablePath,
        proxy: options.proxy,
        userAgent: options.userAgent,
        ignoreHTTPSErrors: options.ignoreHTTPSErrors,
        allowedDomains: options.allowedDomains,
        colorScheme: options.colorScheme,
        downloadPath: options.downloadPath,
      };
      const response = await executeCommand(command, browser);
      if (!response.success) {
        throw new Error(`Failed to launch browser: ${response.error}`);
      }
      launched = true;
    }
  }

  async function run(commandData: Record<string, unknown>): Promise<CallToolResult> {
    await ensureLaunched();
    return runCommand(browser, commandData);
  }

  return createSdkMcpServer({
    name: 'agent-browser',
    version: '1.0.0',
    tools: [
      tool(
        'browser_navigate',
        'Navigate to a URL. Returns the page title and URL after navigation.',
        {
          url: z.string().describe('URL to navigate to (e.g., https://example.com)'),
          wait_until: z
            .enum(['load', 'domcontentloaded', 'networkidle'])
            .optional()
            .describe('Wait condition after navigation (default: load)'),
        },
        async (args) => {
          return run({
            action: 'navigate',
            url: args.url,
            waitUntil: args.wait_until,
          });
        }
      ),

      tool(
        'browser_snapshot',
        'Get the accessibility tree of the current page with element refs (@e1, @e2, ...). ' +
          'Use refs in subsequent browser_click, browser_fill, browser_type, and browser_get calls. ' +
          'Re-snapshot after navigation or DOM changes as refs are invalidated.',
        {
          interactive: z
            .boolean()
            .optional()
            .describe('Only show interactive elements (buttons, links, inputs). Recommended.'),
          compact: z
            .boolean()
            .optional()
            .describe('Remove empty structural elements to reduce output size'),
          depth: z
            .number()
            .int()
            .positive()
            .optional()
            .describe('Limit tree depth (e.g., 5 for most pages)'),
          selector: z.string().optional().describe('CSS selector to scope snapshot to a subtree'),
          cursor: z
            .boolean()
            .optional()
            .describe(
              'Include cursor-interactive elements (divs with onclick, cursor:pointer). ' +
                'Useful for modern JS apps.'
            ),
        },
        async (args) => {
          await ensureLaunched();
          const response = await browser.getSnapshot({
            interactive: args.interactive,
            compact: args.compact,
            maxDepth: args.depth,
            selector: args.selector,
            cursor: args.cursor,
          });
          const refs = Object.keys(response.refs ?? {}).length;
          const tree = response.tree;
          return textResult(tree + (refs > 0 ? `\n\n(${refs} refs available)` : ''));
        }
      ),

      tool(
        'browser_click',
        'Click an element identified by a ref (@e1) from browser_snapshot, or a CSS selector.',
        {
          selector: z
            .string()
            .describe('Ref from snapshot (e.g., @e1) or CSS selector (e.g., #submit-btn)'),
          new_tab: z
            .boolean()
            .optional()
            .describe('Open link in a new tab instead of current page'),
        },
        async (args) => {
          return run({
            action: 'click',
            selector: args.selector,
            newTab: args.new_tab,
          });
        }
      ),

      tool(
        'browser_fill',
        'Clear and fill a form input. Use a ref from browser_snapshot or a CSS selector.',
        {
          selector: z
            .string()
            .describe('Ref from snapshot (e.g., @e2) or CSS selector (e.g., input[name="email"])'),
          value: z.string().describe('Text to fill into the input'),
        },
        async (args) => {
          return run({
            action: 'fill',
            selector: args.selector,
            value: args.value,
          });
        }
      ),

      tool(
        'browser_type',
        'Type text into a focused element character by character (preserves existing content). ' +
          'Use browser_fill to replace all content instead.',
        {
          selector: z.string().describe('Ref from snapshot (e.g., @e2) or CSS selector'),
          text: z.string().describe('Text to type'),
          delay: z
            .number()
            .nonnegative()
            .optional()
            .describe('Delay in ms between keystrokes (default: 0)'),
        },
        async (args) => {
          return run({
            action: 'type',
            selector: args.selector,
            text: args.text,
            delay: args.delay,
          });
        }
      ),

      tool(
        'browser_screenshot',
        'Take a screenshot of the current page. Returns the file path of the saved screenshot. ' +
          'Use --annotate to overlay numbered labels matching element refs.',
        {
          path: z
            .string()
            .optional()
            .describe('File path to save screenshot (defaults to a temp file)'),
          full_page: z
            .boolean()
            .optional()
            .describe('Capture the full scrollable page (default: viewport only)'),
          annotate: z
            .boolean()
            .optional()
            .describe(
              'Overlay numbered labels on interactive elements. ' +
                'Each label [N] corresponds to ref @eN from browser_snapshot.'
            ),
        },
        async (args) => {
          return run({
            action: 'screenshot',
            path: args.path,
            fullPage: args.full_page,
            annotate: args.annotate,
          });
        }
      ),

      tool(
        'browser_wait',
        'Wait for an element to appear, a time duration, a URL pattern, or a JavaScript condition.',
        {
          selector: z
            .string()
            .optional()
            .describe('Element ref or CSS selector to wait for (e.g., @e1 or #content)'),
          timeout: z
            .number()
            .positive()
            .optional()
            .describe('Milliseconds to wait. If selector is omitted, waits this fixed duration.'),
          text: z.string().optional().describe('Wait for this text to appear anywhere on the page'),
          url: z
            .string()
            .optional()
            .describe('Wait for URL to match this pattern (e.g., "**/dashboard")'),
          load: z
            .enum(['load', 'domcontentloaded', 'networkidle'])
            .optional()
            .describe('Wait for a page load state'),
          fn: z
            .string()
            .optional()
            .describe(
              'Wait for a JavaScript expression to return truthy (e.g., "window.ready === true")'
            ),
        },
        async (args) => {
          await ensureLaunched();
          if (args.url) {
            return runCommand(browser, {
              action: 'waitforurl',
              url: args.url,
              timeout: args.timeout,
            });
          }
          if (args.load) {
            return runCommand(browser, {
              action: 'waitforloadstate',
              state: args.load,
              timeout: args.timeout,
            });
          }
          if (args.fn) {
            return runCommand(browser, {
              action: 'waitforfunction',
              expression: args.fn,
              timeout: args.timeout,
            });
          }
          if (args.text) {
            // Wait for text uses the standard wait with text option via evaluate
            return runCommand(browser, {
              action: 'wait',
              selector: `text=${args.text}`,
              timeout: args.timeout,
            });
          }
          return runCommand(browser, {
            action: 'wait',
            selector: args.selector,
            timeout: args.timeout,
          });
        }
      ),

      tool(
        'browser_eval',
        'Run JavaScript in the browser context and return the result. ' +
          'For complex expressions with nested quotes or multiline code, pass the script directly.',
        {
          script: z.string().describe('JavaScript expression or statement to evaluate'),
        },
        async (args) => {
          return run({
            action: 'evaluate',
            script: args.script,
          });
        }
      ),

      tool(
        'browser_get',
        'Get information from the page: text content, current URL, page title, ' +
          'element attribute, input value, or element count.',
        {
          property: z
            .enum(['text', 'url', 'title', 'attr', 'value', 'html', 'count'])
            .describe(
              'What to get: ' +
                '"text" = element text content, ' +
                '"url" = current page URL, ' +
                '"title" = page title, ' +
                '"attr" = element attribute, ' +
                '"value" = input value, ' +
                '"html" = element innerHTML, ' +
                '"count" = number of matching elements'
            ),
          selector: z
            .string()
            .optional()
            .describe('Element ref or CSS selector (required for text, attr, value, html, count)'),
          attribute: z
            .string()
            .optional()
            .describe('Attribute name (required when property="attr")'),
        },
        async (args) => {
          await ensureLaunched();
          switch (args.property) {
            case 'url':
              return runCommand(browser, { action: 'url' });
            case 'title':
              return runCommand(browser, { action: 'title' });
            case 'text':
              if (!args.selector) return errorResult('"selector" is required for property="text"');
              return runCommand(browser, { action: 'gettext', selector: args.selector });
            case 'html':
              if (!args.selector) return errorResult('"selector" is required for property="html"');
              return runCommand(browser, { action: 'innerhtml', selector: args.selector });
            case 'attr':
              if (!args.selector) return errorResult('"selector" is required for property="attr"');
              if (!args.attribute)
                return errorResult('"attribute" is required for property="attr"');
              return runCommand(browser, {
                action: 'getattribute',
                selector: args.selector,
                attribute: args.attribute,
              });
            case 'value':
              if (!args.selector) return errorResult('"selector" is required for property="value"');
              return runCommand(browser, { action: 'inputvalue', selector: args.selector });
            case 'count':
              if (!args.selector) return errorResult('"selector" is required for property="count"');
              return runCommand(browser, { action: 'count', selector: args.selector });
            default:
              return errorResult(`Unknown property: ${args.property}`);
          }
        }
      ),

      tool(
        'browser_scroll',
        'Scroll the page or a specific element.',
        {
          direction: z.enum(['up', 'down', 'left', 'right']).describe('Scroll direction'),
          amount: z.number().positive().optional().describe('Pixels to scroll (default: 300)'),
          selector: z
            .string()
            .optional()
            .describe('Element ref or CSS selector to scroll within (default: page)'),
        },
        async (args) => {
          return run({
            action: 'scroll',
            direction: args.direction,
            amount: args.amount ?? 300,
            selector: args.selector,
          });
        }
      ),

      tool(
        'browser_press',
        'Press a keyboard key or key combination.',
        {
          key: z
            .string()
            .describe('Key to press (e.g., "Enter", "Tab", "Escape", "Control+a", "ArrowDown")'),
          selector: z
            .string()
            .optional()
            .describe('Element ref or CSS selector to focus before pressing (optional)'),
        },
        async (args) => {
          return run({
            action: 'press',
            key: args.key,
            selector: args.selector,
          });
        }
      ),

      tool(
        'browser_select',
        'Select an option from a <select> dropdown element.',
        {
          selector: z.string().describe('Ref from snapshot (e.g., @e3) or CSS selector'),
          value: z.string().describe('Option value or visible text to select'),
        },
        async (args) => {
          return run({
            action: 'select',
            selector: args.selector,
            values: args.value,
          });
        }
      ),

      tool(
        'browser_close',
        'Close the browser and release all resources. Call this when automation is complete.',
        {},
        async () => {
          if (!launched) return textResult('Browser not open');
          const result = await runCommand(browser, { action: 'close' });
          launched = false;
          return result;
        }
      ),
    ],
  });
}
