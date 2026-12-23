# ATOMA — Science, at your fingertips.

A React and TypeScript science platform that preserves the original H₂O, CO₂, CH₄, and 101 binary-encoding experiments.

## Development

```powershell
npm install
npm run dev
npm run build
npm test
```

For camera access, run the app on localhost or HTTPS.

## Environment

Copy `.env.example` to `.env.local`. Supabase credentials are optional:

```text
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Guest progress is stored locally. No camera frames or hand landmarks are transmitted.

## External integrations

- `VITE_AI_ENDPOINT`: server-side AI endpoint. It must keep provider API keys private and return JSON `{ "reply": "..." }`.
- `VITE_CONTACT_ENDPOINT`: server-side contact endpoint. It must validate input, apply rate limits, and send email using private provider credentials.
- `VITE_HAND_MODEL_URL`: optional custom Hand Landmarker model URL. The default is `/models/hand_landmarker.task`.

## Supabase

Apply `supabase/migrations/202612220001_initial.sql` from the Supabase SQL editor or CLI:

```powershell
supabase db push
```

The migration creates profiles, progress, attempts, achievements, foreign keys, indexes, and Row Level Security policies.