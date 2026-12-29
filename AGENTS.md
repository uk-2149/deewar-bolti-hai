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
- Zod for schemas. Sarvam STT, LLM and TTS ✅ integrated.
- No DB: seeded JSON + IndexedDB in the browser.

```bash
npm install
cp .env.example .env.local   # paste SARVAM_API_KEY (never commit this file)
npm run dev                  # http://localhost:3000
npm run build                # must pass before every commit
npm run typecheck            # tsc --noEmit
npm start                    # production server
```

## Current state (27 Dec 2026)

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

- ✅ Local account flow (28 Dec, Utkal asked): landing `/`, `/login`, `/signup`
  (username+password, salted SHA-256 in localStorage — demo auth only, NOT
  server security), demo mode without account, dashboard `/app` →
  home → room → wall hierarchy. Data model: `AppData { homes: HomeData[] }`
  in IndexedDB, migrating the old single-home record. Server auth/sync = roadmap.

- ✅ Multilingual UI (28 Dec, Utkal asked): Hinglish (default) / English / हिन्दी switcher in the global navbar on every page, persisted in localStorage (`lib/i18n.tsx`, dictionaries `lib/dict/{a,b,c}.ts`, Hinglish source strings as keys). UI language sets default ask/TTS language (en→en-IN, hi/hinglish→hi-IN); Odia question detection/translation unchanged. Answer text: English / Devanagari Hindi / Hinglish by UI language.

**📋 Next:** confirm Checkpoint 2 was submitted; real photo + mistri audio;
phone test; demo video + submit (29 Dec).

Do not claim planned features are built — in code comments, README, commits,
or pitch material. Mark status honestly (✅/🔨/📋/💭 as in the docs).

## Conventions

- **TypeScript strictness:** no `any` escapes without a comment; validate
  external/LLM JSON with a Zod schema before use.
- **Data shapes:** follow `data/sample-home.json` / TECHNICAL §4 exactly
  (Home/Room/Wall/VoiceNote/Path/Zone/MemoryItem; wall-cm coordinates;
  anchors; `safetyMarginCm` default 10 — never shrink it).
- **Server routes:** all Sarvam calls server-side under `app/api/`. JSON
  responses; human-readable `error` field; no stack traces/keys in output.
- **Look:** a painted Indian wall (`app/globals.css`): firozi above, blue
  below, pink stripe, "Bolo" as a doorbell on a switchboard. Red = danger
  only, green = marked khali only, yellow = dhyan do only.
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
  (verified 27 Dec 2026, see TECHNICAL §6).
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
