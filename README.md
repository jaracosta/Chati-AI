# Chati-AI

Chat with characters: you create a character (or pick a ready-made one) and
roleplay with it in text or voice. Each character keeps its own memory, voice
and look. Live at <https://chati-ai.com>.

- **Server:** Node + Express (`server.js`). It calls the AI models
  (OpenRouter for the characters, OpenAI for memory, audio and transcription,
  ElevenLabs for voices, fal or OpenRouter for images).
- **Browser app:** plain HTML, CSS and JS in `public/` (no build step). It is
  the only folder the server serves.
- **Accounts and sync:** Supabase (Auth, Postgres with row level security,
  Storage, Realtime). Every `/api/*` route needs a signed-in account.

## Project layout

```
server.js            Express server and the /api routes
*.js (root)          Server modules (prompt, model providers, memory, voices…)
public/              The browser app: index.html, sw.js, scripts, styles, assets/
supabase/migrations/ Database and storage rules (row level security)
scripts/             One-off tools (version sync, starter art)
tests/               node:test tests (npm test)
```

## Requirements

- Node.js 18.11 or newer (see `engines` in `package.json`)
- A Supabase project (this app uses `pqnebvtbxwpizhzvrisu`)
- API keys for the AI services you want to use (at least OpenRouter or OpenAI)

## Install and run

```bash
npm install
cp .env.example .env     # then fill in your keys
npm run dev              # restarts on changes; or: npm start
```

Open <http://localhost:3000>.

To try the app locally without signing in, set `API_AUTH=off` in `.env`.
Never use that on a public server.

## Tests

```bash
npm test
```

The tests use mock models, so they need no API keys and no network.

## Environment variables

Only the keys are secrets. Put them in `.env` locally, or in the host's
environment settings (Render). Never commit them.

### Keys

| Variable | What it is for |
| --- | --- |
| `OPENROUTER_API_KEY` | Character replies (main chat models) |
| `OPENAI_API_KEY` | Memory, audio and transcription (and chat if OpenRouter isn't set) |
| `ELEVENLABS_API_KEY` | Character voices, voice design and cloning (optional) |
| `FAL_KEY` | Image generation through fal (optional) |

### Models

| Variable | What it picks |
| --- | --- |
| `OPENROUTER_MODEL` | Characters in the **Filter** level |
| `NO_FILTER_MODEL` | Characters in **No Filter** (default `anthracite-org/magnum-v4-72b`) |
| `ADULT_MODEL` | Characters in **Adult** (18+ after accepting the terms) |
| `ADULT_BASE_URL` / `ADULT_API_KEY` | Optional: send **Adult** to its own OpenAI-compatible provider (e.g. `https://api.featherless.ai/v1`). If it fails, `OPENROUTER_FALLBACK_MODEL` answers |
| `OPENROUTER_FALLBACK_MODEL` | Used when the main model fails or doesn't start answering |
| `OPENROUTER_MEMORY_MODEL`, `OPENAI_MEMORY_MODEL` | Writes the long-term memory summaries |
| `CHATI_MODEL` | Chati, the assistant robot |
| `CANON_MODEL`, `CANON_WEB_SEARCH` | Reads how canon characters talk |
| `VISION_MODEL` | Describes photos and video frames for text-only models |
| `IMAGE_PROVIDER`, `IMAGE_MODEL`, `IMAGE_PROMPT_MODEL`, `FAL_MODEL`, `FAL_MODEL_NAME`, `FAL_REFERENCE_MODEL` | Image generation |
| `OPENAI_MODEL`, `OPENAI_AUDIO_MODEL`, `OPENAI_TRANSCRIBE_MODEL` | OpenAI chat, audio and transcription models |
| `ELEVENLABS_MODEL`, `ELEVENLABS_CALL_MODEL`, `ELEVENLABS_DESIGN_MODEL`, `ELEVENLABS_STABILITY` | Voice settings |

### Server

| Variable | Default | What it does |
| --- | --- | --- |
| `PORT` | `3000` | Port to listen on |
| `NODE_ENV` | `development` | `production` turns on long browser caching |
| `TRUST_PROXY` | `0` | Set to `1` behind a trusted proxy (Render) so rate limits see real IPs |
| `JSON_BODY_LIMIT` | `8mb` | Largest request body. Big media goes through Supabase Storage instead |
| `API_AUTH` | on | `off` disables the sign-in check on `/api/*` (local development only) |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | the Chati-AI project | Project the server checks sign-ins and uploads against |
| `API_RATE_LIMIT_WINDOW_MS` | `600000` | Rate-limit window (10 minutes) |
| `CHAT_RATE_LIMIT_MAX`, `MEMORY_RATE_LIMIT_MAX`, `CHATI_RATE_LIMIT_MAX`, `IMAGE_RATE_LIMIT_MAX` | see `server.js` | Requests allowed per window |
| `CHAT_TEMPERATURE`, `CHAT_REASONING`, `CHAT_FIRST_TOKEN_TIMEOUT_MS`, `OPENAI_TIMEOUT_MS`, `SENSE_TIMEOUT_MS`, `OPENROUTER_PROVIDER_SORT`, `OPENROUTER_BASE_URL`, `ELEVENLABS_BASE_URL` | see the code | Fine tuning |

## Supabase

The rules live in `supabase/migrations/`. Every table has row level security,
so each user reads and writes only their own rows. Storage buckets are
private, with one folder per user:

- `character-media`: character pictures and videos
- `chat-media`: voice notes, videos and voice samples sent to the server
  (`20261225120000_chat_media_bucket.sql`)

Apply a new migration from the Supabase dashboard (SQL editor) or with
`supabase db push`.

## Releasing a new front-end version

The front end uses one version everywhere: the `?v=` on every file and the
service worker cache name. Both come from `package.json`:

```bash
npm version patch --no-git-tag-version   # runs scripts/sync-version.mjs
```

A test fails if the versions drift apart.

## Deploying (Render)

Render runs `npm install` and `npm start` from `main` and checks `/health`.
Set the environment variables in the service's **Environment** tab.
