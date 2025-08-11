# Build your own MCP server

## Quick Start

### Prerequisites

- Node.js and npm installed

### Creating your own MCP server

1. Install project dependencies:
   npm install

2. Read CLAUDE.md for MCP development commands and rules.

3. Start building your MCP server:

   1. Fill in requirements/REQUIREMENTS.md with your custom MCP server requirements
   2. Generate PRP (product requirements prompt): `/prp-mcp-create requirements/REQUIREMENTS.md`
   3. Execute AI autocoding by executing generated prompt by an AI agent: `/prp-mcp-execute requirements/generated_prp.md`

🔗 Useful Resources:
   - MCP Specification: https://spec.modelcontextprotocol.io/
   - Examples: See examples/ directory
   - Testing: See tests/ directory

### Test and Deploy

Test with MCP Inspector:
npx @modelcontextprotocol/inspector@latest
Connect to: http://localhost:8792/mcp

### AI Documentation

The `requirements/ai_docs/` folder contains:

- **`mcp_patterns.md`** - Core MCP development patterns and security practices

## Template Architecture

This template provides a complete, production-ready MCP server with:

### Core Components

```
src/
├── index.ts                 # Main authenticated MCP server
└── tools/                  # Implementation of tools
```

### Example Tools

The `examples/` folder shows how to create MCP tools.

### Key Features

- **🛠️ Modular Tools** - Clean separation of concerns with central registration
- **🧪 Testing** - Comprehensive validation from TypeScript to deployment

## 🔍 Key Files to Understand

### Implementation Patterns

- **`src/index.ts`** - Complete MCP server

### Configuration & Deployment

- **`.dev`** - Environment variable template (use .dev.example as a starting point)
- **`CLAUDE.md`** - Implementation guidelines and patterns
