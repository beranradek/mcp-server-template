# MCP Server Development Patterns

This document contains proven patterns for developing Model Context Protocol (MCP) servers using TypeScript, based on the implementation in this codebase.

## Error Handling Patterns

### Standardized Error Response

```typescript
// Error response pattern
function createErrorResponse(error: Error, operation: string) {
  console.error(`${operation} error:`, error);
  
  return {
    content: [
      {
        type: "text",
        text: `${operation} failed: ${error.message}`,
        isError: true
      }
    ]
  };
}
```

## Security Best Practices

### Input Validation

```typescript
// Always validate inputs with Zod
const inputSchema = z.object({
  query: z.string().min(1).max(1000),
  parameters: z.array(z.string()).optional()
});

// In tool handler
try {
  const validated = inputSchema.parse(params);
  // Use validated data
} catch (error) {
  return createErrorResponse(error, "Input validation");
}
```

## Common Gotchas

### Error Information Leakage
- Don't expose internal system details in error responses
- Log detailed errors server-side, return generic messages to client

This document provides the core patterns for building secure, scalable MCP servers using the proven architecture in this codebase.
