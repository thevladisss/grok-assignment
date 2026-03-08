# 4-5 Minute Demo Script

## 1) Setup and reliability framing (30-45 sec)

- Open dashboard and show health cards.
- Highlight Mongo connectivity and Grok/circuit status.
- Explain fallback mode for demo continuity.

## 2) Lead workflow (60 sec)

- Click seed endpoint from API tool or run `POST /api/dev/seed`.
- Show lead list populated.
- Select one lead and open detail panel.

## 3) Grok chain (90 sec)

- Trigger `Run Grok Chain`.
- Show updated qualification, score, and generated outreach.
- Open activity timeline and point out auditable events for each chain step.

## 4) Pipeline progression (45 sec)

- Move selected lead to next stage with a business reason.
- Show stage change reflected in list and timeline.

## 5) Model evaluation framework (60 sec)

- Run evaluation (`Run Eval` button or `POST /api/evals/runs`).
- Show latest report with winner model and recommendation.
- Explain metrics: accuracy, relevance, latency, and failure tags.

## 6) Wrap-up (30 sec)

- Summarize architecture and resilience decisions.
- Mention Docker reproducibility (`docker compose up --build`) and docs location.

