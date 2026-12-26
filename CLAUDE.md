# CLAUDE.md — Deewar Bolti Hai

Context for Claude Code working in this repo. `AGENTS.md` is the
agent-generic version of this file; keep the two consistent.

## What this is

**Deewar Bolti Hai — a house you can ask.** Capture walls before plastering
while the mistri (plumber/electrician) explains them in his own language
(Hindi/Odia/Hinglish); Sarvam STT transcribes, pipe/wire paths are traced
with danger/safe zones. Years later, ask the finished wall by voice
("Yahan TV laga sakta hoon?") → old photo + zones + mistri's original voice
+ spoken answer (Sarvam TTS). Also remembers main valve, paint codes, tile
batches, waterproofing.

**Sarvam Year-End Hackathon: submit 29 Dec 2026** (ends 30 Dec 00:00).
Team: Utkal (owner, first user — building his own top floor) + Abhishek
(teammate/collaborator). Repo is **private**: `uk-2149/deewar-bolti-hai`.
The loop **capture → zones → ask → mistri playback** is never cut.

## Read these first

- `docs/PRODUCT.md` — problem, personas (owner/builder/mistri/tenant), full
  scenario, ~15-min onboarding, MVP scope, non-goals, demo success criteria.
- `docs/TECHNICAL.md` — stack, architecture, data model, wall-cm coordinate
  system (anchors/paths/10 cm safety margin), Sarvam integration, security.
- `docs/REQUIREMENTS.md` — FR-1…FR-16 + NFRs with acceptance criteria, cut
  order, day plan 26–29 Dec, Checkpoint 2.
- `docs/BUSINESS.md` — ₹999/home hypothesis, builder bundling, distribution
  via capture moment, risks. Pitch context only; don't build it.
- `docs/build-plan.md` — original plan/demo flow. `data/sample-home.json` —
  seeded home; source of truth for data field names.

## Stack & commands

Next.js 15 (App Router) + React 19 + TypeScript 5 + Tailwind CSS 4.
Sarvam STT (`saaras:v4`) integrated; TTS/LLM planned. No DB yet — seeded
JSON + local state.

```bash
npm install
cp .env.example .env.local   # SARVAM_API_KEY here; NEVER commit .env.local
npm run dev                  # http://localhost:3000
npm run build                # must pass before every commit
npm run typecheck
```

## Current state (26 Dec 2026) — built vs planned, honestly

**✅ Built**
- `app/page.tsx` capture screen: wall photo upload/preview; MediaRecorder
  voice note (webm/opus, 30 s cap = Sarvam REST limit, timer, playback);
  audio-upload fallback; mic-denied Hinglish error; transcript card with
  detected-language chip.
- `app/api/transcribe/route.ts`: `POST /api/transcribe` → Sarvam
  `POST https://api.sarvam.ai/speech-to-text`, header
  `api-subscription-key: $SARVAM_API_KEY` (not Bearer, no `/v1`), model
  `saaras:v4` (fallback `saaras:v3`), mode `transcribe`, language
  auto-detect, site keyterms ("garam paani", "switchboard", …). Returns
  `{transcript, language_code, language_probability, model}`; missing key
  → 500 setup error, Sarvam failure → 502. **No fake transcripts.**
- Scaffold pushed to private repo; Abhishek invited as collaborator.
- `prototype.html` static simulated demo; docs + `data/sample-home.json`.

**🔨 Not yet verified**
- Live Sarvam transcription (needs real key in `.env.local`; check Indus
  credits landed). In-browser mic on a real phone (esp. iOS Safari —
  upload fallback must cover it).

**📋 Planned** — zones, ask flow, TTS, tags, persistence. See next tasks.

## Next tasks, in priority order

1. **Checkpoint 2 — tonight 26 Dec 23:59 IST.** Live STT working + 15-second
   recording (wall photo → mistri line → transcript appears) submitted on
   the Tally form. Form answers must match what the video shows. If the key
   or credits block this, say so plainly and early.
2. **27 Dec — zones.** Anchors + path tracing on the photo (FR-6–8),
   danger zone = path + 10 cm margin, rooms/walls list (FR-9),
   house-memory entries (FR-14), tag extraction with Zod schema (FR-5) if
   time. Render seeded zones matching `data/sample-home.json`.
3. **28 Dec — ask flow.** Voice/text question → photo + zones + mistri
   playback + Sarvam TTS spoken answer in the question's language
   (FR-10–13). Seed realistic home; verify seeded demo works offline.
   Check Bulbul TTS model/params on docs.sarvam.ai before coding — don't
   guess parameter names.
4. **29 Dec — ship.** 90-second demo video, README polish (built vs planned
   accurate), final `npm run build`, submit early. Buffer, not build day.

Cut order if slipping: memory extras → onboarding wizard completeness →
fallback polish → TTS tuning. Never cut capture → zones → ask → playback.

## Rules for Claude in this repo

- **Never commit secrets.** Key only in `.env.local`/host env, server-side
  only, never `NEXT_PUBLIC_`, never in chat/screenshots/commits.
- **Never fabricate** transcripts, tags, positions, or answers. Tag
  `positionHint` only from the mistri's actual words. Answers reference
  visible anchors, don't overclaim precision; zones = guidance + margin.
- **Verify before claiming:** run `npm run build` + `typecheck` before
  commits; test on a real phone browser where possible; report failures
  with the actual error. Don't call untested behaviour "working".
- **Scope discipline:** no AR, no 3D model, no auth/payments/builder
  dashboard, no CV pipe detection (PRODUCT §8). Build to REQUIREMENTS FRs.
- **Data shapes:** follow `data/sample-home.json` / TECHNICAL §4; wall-cm
  coordinates; `safetyMarginCm` default 10, never shrink it.
- **UI:** Hinglish copy, mistri-first, mobile-first, one-big-button mistri
  mode. Audio is the truth, transcript is the index — keep both.
- **Don't** make the repo public, change collaborators, or deploy without
  Utkal's explicit instruction. Don't silently delete/alter existing
  content — state what changed and why.
- Keep `AGENTS.md` and this file in sync when context changes.
