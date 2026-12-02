# ==========================================
# Base Stage: Shared dependencies
# ==========================================
FROM node:22-alpine AS base

WORKDIR /app

COPY package*.json ./
RUN npm ci

# ==========================================
# Development Stage: Live reload on port 4100
# ==========================================
FROM base AS development

WORKDIR /app

COPY . .

ENV NODE_ENV=development
ENV PORT=4100

EXPOSE 4100

CMD ["npx", "ng", "serve", "--host", "0.0.0.0", "--port", "4100", "--allowed-hosts"]

# ==========================================
# Builder Stage: Build SSR application
# ==========================================
FROM base AS builder

WORKDIR /app

COPY . .

RUN npm run build

# ==========================================
# Production Stage: SSR Node runner on port 4000
# ==========================================
FROM node:22-alpine AS production

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=4000

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/dist ./dist

# Install production-only dependencies
RUN npm ci --omit=dev --ignore-scripts

EXPOSE 4000

CMD ["node", "dist/meety/server/server.mjs"]
