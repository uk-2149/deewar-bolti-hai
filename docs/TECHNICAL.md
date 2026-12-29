# Deewar Bolti Hai — Technical

> Stack: **Next.js + TypeScript + Tailwind**, Sarvam AI for voice
> (STT/TTS/LLM). No true 3D, no AR in v1 — wall-relative 2D coordinates in
> centimetres with anchors and a safety margin.

Status key: **✅ Built** · **🔨 In progress** · **📋 Planned** · **💭 Roadmap**.
Current state (27 Dec 2026): capture → zones → ask → mistri playback is ✅
built, with live STT, LLM and TTS calls tested. Not yet tested on a real
phone. Anything below marked 📋 is design, not code.

---

## 1. Stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js 15 (App Router) + React 19 | `app/` directory; server routes under `app/api/` |
| Language | TypeScript 5 | `npm run typecheck` = `tsc --noEmit` |
| Styling | Tailwind CSS 4 (`@tailwindcss/postcss`) + `app/globals.css` | Dark theme; Hinglish UI copy |
| Voice STT | Sarvam Saaras (`saaras:v4`, fallback `saaras:v3`) | ✅ Integrated, see §6 |
| Voice TTS | Sarvam Bulbul (`bulbul:v4-flash`) | ✅ Integrated, see §6.2 |
| LLM | Sarvam `sarvam-105b` (tags, unusual questions, translation) | ✅ Integrated; strict JSON schema, see §6.3 |
| Data (hackathon) | Seeded JSON (`data/sample-home.json`) + IndexedDB in the browser (`lib/store.ts`) | ✅ One device only; no DB yet |
| Data (post-hackathon) | Postgres + Prisma; object storage for photos/audio | 💭 Roadmap |
| Hosting | Vercel (planned) | 📋 Not deployed yet |
| Repo | Private GitHub `uk-2149/deewar-bolti-hai`; Abhishek collaborator | ✅ |

Commands: `npm install`, `npm run dev` (localhost:3000), `npm run build`,
`npm start`, `npm run typecheck`.

## 2. Architecture

```
┌──────────────────────────── Browser (phone) ────────────────────────────┐
│  Capture page (app/page.tsx) ✅                                          │
│   • wall photo upload/preview                                            │
│   • MediaRecorder voice note (webm/opus, 30s cap) / audio upload fallback│
│   • transcript + detected-language display                               │
│  Zone annotation UI ✅        Ask UI ✅                                   │
└───────────────┬──────────────────────────────────────────────────────────┘
                │ multipart/form-data (audio file)
┌───────────────▼──────────── Next.js server ─────────────────────────────┐
│  POST /api/transcribe ✅ ──► Sarvam STT (api.sarvam.ai/speech-to-text)    │
│  POST /api/tags       ✅ ──► Sarvam LLM (transcript → structured tags)    │
│  POST /api/ask        ✅ ──► geometry → answer; LLM reads/translates only │
│  POST /api/speak      ✅ ──► Sarvam TTS (answer → audio)                  │
│  Home/room/wall data  ✅ ──► browser IndexedDB, Postgres+Prisma later 💭  │
└──────────────────────────────────────────────────────────────────────────┘
```

Design principles:

- **API key never reaches the browser.** All Sarvam calls go through Next.js
  server routes; the key lives in `SARVAM_API_KEY` (server env only).
- **Audio is the truth, transcript is the index.** Original mistri audio is
  kept and playable forever; transcripts/tags exist for search and answers.
- **Demo resilience:** the seeded home (photos, zones, cached mistri audio)
  must work without live network. Live STT is exercised in the capture
  segment; the ask segment runs on seeded data.
- **No fake results.** Missing key or Sarvam failure returns a clear error
  (✅ implemented in `/api/transcribe`); never invent a transcript.

## 3. Repository layout (current)

```
app/
  layout.tsx              root layout
  globals.css             Tailwind import + theme
  page.tsx                ✅ capture screen (photo, record, transcript)
  api/transcribe/route.ts ✅ Sarvam STT proxy
components/               (empty — 📋 shared UI as it emerges)
lib/                      (empty — 📋 data/types/helpers)
data/sample-home.json     seeded sample home (see §4)
docs/                     PRODUCT / BUSINESS / TECHNICAL / REQUIREMENTS /
                          build-plan.md
prototype.html            static simulated demo (wall opens, zones, Q&A)
.env.example              SARVAM_API_KEY=
```

