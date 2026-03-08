# Smoke Test Checklist

## Prerequisites

- Mongo running locally or through Docker compose.
- Backend running on `http://localhost:4000`.
- Frontend running on `http://localhost:5173`.

## API Smoke Tests

1. Health and config
   - `curl http://localhost:4000/api/health`
   - `curl http://localhost:4000/api/config`
2. Seed demo leads
   - `curl -X POST http://localhost:4000/api/dev/seed`
3. List leads
   - `curl http://localhost:4000/api/leads`
4. Create lead
   - `curl -X POST http://localhost:4000/api/leads -H "Content-Type: application/json" -d '{"firstName":"Test","lastName":"Lead","email":"test.lead@example.com","company":"Acme","title":"VP Sales"}'`
5. Run Grok chain
   - `curl -X POST http://localhost:4000/api/leads/<leadId>/grok/chain -H "Content-Type: application/json" -d '{"objective":"qualify_and_outreach"}'`
6. Transition stage
   - `curl -X POST http://localhost:4000/api/leads/<leadId>/transition -H "Content-Type: application/json" -d '{"stage":"qualified","reason":"Strong ICP match"}'`
7. Activity timeline
   - `curl http://localhost:4000/api/leads/<leadId>/activity`
8. Evaluation
   - `curl -X POST http://localhost:4000/api/evals/runs -H "Content-Type: application/json" -d '{"models":["grok-3","grok-4-fast-reasoning","grok-4-fast-non-reasoning"]}'`
   - `curl http://localhost:4000/api/evals/reports/latest`

## Frontend Smoke Tests

- Create a lead from the dashboard form.
- Select a lead and run Grok chain.
- Move stage and verify activity entries appear.
- Run evaluation and verify winner/recommendation appears.

