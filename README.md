# Grok SDR Demo

Working prototype of a Grok-powered Sales Development Representative (SDR) workflow.

Stack:
- `frontend`: React + Vite + Tailwind
- `backend`: Express + Mongoose + OpenAI-compatible SDK for xAI/Grok
- `database`: MongoDB

## Features

- Lead management: create, list, update, soft-delete
- Search/filter leads in UI
- Stage transitions with reason tracking
- Activity timeline per lead
- End-to-end Grok chain: qualification -> score -> personalized outreach
- Resilience controls: schema validation, retry/backoff, circuit breaker, fallback mode
- Model evaluation runner and latest comparison report

## Local Setup

### Prerequisites
- Node.js 22+
- npm 10+
- MongoDB running locally (or Docker for database only)

### 1) Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

`GROK_API_KEY` is optional for fallback-only mode (`ENABLE_MOCK_FALLBACK=true`).

### 2) Frontend
```bash
cd frontend
npm install
npm run dev
```

App URLs:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`

## Containerized Deployment

This repository includes:
- `backend/Dockerfile`
- `frontend/Dockerfile`
- `docker-compose.yml`

Run everything locally with one command:
```bash
docker compose up --build
```

Service URLs:
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:4000`
- MongoDB: `mongodb://localhost:27017`
- Mongo Express: `http://localhost:8081`

Optional runtime overrides:
```bash
GROK_API_KEY=your_key_here docker compose up --build
```

## API Overview

- System
  - `GET /api/health`
  - `GET /api/config`
- Leads
  - `POST /api/leads`
  - `GET /api/leads`
  - `GET /api/leads/:leadId`
  - `PATCH /api/leads/:leadId`
  - `DELETE /api/leads/:leadId`
- Pipeline and Activity
  - `POST /api/leads/:leadId/transition`
  - `GET /api/leads/:leadId/activity`
- Outreach
  - `GET /api/leads/:leadId/outreach`
  - `PATCH /api/leads/:leadId/outreach`
  - `GET /api/leads/outreach`
- Grok Chain
  - `POST /api/leads/:leadId/grok/chain`
- Evaluation
  - `POST /api/evals/runs`
  - `GET /api/evals/runs`
  - `GET /api/evals/runs/:runId`
  - `GET /api/evals/reports/latest`

## Architecture

```mermaid
flowchart LR
  UI[React Frontend] --> API[Express API]
  API --> LEADS[Lead Domain Services]
  API --> ORCH[Qualification Orchestrator]
  API --> EVAL[Evaluation Service]
  LEADS --> MDB[(MongoDB)]
  ORCH --> GROK[xAI Grok API]
  ORCH --> FALLBACK[Fallback Generator]
  EVAL --> GROK
  EVAL --> MDB
```

More details: `docs/ARCHITECTURE.md`

## Trade-offs

- Synchronous evaluation runs are simple for demo flow, but not ideal for larger workloads.
- Circuit breaker state is in-memory and local to a single backend instance.
- Fallback mode improves reliability for demos, but generated content is less realistic than live model output.

## Additional Documentation

- `docs/LOCAL_SETUP.md`
- `docs/ARCHITECTURE.md`
- `docs/EVALUATION.md`
- `docs/DEMO.md`
- `docs/SMOKE_TESTS.md`
# grok-assignment
