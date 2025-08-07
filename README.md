# Build your own MCP server

## Quick Start

### Prerequisites

- Node.js and npm installed

### Preparation

1. Install dependencies:
   npm install

2. Set up your environment:
   # Create environment template (if needed)
   cp .env.example .env
   # Edit .env with your configuration

3. Start building your MCP server:
   # 1. Edit product_requirements/PRODUCT_REQUIREMENTS.md with your server requirements
   # 2. Generate PRP: /prp-mcp-create product_requirements/PRODUCT_REQUIREMENTS.md
   # 3. Execute PRP: /prp-mcp-execute product_requirements/generated_prp.md

4. Development workflow:
   # Run tests
   npm test
   
   # Start development server
   npm run dev
   
   # Build for production
   npm run build

5. Read the documentation:
   # Check CLAUDE.md for MCP development rules

🔗 Useful Resources:
   - MCP Specification: https://spec.modelcontextprotocol.io/
   - Examples: See examples/ directory
   - Testing: See tests/ directory

Happy MCP server building!

### Test and Deploy

Test with MCP Inspector:
npx @modelcontextprotocol/inspector@latest
Connect to: http://localhost:8792/mcp

### AI Documentation

The `product_requirements/ai_docs/` folder contains:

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

- **`.dev.vars.example`** - Environment variable template
- **`CLAUDE.md`** - Implementation guidelines and patterns
