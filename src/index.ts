#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import express, { Request, Response } from "express";
import fetchCookie from "fetch-cookie";
import fs from "fs";
import { HttpProxyAgent } from "http-proxy-agent";
import { HttpsProxyAgent } from "https-proxy-agent";
import nodeFetch from "node-fetch";
import path, { dirname } from "path";
import { SocksProxyAgent } from "socks-proxy-agent";
import { CookieJar, parse as parseCookie } from "tough-cookie";
import { fileURLToPath } from "url";
import { z } from "zod";
import { zodToJsonSchema } from "zod-to-json-schema";
// Add type imports for proxy agents
import { Agent } from "http";
import { Agent as HttpsAgent } from "https";
import { URL } from "url";
import { randomUUID } from "crypto";
import { pino } from "pino";

const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  transport: {
    target: "pino-pretty",
    options: {
      colorize: true,
      levelFirst: true,
      destination: 2,
    },
  },
});

/**
 * Available transport modes for MCP server
 */
enum TransportMode {
  STDIO = "stdio",
  SSE = "sse",
  STREAMABLE_HTTP = "streamable-http",
}

/**
 * Read version from package.json
 */
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const packageJsonPath = path.resolve(__dirname, "../package.json");
let SERVER_VERSION = "unknown";
try {
  if (fs.existsSync(packageJsonPath)) {
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf8"));
    SERVER_VERSION = packageJson.version || SERVER_VERSION;
  }
} catch (error) {
  // Warning: Could not read version from package.json - silently continue
}