## 4. Data model

Canonical shapes (from `docs/build-plan.md`, extended by
`data/sample-home.json` which also carries `widthCm/heightCm`, `anchors`,
and `paths` — treat the JSON as the current source of truth for field names):

```ts
Home       { id, name, address? }                       // address optional (privacy)
Room       { id, homeId, name }
Wall       { id, roomId, name, photoUrl, finishedPhotoUrl?, capturedAt,
             widthCm, heightCm, anchors: Anchor[] }
Anchor     { kind: "switchboard"|"door"|"window"|"floor_line", xCm, yCm }
VoiceNote  { id, wallId, audioUrl, transcript, language,
             speakerRole: "electrician"|"plumber"|"mason"|"owner",
             tags: Tag[] }
Tag        { type: "pipe"|"wire"|"valve"|"drain", label, positionHint }
Path       { id, wallId, kind: "pipe"|"wire"|"drain", label,
             pointsCm: {x,y}[], widthCm, depthCm, safetyMarginCm,
             voiceNoteId? }
Zone       { id, wallId, kind: "danger"|"safe", label,
             polygon: {x,y}[] }   // x,y normalised 0–1 over the photo
MemoryItem { id, homeId,
             kind: "main_valve"|"paint_code"|"tile_batch"|"waterproofing"|"other",
             label, value, audioUrl? }   // audioUrl: original recording, if spoken
```

Notes:

- `Path` (wall-cm polyline) is the safety-critical record; `Zone` (photo
  polygon) is its visual rendering. Danger zone = path buffered by
  `safetyMarginCm` (default 10 cm). See §5.
- `positionHint` comes **only** from words the mistri actually said
  ("switch ke upar"). Tag extraction must never invent positions (§6.3).
- Rooms/walls form a graph (Living → TV wall; Bathroom → shower wall).
  There is no global 3D model of the house.
- Sample: `data/sample-home.json` — one living-room TV wall (360×203 cm,
  switchboard anchor at x=256, y=124), hot-water pipe path, danger/safe
  zones, plumber voice note, main-valve/paint/tile memory items. Its photo is
  AI-generated (`lib/sample-wall-photo.ts`), not a real wall; sources are in
  `public/sample/CREDITS.md`.
