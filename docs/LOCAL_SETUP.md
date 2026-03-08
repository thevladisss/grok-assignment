# Local Setup Guide

## Prerequisites

- Node.js 22+
- npm 10+
- MongoDB instance available locally

## Backend Setup

1. Open a terminal in `backend`.
2. Create env file:
   - `cp .env.example .env`
3. Install dependencies:
   - `npm install`
4. Start API:
   - `npm run dev`

Backend runs on `http://localhost:4000` by default.

### Notes

- If `GROK_API_KEY` is not set, keep `ENABLE_MOCK_FALLBACK=true` for demo behavior.
- If you have an xAI key, set `GROK_API_KEY` in `backend/.env` to use live model calls.

## Frontend Setup

1. Open another terminal in `frontend`.
2. Install dependencies:
   - `npm install`
3. Start UI:
   - `npm run dev`

Frontend runs on `http://localhost:5173` and proxies `/api` to backend during local development.

## Quick Smoke Run

1. Open `http://localhost:5173`.
2. Create a lead.
3. Select that lead and run "Run Grok Chain".
4. Verify:
   - lead score/qualification fields update
   - activity timeline receives new entries
   - outreach modal shows subject/body

## Common Issues

- `Mongo connection error`: verify MongoDB is running and `MONGODB_URI` is correct.
- `CORS blocked`: ensure `CLIENT_ORIGIN` matches the frontend URL.
- `Model call failure`: either set a valid `GROK_API_KEY` or keep fallback mode enabled.