const server = new Server(
  {
    name: "better-gitlab-mcp-server",
    version: SERVER_VERSION,
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

const GITLAB_AUTH_COOKIE_PATH = process.env.GITLAB_AUTH_COOKIE_PATH;
const GITLAB_READ_ONLY_MODE = process.env.GITLAB_READ_ONLY_MODE === "true";
const USE_PIPELINE = process.env.USE_PIPELINE === "true";
const SSE = process.env.SSE === "true";
const STREAMABLE_HTTP = process.env.STREAMABLE_HTTP === "true";
const HOST = process.env.HOST || "0.0.0.0";
const PORT = process.env.PORT || 3002;
// Add proxy configuration
const HTTP_PROXY = process.env.HTTP_PROXY;
const HTTPS_PROXY = process.env.HTTPS_PROXY;
const NODE_TLS_REJECT_UNAUTHORIZED = process.env.NODE_TLS_REJECT_UNAUTHORIZED;
const GITLAB_CA_CERT_PATH = process.env.GITLAB_CA_CERT_PATH;

let sslOptions = undefined;
if (NODE_TLS_REJECT_UNAUTHORIZED === "0") {
  sslOptions = { rejectUnauthorized: false };
} else if (GITLAB_CA_CERT_PATH) {
  const ca = fs.readFileSync(GITLAB_CA_CERT_PATH);
  sslOptions = { ca };
}

// Configure proxy agents if proxies are set
let httpAgent: Agent | undefined = undefined;
let httpsAgent: Agent | undefined = undefined;

if (HTTP_PROXY) {
  if (HTTP_PROXY.startsWith("socks")) {
	httpAgent = new SocksProxyAgent(HTTP_PROXY);
  } else {
	httpAgent = new HttpProxyAgent(HTTP_PROXY);
  }
}
if (HTTPS_PROXY) {
  if (HTTPS_PROXY.startsWith("socks")) {
	httpsAgent = new SocksProxyAgent(HTTPS_PROXY);
  } else {
	httpsAgent = new HttpsProxyAgent(HTTPS_PROXY, sslOptions);
  }
}
httpsAgent = httpsAgent || new HttpsAgent(sslOptions);
httpAgent = httpAgent || new Agent();

server.setRequestHandler(ListToolsRequestSchema, async () => {
  // Apply read-only filter first
  const tools0 = GITLAB_READ_ONLY_MODE
	? allTools.filter(tool => readOnlyTools.includes(tool.name))
	: allTools;
  // Toggle wiki tools by USE_GITLAB_WIKI flag
  const tools1 = USE_GITLAB_WIKI
	? tools0
	: tools0.filter(tool => !wikiToolNames.includes(tool.name));
  // Toggle milestone tools by USE_MILESTONE flag
  const tools2 = USE_MILESTONE
	? tools1
	: tools1.filter(tool => !milestoneToolNames.includes(tool.name));
  // Toggle pipeline tools by USE_PIPELINE flag
  let tools = USE_PIPELINE ? tools2 : tools2.filter(tool => !pipelineToolNames.includes(tool.name));

  // <<< START: Gemini $schema >>>
  tools = tools.map(tool => {
	if (tool.inputSchema && typeof tool.inputSchema === "object" && tool.inputSchema !== null) {
	  if ("$schema" in tool.inputSchema) {
		const modifiedSchema = { ...tool.inputSchema };
		delete modifiedSchema.$schema;
		return { ...tool, inputSchema: modifiedSchema };
	  }
	}
	return tool;
  });
  // <<< END: Gemini $schema >>>

  return {
	tools,
  };
});

server.setRequestHandler(CallToolRequestSchema, async request => {
  try {
	if (!request.params.arguments) {
	  throw new Error("Arguments are required");
	}

	// Ensure session is established for every request if cookie authentication is enabled
	if (GITLAB_AUTH_COOKIE_PATH) {
	  await ensureSessionForRequest();
	}
	logger.info(request.params.name);
	switch (request.params.name) {
	  case "fork_repository": {
		if (GITLAB_PROJECT_ID) {
		  throw new Error("Direct project ID is set. So fork_repository is not allowed");
		}
		const forkArgs = ForkRepositorySchema.parse(request.params.arguments);
		try {
		  const forkedProject = await forkProject(forkArgs.project_id, forkArgs.namespace);
		  return {
			content: [{ type: "text", text: JSON.stringify(forkedProject, null, 2) }],
		  };
		} catch (forkError) {
		  logger.error("Error forking repository:", forkError);
		  let forkErrorMessage = "Failed to fork repository";
		  if (forkError instanceof Error) {
			forkErrorMessage = `${forkErrorMessage}: ${forkError.message}`;
		  }
		  return {
			content: [
			  {
				type: "text",
				text: JSON.stringify({ error: forkErrorMessage }, null, 2),
			  },
			],
		  };
		}
	  }

	  case "create_branch": {
		const args = CreateBranchSchema.parse(request.params.arguments);
		let ref = args.ref;
		if (!ref) {
		  ref = await getDefaultBranchRef(args.project_id);
		}

		const branch = await createBranch(args.project_id, {
		  name: args.branch,
		  ref,
		});

		return {
		  content: [{ type: "text", text: JSON.stringify(branch, null, 2) }],
		};
	  }
	  
	  // ... other tools ...

	}
  } catch (error) {
	logger.debug(request.params);
	if (error instanceof z.ZodError) {
	throw new Error(
		`Invalid arguments: ${error.errors
		.map(e => `${e.path.join(".")}: ${e.message}`)
		.join(", ")}`
	);
	}
	throw error;
  }
});

/**
 *  Color constants for terminal output
 */
const colorGreen = "\x1b[32m";
const colorReset = "\x1b[0m";

/**
 * Determine the transport mode based on environment variables and availability
 *
 * Transport mode priority (highest to lowest):
 * 1. STREAMABLE_HTTP
 * 2. SSE
 * 3. STDIO
 */
function determineTransportMode(): TransportMode {
  // Check for streamable-http support (highest priority)
  if (STREAMABLE_HTTP) {
	return TransportMode.STREAMABLE_HTTP;
  }

  // Check for SSE support (medium priority)
  if (SSE) {
	return TransportMode.SSE;
  }

  // Default to stdio (lowest priority)
  return TransportMode.STDIO;
}

/**
 * Start server with stdio transport
 */
async function startStdioServer(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

/**
 * Start server with traditional SSE transport
 */
async function startSSEServer(): Promise<void> {
  const app = express();
  const transports: { [sessionId: string]: SSEServerTransport } = {};

  app.get("/sse", async (_: Request, res: Response) => {
	const transport = new SSEServerTransport("/messages", res);
	transports[transport.sessionId] = transport;
	res.on("close", () => {
	  delete transports[transport.sessionId];
	});
	await server.connect(transport);
  });

  app.post("/messages", async (req: Request, res: Response) => {
	const sessionId = req.query.sessionId as string;
	const transport = transports[sessionId];
	if (transport) {
	  await transport.handlePostMessage(req, res);
	} else {
	  res.status(400).send("No transport found for sessionId");
	}
  });

  app.get("/health", (_: Request, res: Response) => {
	res.status(200).json({
	  status: "healthy",
	  version: SERVER_VERSION,
	  transport: TransportMode.SSE,
	});
  });

  app.listen(Number(PORT), HOST, () => {
	logger.info(`GitLab MCP Server running with SSE transport`);
	const colorGreen = "\x1b[32m";
	const colorReset = "\x1b[0m";
	logger.info(`${colorGreen}Endpoint: http://${HOST}:${PORT}/sse${colorReset}`);
  });
}

/**
 * Start server with Streamable HTTP transport
 */
async function startStreamableHTTPServer(): Promise<void> {
  const app = express();
  const streamableTransports: {
	[sessionId: string]: StreamableHTTPServerTransport;
  } = {};

  // Configure Express middleware
  app.use(express.json());

  // Streamable HTTP endpoint - handles both session creation and message handling
  app.post("/mcp", async (req: Request, res: Response) => {
	const sessionId = req.headers["mcp-session-id"] as string;

	try {
	  let transport: StreamableHTTPServerTransport;

	  if (sessionId && streamableTransports[sessionId]) {
		// Reuse existing transport for ongoing session
		transport = streamableTransports[sessionId];
		await transport.handleRequest(req, res, req.body);
	  } else {
		// Create new transport for new session
		transport = new StreamableHTTPServerTransport({
		  sessionIdGenerator: () => randomUUID(),
		  onsessioninitialized: (newSessionId: string) => {
			streamableTransports[newSessionId] = transport;
			logger.warn(`Streamable HTTP session initialized: ${newSessionId}`);
		  },
		});

		// Set up cleanup handler when transport closes
		transport.onclose = () => {
		  const sid = transport.sessionId;
		  if (sid && streamableTransports[sid]) {
			logger.warn(`Streamable HTTP transport closed for session ${sid}, cleaning up`);
			delete streamableTransports[sid];
		  }
		};

		// Connect transport to MCP server before handling the request
		await server.connect(transport);
		await transport.handleRequest(req, res, req.body);
	  }
	} catch (error) {
	  logger.error("Streamable HTTP error:", error);
	  res.status(500).json({
		error: "Internal server error",
		message: error instanceof Error ? error.message : "Unknown error",
	  });
	}
  });

  // Health check endpoint
  app.get("/health", (_: Request, res: Response) => {
	res.status(200).json({
	  status: "healthy",
	  version: SERVER_VERSION,
	  transport: TransportMode.STREAMABLE_HTTP,
	  activeSessions: Object.keys(streamableTransports).length,
	});
  });

  // Start server
  app.listen(Number(PORT), HOST, () => {
	logger.info(`MCP Server running with Streamable HTTP transport`);
	logger.info(`${colorGreen}Endpoint: http://${HOST}:${PORT}/mcp${colorReset}`);
  });
}

/**
 * Initialize server with specific transport mode
 * Handle transport-specific initialization logic
 */
async function initializeServerByTransportMode(mode: TransportMode): Promise<void> {
  logger.info("Initializing server with transport mode:", mode);
  switch (mode) {
	case TransportMode.STDIO:
	  logger.warn("Starting MCP Server with stdio transport");
	  await startStdioServer();
	  break;

	case TransportMode.SSE:
	  logger.warn("Starting MCP Server with SSE transport");
	  await startSSEServer();
	  break;

	case TransportMode.STREAMABLE_HTTP:
	  logger.warn("Starting MCP Server with Streamable HTTP transport");
	  await startStreamableHTTPServer();
	  break;

	default:
	  // This should never happen with proper enum usage, but TypeScript requires it
	  const exhaustiveCheck: never = mode;
	  throw new Error(`Unknown transport mode: ${exhaustiveCheck}`);
  }
}

/**
 * Initialize and run the server
 * Main entry point for server startup
 */
async function runServer() {
  try {
	const transportMode = determineTransportMode();
	await initializeServerByTransportMode(transportMode);
  } catch (error) {
	logger.error("Error initializing server:", error);
	process.exit(1);
  }
}

// 下記の２行を追記
runServer().catch(error => {
  logger.error("Fatal error in main():", error);
  process.exit(1);
});
