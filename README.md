# ATOMA — Science, at your fingertips.

A React and TypeScript science platform with twelve guided molecule-building activities, a simplified 101 binary-encoding activity, and a 26-molecule 3D catalog.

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

## AI and contact setup

The browser uses the Supabase project URL and publishable/anon key to call the Edge Functions. If `VITE_AI_ENDPOINT` or `VITE_CONTACT_ENDPOINT` is left blank, ATOMA derives the URLs from `VITE_SUPABASE_URL`. Set these same `VITE_` values in the Vercel project’s Environment Variables and rebuild after changing them.

1. In Supabase, copy the project URL and publishable/anon key into `.env.local` and Vercel:

   ```text
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-publishable-or-anon-key
   ```

2. Link the project and apply the database migrations (the latest one creates the rate-limit table used by both functions):

   ```powershell
   npx supabase login
   npx supabase link --project-ref your-project-ref
   npx supabase db push
   ```

3. Add provider credentials as **Supabase secrets**, never as `VITE_` variables or browser code:

   ```powershell
   npx supabase secrets set AI_API_KEY="your-Gemini-API-key"
   npx supabase secrets set AI_MODEL="gemini-4-hydrogen"
   npx supabase secrets set RESEND_API_KEY="your-Resend-API-key"
   npx supabase secrets set CONTACT_TO="your-destination@example.com"
   npx supabase secrets set CONTACT_FROM="ATOMA <contact@your-verified-domain.com>"
   npx supabase secrets set RATE_LIMIT_SALT="a-long-random-secret-value"
   npx supabase secrets set ALLOWED_ORIGINS="https://your-vercel-domain.vercel.app,http://localhost:5173"
   ```

   Get a Gemini API key from Google AI Studio. In Resend, verify the sender domain used by `CONTACT_FROM`; `CONTACT_TO` is the inbox that receives messages.    `AI_MODEL` defaults to `gemini-4-hydrogen`. Use a unique random `RATE_LIMIT_SALT` and keep it private. `ALLOWED_ORIGINS` is optional; when set, list the exact website origins allowed to call the functions.

4. Deploy both functions:

   ```powershell
   npx supabase functions deploy atoma-ai
   npx supabase functions deploy atoma-contact
   ```

The contact function validates submissions, limits each IP to three messages per hour, and sends plain-text email through Resend. The AI function limits each IP to twenty questions per minute and returns `{ "reply": "..." }`. Both keep provider credentials on the server. If a function reports a rate-limit setup error, confirm `npx supabase db push` completed and that the function runtime provides its standard service-role database access.

For a custom server instead, `VITE_AI_ENDPOINT` must accept `{ "message": "...", "history": [] }` and return `{ "reply": "..." }`; `VITE_CONTACT_ENDPOINT` must validate requests, rate-limit them, and send email using server-side credentials.

`VITE_HAND_MODEL_URL` optionally selects a custom Hand Landmarker model. The default is `/models/hand_landmarker.task`.

## Supabase

Apply all files in `supabase/migrations/` from the Supabase SQL editor or CLI:

```powershell
supabase db push
```

The migration creates profiles, progress, attempts, achievements, foreign keys, indexes, and Row Level Security policies.