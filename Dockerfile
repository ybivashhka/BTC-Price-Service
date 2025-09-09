# Use a small Node.js base image
FROM node:20-alpine

WORKDIR /app

# Copy package manifests and install (no dev deps)
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev || npm install --omit=dev

# Copy source code and static assets
COPY src ./src
COPY public ./public

# Default environment values (can be overridden at runtime)
ENV PORT=3000 \
    SERVICE_FEE_PERCENT=0.01 \
    UPDATE_INTERVAL_MS=10000 \
    SYMBOL=BTCUSDT \
    BINANCE_BASE_URL=https://api.binance.com

EXPOSE 3000

CMD ["node", "src/server.js"]
