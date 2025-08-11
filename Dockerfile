FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files and install all dependencies (including dev dependencies for build)
COPY package*.json ./
RUN npm ci --ignore-scripts && npm cache clean --force

# Copy source code and build
COPY . .
RUN rm -rf dist && npm run build

FROM node:20-alpine AS release

WORKDIR /app

# Copy built application and dependencies
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S mcpuser -u 1001 -G nodejs

# Set ownership and switch to non-root user
RUN chown -R mcpuser:nodejs /app
USER mcpuser

# Expose port for HTTP/SSE transports
EXPOSE 3002

# Add health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3002/health || exit 1

ENV NODE_ENV=production

CMD ["node", "dist/src/index.js"]