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
Zod for schemas. Sarvam STT, LLM and TTS integrated. No DB: seeded JSON +
IndexedDB in the browser.

```bash
npm install
cp .env.example .env.local   # SARVAM_API_KEY here; NEVER commit .env.local
npm run dev                  # http://localhost:3000
npm run build                # must pass before every commit
npm run typecheck
```

## Current state (27 Dec 2026) — built vs planned, honestly

**✅ Built** (branch `feat/zones-and-ask`; tested with a live Sarvam key in
desktop Chrome at phone size, using a synthetic voice)
- `app/page.tsx` home: rooms/walls, "photo baaki" flag, house memory (typed or
  spoken), ask.
- `app/wall/[wallId]/capture`: photo, wall size in cm, recording or upload →
  STT → tags the owner confirms → saved. `…/mark`: anchors, pipe/wire paths,
  safe areas. `…/` : zones, tap a spot, ask, mistri audio, spoken answer.
- `lib/geometry.ts` decides danger/safe/unknown. `lib/ask.ts` writes the
  answer. **The LLM never decides a verdict**; it only reads unusual
  questions and translates. Unmarked wall = "unknown", never "safe".
- Routes: `/api/transcribe` (`saaras:v4`), `/api/tags`, `/api/memory` and
  `/api/ask` (`sarvam-105b`), `/api/speak` (`bulbul:v4-flash`). Details: TECHNICAL §6.
- `lib/rate-limit.ts` caps Sarvam calls per visitor and per day (TECHNICAL §7).
- `lib/store.ts`: data, photos and audio stay in this browser (IndexedDB).
- `/handover` QR carries the whole house, compressed, in the link
  (`lib/share.ts`); scanning adds it next to the phone's own homes
  (`components/import-notice.tsx`). Photos and recordings do not travel.
- With the APIs unreachable, asking still works (text + mistri audio, in
  Hindi/English); only the spoken answer is missing.

**🔨 Not yet verified**
- Real phone (iOS Safari especially), real mistri voice, site noise. Mic
  needs HTTPS on a phone. Odia answers need an Odia speaker's check.
- The demo wall photo and the landing photos are **AI-generated**
  (`lib/sample-wall-photo.ts`, `lib/story-photos.ts`) and the seed audio is a
  **synthetic placeholder**, labelled so in the UI. Replace before the demo if
  possible; never present them as a real site or a real mistri.
- Handover QR scanned with a real phone camera, on screen and from paper.

## Next tasks, in priority order

1. **Confirm Checkpoint 2** (was due 26 Dec 23:59 IST) was submitted.
2. **Real seed content:** own top-floor photo and a real mistri recording.
3. **Phone test** over HTTPS, then fix what breaks. Deploying needs Utkal's OK.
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
- **Look:** a painted Indian wall (`app/globals.css`): firozi above, blue
  below, pink stripe, "Bolo" as a doorbell on a switchboard. Red = danger
  only, green = marked khali only, yellow = dhyan do only.
- **UI:** Hinglish copy, mistri-first, mobile-first, one-big-button mistri
  mode. Audio is the truth, transcript is the index — keep both.
- **Don't** make the repo public, change collaborators, or deploy without
  Utkal's explicit instruction. Don't silently delete/alter existing
  content — state what changed and why.
- Keep `AGENTS.md` and this file in sync when context changes.

- ✅ Multilingual UI (28 Dec): Hinglish/English/हिन्दी navbar switcher, localStorage-persisted, `lib/i18n.tsx` + `lib/dict/{a,b,c}.ts`.
