# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# MCP Server Template

This is a production-ready MCP (Model Context Protocol) server template built with Node.js and TypeScript.

## Development Commands

```bash
# Install dependencies
npm install

# Development workflow
npm run dev                 # Build and run server
npm run watch              # Watch mode for development
npm run build              # Build for production

# Code quality
npm run type-check         # TypeScript validation
npm run lint               # ESLint validation 
npm run lint:fix           # Auto-fix lint issues
npm run format             # Format with Prettier
npm run format:check       # Check formatting

# Testing
npm test                   # Run tests with Vitest
npm run test:ui            # Run tests with UI
npm run test:run           # Run tests once
```

## Project Architecture

### Core Structure
- `src/index.ts` - Main MCP server with multi-transport support (stdio, SSE, streamable-http)
- `src/tools/` - Modular tool implementations (currently empty template)
- `src/types.ts` - Shared TypeScript types and response helpers
- `examples/` - Reference implementations (DO NOT import from here)

### Transport Modes
The server supports three transport modes determined by environment variables:
1. **Streamable HTTP** (`STREAMABLE_HTTP=true`) - HTTP endpoint at `/mcp`
2. **SSE** (`SSE=true`) - Server-sent events at `/sse` 
3. **STDIO** (default) - Standard input/output for CLI usage

### Environment Configuration
- Create `.dev.vars` from `.dev.vars.example` for local development
- Key variables: `GITLAB_AUTH_COOKIE_PATH`, `GITLAB_READ_ONLY_MODE`, `USE_PIPELINE`
- Proxy support via `HTTP_PROXY`/`HTTPS_PROXY` environment variables

## MCP Development Standards

### Tool Implementation Pattern
All tools must follow these patterns from `src/types.ts`:
- Use `createSuccessResponse(message, data)` for successful operations
- Use `createErrorResponse(message, details)` for errors
- Validate all inputs with Zod schemas
- Handle errors gracefully with try/catch blocks

### Code Quality Requirements
- TypeScript strict mode enabled
- All tools must have Zod validation schemas
- Use structured logging with Pino logger
- Follow KISS and YAGNI, Open/Closed principles

### Testing
- Vitest configured for unit testing
- Test setup in `tests/setup.ts`
- Use MCP Inspector for integration testing: `npx @modelcontextprotocol/inspector@latest`

## Key Implementation Notes

### Server Architecture
- Multi-transport MCP server with session management
- Modular tool registration system (currently GitLab-focused but templated)
- Built-in health check endpoints for HTTP transports
- Cookie-based authentication support

### Security Features
- Input validation with Zod
- Proxy agent support for corporate environments
- SSL certificate customization
- Read-only mode enforcement

## Integration with Claude Desktop

```json
{
  "mcpServers": {
    "your-mcp-server": {
      "command": "npx",
      "args": ["mcp-remote", "http://localhost:3002/mcp"],
      "env": {}
    }
  }
}
```