- **Handover link (FR-16, no backend):** `lib/share.ts` packs the whole
  `HomeData` into the URL fragment — `/#ghar=v2.<base64url(deflate(tuple
  JSON))>`. The fragment never reaches the server, so nothing is stored or
  logged. The landing page (`components/import-notice.tsx`) decodes it,
  validates it with `HomeDataSchema` and asks before opening. The house is
  added as a separate home (`shared-<id>`, no owner, visible to anyone using
  that browser) and never replaces another one; scanning the same house again
  replaces only that copy, after saying so. Malformed links and houses over
  `MAX_SHARE_BYTES` (2400, well inside a version-40 QR's 2953) fail with a
  plain message. Photos and recordings on the phone (`idb:`) cannot travel, so
  those walls open as a drawing with their zones and transcripts.
- **Old sample wall:** `withSamplePhoto` in `lib/store.ts` swaps the earlier
  sample TV wall for the current one only if nobody marked or resized it. It
  never touches other walls.

## 5. Wall coordinate system (the "3D map" answer)

No true 3D in v1. Each wall has a **2D frame in centimetres**:

- Origin: bottom-left corner of the wall. `x` = distance from left corner,
  `y` = height from floor, both in cm.
- **Anchors first:** switchboard, door frame, window, floor line — things
  still visible after plaster — recorded in cm (e.g. switchboard at
  x=216 cm, y=120 cm on the sample wall).
- **Scale from markers:** two tape markers 1 m apart in the pre-plaster
  photo. A homography (perspective transform) maps any photo tap to wall
  cm, correcting for camera angle. Straight-on photo guidance + retake
  warning keeps the transform honest. 📋 (homography not yet implemented;
  hackathon fallback: normalised photo coordinates + known wall width/height
  in cm, which is equivalent for straight-on photos.)
- **Pipes/wires are paths, not points:** polyline of cm points + `widthCm`
  + `depthCm` (depth is a mistri note — "chaar inch andar" — not a
  measurement). For drill safety, x/y + margin matters; exact depth rarely
  does.
- **Safety margin:** danger zone = path + **10 cm each side**. This margin
  is what makes approximate tracking safe to drill against. Never shrink it
  for a prettier UI.
- **Answering years later:** user selects the wall (or scans the QR sticker
  inside the switchboard 💭), sees finished photo beside pre-plaster photo
  with zones; a tap on the finished photo maps back to wall cm and is
  checked for overlap with danger paths. 📋
- **Phase 2 💭:** ARKit/ARCore overlay aligned on switch/door anchors,
  phone LiDAR depth where available, multi-angle photogrammetry. Pitch
  material only; do not build during the hackathon.

## 6. Sarvam integration

### 6.1 Speech-to-text ✅ Built

- **Endpoint:** `POST https://api.sarvam.ai/speech-to-text`
  (`multipart/form-data`).
- **Auth header:** `api-subscription-key: <SARVAM_API_KEY>` — *not*
  `Authorization: Bearer`. Base URL has no `/v1` prefix.
- **Model:** `saaras:v4` (current default). If unavailable on the account,
  fall back to `saaras:v3` — same endpoint and params (noted in code).
- **Mode:** `transcribe` (transcript stays in the spoken language).
  `language_code` omitted → auto-detect (Hindi/Odia/Hinglish/…).
- **Keyterms (v4):** site vocabulary bias — "garam paani", "thanda paani",
  "switchboard", "conduit", "drain", "valve", "waterproofing", "plaster",
  "mistri" (JSON array form field).
- **Limits:** sync REST accepts **≤30 seconds** per request; client caps
  recording at 30 s and auto-stops. Formats include WebM/Opus (what
  MediaRecorder produces), WAV, MP3, M4A, OGG, FLAC.
- **Our route:** `POST /api/transcribe` accepts multipart `file`, forwards
  to Sarvam, returns `{ transcript, language_code, language_probability,
  model }`. Errors: missing key → 500 with setup instructions; no/empty
  file → 400; Sarvam/network failure or empty transcript → 502 with detail.
  No fake transcripts, ever.
- **Client:** `app/page.tsx` — MediaRecorder (`audio/webm;codecs=opus`
  preferred), timer, pulsing record state, playback of the recording,
  audio-file upload fallback, mic-denied error in Hinglish, transcript card
  with language chip (hi-IN Hindi, od-IN Odia, en-IN English, …).

### 6.2 Text-to-speech ✅ Built

- `POST https://api.sarvam.ai/text-to-speech`, JSON body: `text` (≤2,500
  characters), `language_code`, `model: "bulbul:v4-flash"`,
  `output_audio_codec: "mp3"`. Reply: `audios[0]`, base64. Default speaker.
- Set `model` explicitly; the API falls back to `bulbul:v3` without it.
- If TTS fails, the written answer, zones and mistri audio still show.

### 6.3 LLM and answers ✅ Built

- `POST https://api.sarvam.ai/v1/chat/completions`, `sarvam-105b`,
  `reasoning_effort: null`, `response_format` = strict `json_schema`; every
  reply is checked again with Zod.
- **Tags:** the server drops any `positionHint` that is not word for word in
  the transcript. The owner confirms or edits tags before saving.
- **House memory:** same rule. A `value` that was not said word for word is
  replaced by the whole transcript.
- **Answers are not written by the LLM.** `lib/geometry.ts` compares the
  tapped spot with each path + margin and `lib/ask.ts` fills fixed
  sentences. A TV or shelf counts as a 60 × 40 cm area. Danger beats safe;
  unmarked wall is "unknown".
- The LLM reads questions the keywords miss, and translates the finished
  answer for languages other than Hindi and English.

## 7. API routes

| Route | Status | Purpose |
|---|---|---|
| `POST /api/transcribe` | ✅ Built | Audio file → Sarvam STT → transcript JSON |
| `POST /api/tags` | ✅ Built | Transcript → structured tags (LLM + Zod) |
| `POST /api/memory` | ✅ Built | Transcript → house-memory facts (LLM + Zod) |
| `POST /api/ask` | ✅ Built | Question + home data + wallId + tapped spot → verdict, answer, voice note id |
| `POST /api/speak` | ✅ Built | Answer text → Sarvam TTS audio |
| Home/room/wall CRUD | ✅ In browser | `lib/store.ts`, no server route; DB later 💭 |

**Request limits ✅** (`lib/rate-limit.ts`): 60 Sarvam calls per visitor per
10 minutes and 1,500 a day in total. Over the limit, routes return 429;
`/api/ask` skips the LLM and still answers. Counts are kept in server memory,
so each Vercel copy counts separately and a restart resets them. Before
sharing a public link, also add a rate-limit rule at the host.

All routes: server-side only secrets, JSON errors with human-readable
`error` field, no stack traces or keys in responses.

## 8. Environment variables

| Var | Where | Purpose |
|---|---|---|
| `SARVAM_API_KEY` | `.env.local` (from `.env.example`), Vercel env later | Sarvam API subscription key. **Never commit. Never expose to client** (no `NEXT_PUBLIC_` prefix). |
| `SARVAM_DAILY_LIMIT` | Same places, optional | Most Sarvam calls per day for all visitors together. Default 1500. |

Get a key from the Sarvam/Indus dashboard → Key Management. Hackathon
accounts may have Indus credits; verify credits landed before demo day.

## 9. Security & privacy

- **Secrets:** `.env.local` is gitignored; keys never in code, commits,
  screenshots, or chat. If a key leaks, rotate it in the dashboard.
- **Home data is sensitive:** wall photos, audio, and layout reveal a home's
  internals. Address optional; owner controls sharing; family/tenant access
  is view-only 💭; no data sale, no ads.
- **Consent:** mistri audio is recorded with his knowledge on site; family
  access is opt-in. No background listening, ever — recording only on
  explicit button press.
- **Uploads:** validate file type/size server-side before forwarding;
  30 s audio cap enforced client-side and re-checked server-side 📋.
- **Safety claims:** UI copy must present zones as guidance with margin,
  not guarantees (see BUSINESS §6).
- **Handover link:** the payload sits in the URL fragment, so it is never sent
  to the deployment or its logs. It does contain the house's layout, wall
  sizes, zones and transcripts, so the printed sticker and the link are as
  sensitive as the house itself. Nothing is saved from a link until the
  person taps "Ye ghar kholo".

## 10. Testing

- ✅ `npm run build` passes (Next 15, type-checked); production smoke test:
  page 200, `POST /api/transcribe` without key returns the missing-key error.
- ✅ 27 Dec, live key, desktop Chrome at phone size, synthetic Hindi voice:
  record → transcript → tags → mark → reload → ask; MP4 recording path; ask
  flow with all API routes blocked. Tags also checked on Odia and Hinglish text.
- 📋 Still to test: real mistri voices, Odia speech, site noise, 30 s
  boundary, mic-denied path.
- 📋 Manual device test on a real phone browser (MediaRecorder support,
  especially iOS Safari — audio-upload fallback must work there).
- ✅ 27 Dec, production build driven at 390×844 in Chrome (Playwright):
  sample wall photo loads (990×825, no fallback drawing); the handover QR
  decodes to exactly the sticker link; a fresh browser profile opens that link
  and shows the house that was added in another profile; a malformed
  `#ghar=` link shows the error and leaves the local house alone; a house too
  big for a QR is refused. Not yet tested: a scan from paper with a real
  phone camera.
- Rule for agents: **run `npm run build` (and `typecheck`) before every
  commit**; report failures honestly, never claim untested behaviour works.

## 11. Deployment 📋

- Target: Vercel, env var `SARVAM_API_KEY` set in project settings.
- Pre-demo checklist: key + credits verified, seeded home loads offline,
  demo video recorded as backup, README run instructions accurate.
- Repo is private during the hackathon; Abhishek is a collaborator.
  Making it public is Utkal's decision, not an agent's.

## 12. Related docs

- `docs/PRODUCT.md` — what/why, personas, scenario, MVP scope.
- `docs/BUSINESS.md` — model, distribution, risks.
- `docs/REQUIREMENTS.md` — numbered requirements, acceptance criteria, plan.
- `docs/build-plan.md` — original plan, demo flow, cut order.
