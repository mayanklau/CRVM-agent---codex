# CRVM Agent

CRVM Agent is a Node.js and Angular application for cyber risk, vulnerability, exposure, and workflow operations.

This package has been hardened for production delivery with:

- stable backend startup and graceful shutdown
- health and readiness probes
- safer session and CORS defaults
- environment-driven configuration via `.env.example`
- Docker packaging that avoids shipping live secrets
- release packaging that excludes local logs, temp files, VCS metadata, and database dumps

## Project Layout

- `app/`: Express API and business logic
- `client/`: Angular frontend
- `logs/`: runtime logs
- `temp/`: temporary uploads and generated files

## Backend Requirements

- Node.js 22+
- npm 10+
- Environment variables defined in `.env` or injected by the runtime

## Backend Commands

```bash
npm ci
npm run dev
npm run check
npm start
```

## Frontend Commands

```bash
cd client
npm ci
npm run build:prod
```

## Runtime Endpoints

- `GET /`: service summary
- `GET /healthz`: liveness probe
- `GET /readyz`: readiness probe

## Environment Setup

1. Copy `.env.example` to `.env`.
2. Fill in the required secrets and integration settings.
3. Start the backend with `npm start`.

## Docker

```bash
docker build -t crvm-agent .
docker run --env-file .env -p 3005:3005 crvm-agent
```

## Release Packaging

Run the release script to generate a clean zip without `.git`, real `.env` files, logs, temp assets, or bundled dependencies:

```bash
./scripts/package-release.sh
```
