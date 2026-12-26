# AGENTS.md — instructions for coding agents

Read this first, then the docs. This file applies to any AI coding agent
(Claude Code, Codex, Cursor, etc.) working in this repo. `CLAUDE.md` carries
the same context tailored for Claude Code; keep the two consistent.

## Project summary

**Deewar Bolti Hai — a house you can ask.** Indian homes have no memory:
pipes/wires are buried in plaster and only the mistri knows where. Before
plastering, photograph each wall while the plumber/electrician explains it
in his own language (Hindi/Odia/Hinglish). Sarvam STT transcribes; pipe/wire
paths are traced on the photo with danger/safe zones. Years later the owner
asks by voice ("Yahan TV laga sakta hoon?"), sees the old photo with zones,
hears the mistri's original voice, and gets a spoken answer (Sarvam TTS).
Also remembers main valve, paint codes, tile batches, waterproofing.

Built for the **Sarvam Year-End Hackathon (25–29 Dec 2026, submit 29 Dec;
event ends 30 Dec 00:00)** by Utkal (owner) with teammate Abhishek
(collaborator). Private repo: `uk-2149/deewar-bolti-hai`.

**The loop that is the product — capture → zones → ask → mistri playback —
is never cut.** Cut order and day plan: `docs/REQUIREMENTS.md` §4–5.

## Read before coding

- `docs/PRODUCT.md` — personas, scenario, onboarding, MVP scope, non-goals.
- `docs/TECHNICAL.md` — stack, data model, wall-cm coordinates, Sarvam API.
- `docs/REQUIREMENTS.md` — numbered FR/NFR + acceptance criteria. Build to
  these; reference FR numbers in commits/PRs where useful.
- `docs/BUSINESS.md` — model/distribution/risks (pitch context; don't build
  business features).
- `data/sample-home.json` — seeded sample home; current source of truth for
  data field names.

## Stack & commands

- Next.js 15 (App Router) + React 19 + TypeScript 5 + Tailwind CSS 4.
- Sarvam AI: STT `saaras:v4` ✅ integrated; TTS/LLM 📋 planned.
- No DB yet: seeded JSON + local state for the hackathon.

```bash
npm install
cp .env.example .env.local   # paste SARVAM_API_KEY (never commit this file)
npm run dev                  # http://localhost:3000
npm run build                # must pass before every commit
npm run typecheck            # tsc --noEmit
npm start                    # production server
```

## Current state (26 Dec 2026)

- ✅ Capture screen `app/page.tsx`: wall photo upload/preview, MediaRecorder
  voice note (webm/opus, 30 s cap, timer), audio-upload fallback, transcript
  + detected-language display, Hinglish error states.
- ✅ `POST /api/transcribe` (`app/api/transcribe/route.ts`): forwards audio
  to `https://api.sarvam.ai/speech-to-text`, header `api-subscription-key`,
  model `saaras:v4` (fallback `saaras:v3`), mode `transcribe`, auto language
  detection, site keyterms. Clear errors; no fake transcripts.
- ✅ `prototype.html`: static simulated demo. ✅ Docs + sample data.
- 🔨 Live Sarvam transcription not yet verified — needs the real API key in
  `.env.local`. **Checkpoint 2 due 26 Dec 23:59 IST:** Sarvam product working
  + 15 s recording on the Tally form.
- 📋 Next: zones/anchors/paths (27 Dec), ask flow + TTS + mistri playback
  (28 Dec), demo video + submit (29 Dec). See REQUIREMENTS §5.

Do not claim planned features are built — in code comments, README, commits,
or pitch material. Mark status honestly (✅/🔨/📋/💭 as in the docs).

## Conventions

- **TypeScript strictness:** no `any` escapes without a comment; validate
  external/LLM JSON with a schema (Zod planned) before use.
- **Data shapes:** follow `data/sample-home.json` / TECHNICAL §4 exactly
  (Home/Room/Wall/VoiceNote/Path/Zone/MemoryItem; wall-cm coordinates;
  anchors; `safetyMarginCm` default 10 — never shrink it).
- **Server routes:** all Sarvam calls server-side under `app/api/`. JSON
  responses; human-readable `error` field; no stack traces/keys in output.
- **UI copy:** Hinglish-friendly, mistri-first ("Bhaiya, batao kya kahan
  hai"). Mistri mode = one big button, one line. Mobile-first, large touch
  targets — the device is a phone on a construction site.
- **Honesty rules (non-negotiable):**
  - Never fabricate transcripts, tags, positions, or answers. Tag
    `positionHint` only from words the mistri actually said.
  - Answers reference visible anchors ("switch ke right side") and don't
    overclaim precision; zones are guidance with margin, not guarantees.
  - Original mistri audio is the truth; transcript is the index. Keep both.
- **Demo resilience:** seeded home must work without live network; live STT
  only in the capture segment.
- **Commits:** small, frequent (daily progress feeds hackathon leaderboard);
  message says what changed and its FR number if applicable.

## Do / Don't

**Do**
- Run `npm run build` (and `typecheck`) before every commit; report
  failures plainly with the actual error.
- Verify Sarvam model names/params against docs.sarvam.ai at build time
  (STT details already verified in TECHNICAL §6.1; TTS/LLM not yet).
- Keep scope to REQUIREMENTS; when time slips, follow the cut order.
- Update docs when behaviour changes; keep AGENTS.md/CLAUDE.md in sync.

**Don't**
- **Never commit secrets.** `SARVAM_API_KEY` lives only in `.env.local`
  (gitignored) or host env. No keys in code, commits, screenshots, or chat.
  Never expose it to the client (no `NEXT_PUBLIC_`).
- Don't build non-goals: true AR alignment, full 3D house model, auth/
  payments/builder dashboard, CV pipe detection, native app (PRODUCT §8).
- Don't make the repo public, change collaborators, or deploy without
  Utkal's explicit say-so.
- Don't add heavy dependencies without need; prefer what's installed.
- Don't silently remove/alter existing content (docs, sample data, UI copy)
  — say what changed and why.
