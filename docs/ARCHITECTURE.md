# Architecture and Trade-offs

## High-level Design

The system is split into:
- `frontend` (React UI): user workflows for lead management and model operations
- `backend` (Express API): domain logic, orchestration, evaluation
- `MongoDB`: persistent storage for leads, activities, outreaches, eval runs

## Backend Structure

- `routes/`: API endpoint declarations
- `controllers/`: request/response orchestration layer
- `services/`: business logic (lead operations, Grok orchestration, evaluations)
- `repositories/`: data access layer over Mongoose models
- `models/`: Mongo schemas for lead, outreach, activity, eval run
- `validators/`: Zod schemas for input/output constraints
- `middleware/`: request id and error handling
- `config/`: environment parsing and public config shape

This structure keeps transport logic (`controllers`) separate from domain logic (`services`) and data access (`repositories`).

## Runtime Flow

1. UI triggers API request.
2. Route -> controller validates and forwards payload.
3. Service performs domain steps:
   - read/write via repository
   - call Grok adapter where needed
   - append lead activity for traceability
4. Controller returns structured JSON response.

## Grok and Resilience Pattern

Lead chain calls use guarded model access:
- retries with backoff for transient failures
- circuit breaker to avoid repeated failing calls
- fallback generation path for uninterrupted user flow

This gives predictable demo behavior even without external model availability.

## Trade-offs

- **Synchronous evaluation runs**
  - Pros: simple execution model, immediate feedback in demo.
  - Cons: request latency grows with dataset/model count.
  - Next step: move eval runs to background workers + status polling.

- **In-memory breaker state**
  - Pros: minimal dependencies and easy implementation.
  - Cons: per-instance state only; not shared in horizontal scaling.
  - Next step: externalize breaker state to Redis or similar.

- **Mongo-first document model**
  - Pros: fast iteration for evolving lead/outreach payloads.
  - Cons: weaker relational constraints than SQL-based schema.
  - Next step: add stricter schema migrations and domain invariants.

- **Fallback-first reliability**
  - Pros: demo always works without third-party availability.
  - Cons: fallback outputs are less representative of production quality.
  - Next step: add clear response metadata and dashboarding for fallback rate.
