# Evaluation Framework

## Objective

Measure Grok model performance for SDR tasks using a repeatable dataset-driven process.

## Dataset

The evaluation dataset lives in:

- `backend/src/data/eval-dataset.js`

It includes 10 lead scenarios with:

- expected qualification label
- expected score benchmark
- realistic role/company context

## Models Compared

Configured from env or request payload, typically:

- `grok-3`
- `grok-4-fast-reasoning`
- `grok-4-fast-non-reasoning`

## Metrics

- **Accuracy**: qualification match rate
- **Relevance**: average relevance rubric score (1-5)
- **Latency**: average response time per model
- **Score drift**: distance from expected benchmark score
- **Failure tags**:
  - `qualification_mismatch`
  - `score_drift`
  - `fallback`

## Endpoints

- Run evaluation: `POST /api/evals/runs`
- List runs: `GET /api/evals/runs`
- Run details: `GET /api/evals/runs/:runId`
- Latest report: `GET /api/evals/reports/latest`

## Prompt Iteration Guidance

Use latest report failure tags and per-model metrics to tune prompts:

- High `qualification_mismatch` -> improve ICP decision criteria instructions.
- High `score_drift` -> add stricter numeric scoring rubric and examples.
- High fallback rate -> reduce timeout/retry aggressiveness or improve key/network reliability.

