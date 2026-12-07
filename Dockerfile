# WanderWays trip-search API image
FROM node:22-bookworm-slim

ENV NODE_ENV=production
WORKDIR /app

# Install production dependencies first so this layer is cached
# until package.json / package-lock.json change.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy only the application code (see .dockerignore).
COPY src ./src

# Run as the unprivileged "node" user (uid 1000) that ships with the
# official Node image - the process never runs as root.
USER node

EXPOSE 3000

# Container-level health check: /health returns 200 only when the database answers.
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://localhost:3000/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

# Exec form so node is PID 1 and receives SIGTERM from "docker compose stop".
CMD ["node", "src/server.js"]
