---
name: "MCP Server PRP (Product Requirements Prompt) Template"
description: This template is designed to provide a production-ready Model Context Protocol (MCP) server using the proven patterns from this codebase.
---

## Purpose

Template optimized for AI agents to implement production-ready Model Context Protocol (MCP) servers, using the proven patterns from this codebase.

## Core Principles

1. **Context is King**: Include ALL necessary MCP patterns, authentication flows, and deployment configurations
2. **Validation Loops**: Provide executable tests from TypeScript compilation to production deployment
3. **Security First**
4. **Production Ready**: Include monitoring, error handling, and deployment automation

---

## Goal

Build a production-ready MCP (Model Context Protocol) server with:

- [SPECIFIC MCP FUNCTIONALITY] - describe the specific tools and resources to implement
- [ADDITIONAL FEATURES] - any specific features beyond the base functionality

## Why

- **Developer Productivity**: Enable secure AI assistant access to [SPECIFIC DATA/OPERATIONS]
- **Integration**: [HOW THIS FITS WITH EXISTING SYSTEMS]
- **User Value**: [SPECIFIC BENEFITS TO END USERS]

## What

### MCP Server Features

**Core MCP Tools:**

- Each feature/domain gets its own tool registration file (e.g., `gitlab-tools.ts`, `analytics-tools.ts`)
- User authentication and permission validation happens during tool registration
- Comprehensive error handling and logging
- [DOMAIN-SPECIFIC TOOLS] - tools specific to your use case

**Deployment & Monitoring:**

- Environment-based configuration (development vs production)
- Real-time logging and alerting

### Success Criteria

- [ ] MCP server passes validation with MCP Inspector
- [ ] TypeScript compilation succeeds with no errors
- [ ] Local development server starts and responds correctly
- [ ] Error handling provides user-friendly messages without leaking system details
- [ ] [DOMAIN-SPECIFIC SUCCESS CRITERIA]

## All Needed Context

### Documentation & References (MUST READ)

```yaml
# CRITICAL MCP PATTERNS - Read these first
- docfile: product_requirements/ai_docs/mcp_patterns.md
  why: Core MCP development patterns, security practices, and error handling

# Code examples

# EXAMPLE MCP TOOLS - Look here how to create and register new tools
- file: examples/gitlab-mcp-index.ts
  why: Example tools for MCP server

# EXISTING CODEBASE PATTERNS - Study these implementations
- file: src/index.ts
  why: Complete MCP server with tools - MIRROR this pattern

# OFFICIAL MCP DOCUMENTATION
- url: https://modelcontextprotocol.io/docs/concepts/tools
  why: MCP tool registration and schema definition patterns

- url: https://modelcontextprotocol.io/docs/concepts/resources
  why: MCP resource implementation if needed
```

### Current Codebase Tree (Run `tree -I node_modules` in project root)

```bash
# INSERT ACTUAL TREE OUTPUT HERE
/
├── src/
│   ├── index.ts                 # Main MCP server ← STUDY THIS
│   └── tools/                  # Tools implementation
├── product_requirements/
│   ├── templates/prp_mcp_base.md  # This template
│   └── ai_docs/                   # Implementation guides ← READ ALL
├── examples/                   # Example tool implementations
│   ├── gitlab-mcp-index.ts       # Example of MCP server and its tools
├── package.json                # Dependencies
└── tsconfig.json               # TypeScript config
```

## Implementation Blueprint

### Data Models & Types

Define TypeScript interfaces and Zod schemas for type safety and validation.

```typescript
// User props (passed to tools, can contain user data)
type Props = {
};

// MCP tool input schemas (customize for your tools)
const YourToolSchema = z.object({
  param1: z.string().min(1, "Parameter cannot be empty"),
  param2: z.number().int().positive().optional(),
  options: z.object({}).optional(),
});

// Environment interface (add your variables). Not needed for all MCP servers (?).
interface Env {
  // YOUR_SPECIFIC_ENV_VAR: string;
}
```

### List of Tasks (Complete in order)

```yaml
Task 1 - MCP Server Implementation:
  MODIFY/IMPLEMENT src/index.ts

  CREATE tool modules:
    - CREATE new tool files
    - EXPORT registration functions
    - USE Zod schemas for input validation
    - IMPLEMENT proper error handling with createErrorResponse

  REGISTER all tools

Task 2 - Database Integration (if needed):
  Not needed.

Task 3 - Environment Configuration:
  Nothing required for our MCP server

Task 4 - Local Testing:
  TEST basic functionality:
    - RUN local server
    - VERIFY server starts without errors
    - VERIFY MCP endpoint: http://localhost:<port>/mcp
```

## Validation Gate

### Level 1: TypeScript & Configuration

```bash
# CRITICAL: Run these FIRST - fix any errors before proceeding
npm run type-check                 # TypeScript compilation

# Expected: No TypeScript errors
# If errors: Fix type issues, missing interfaces, import problems
```

### Level 2: Local Development Testing

```bash
# Start local development server (should be added into dependencies if not already present)

# Test MCP endpoint (should return server info)
curl -v http://localhost:<port>/mcp

# Expected: Server starts, MCP responds with server info
# If errors: Check console output, verify environment variables, fix configuration
```

### Level 3: Unit test each feature, function, and file, following existing testing patterns if they are there.

```bash
npm run test
```

Run unit tests with the above command (Vitest) to make sure all functionality is working.

## Final Validation Checklist

### Core Functionality

- [ ] TypeScript compilation: `npm run type-check` passes
- [ ] Unit tests pass: `npm run test` passes
- [ ] Local server starts and runs without errors
- [ ] MCP endpoint responds: `curl http://localhost:8792/<port>` returns server info

---

## Desing Patterns to Follow

### KISS (Keep It Simple, Stupid)

- Simplicity should be a key goal in design
- Choose straightforward solutions over complex ones whenever possible
- Simple solutions are easier to understand, maintain, and debug

### YAGNI (You Aren't Gonna Need It)

- Avoid building functionality on speculation
- Implement features only when they are needed, not when you anticipate they might be useful in the future

### Open/Closed Principle

- Software entities should be open for extension but closed for modification
- Design systems so that new functionality can be added with minimal changes to existing code

## Anti-Patterns to Avoid

### MCP-Specific

- ❌ Don't skip input validation with Zod - always validate tool parameters
- ❌ Don't hardcode user permissions - use configurable permission systems (if applicable)

### Development Process

- ❌ Don't skip the validation loops - each level catches different issues
- ❌ Don't deploy without monitoring - implement logging and error tracking
- ❌ Don't ignore TypeScript errors - fix all type issues before deployment
