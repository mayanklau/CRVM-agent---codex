FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund

FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app

RUN apk add --no-cache tini wget \
    && addgroup -S crvm \
    && adduser -S -G crvm crvm

COPY --chown=crvm:crvm --from=deps /app/node_modules ./node_modules
COPY --chown=crvm:crvm . .

RUN mkdir -p /app/logs /app/temp \
    && chown -R crvm:crvm /app

USER crvm

EXPOSE 3005
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 CMD wget -qO- http://127.0.0.1:3005/healthz || exit 1

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "index.js"]
