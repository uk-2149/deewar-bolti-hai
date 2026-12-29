# Deewar Bolti Hai — Requirements

> Numbered requirements with acceptance criteria. Status key:
> **✅ Built** · **🔨 In progress** · **📋 Planned** · **💭 Roadmap**.
> Hackathon deadline: **submit 29 Dec 2026** (event ends 30 Dec 00:00).
> The loop **capture → zones → ask → mistri playback** is never cut.

---

## 1. Functional requirements

> 27 Dec: ✅ below means built and tested in desktop Chrome at phone size.
> Section 3's real-phone check is still open for every FR.

### Capture

- **FR-1 ✅ Wall photo:** User can upload a pre-plaster wall photo and see a
  preview on the capture screen.
  *Accept:* image renders in the wall frame; replacing it works; no photo →
  placeholder hint shown.
- **FR-2 ✅ Voice-note recording:** User can record the mistri's explanation
  in-browser (MediaRecorder, webm/opus), with timer, recording state, and
  automatic stop at 30 s (Sarvam REST limit).
  *Accept:* record → stop → playback available → transcription starts
  automatically; mic denial shows a Hinglish error + upload fallback.
- **FR-3 ✅ Audio upload fallback:** User can upload an audio file instead of
  recording (mic unavailable / iOS quirks).
  *Accept:* uploaded file plays back and transcribes through the same path.
- **FR-4 ✅ Transcription:** Audio is transcribed via Sarvam STT
  (`saaras:v4`, mode `transcribe`, auto language detection, site keyterms)
  through `POST /api/transcribe`; transcript + detected language displayed.
  *Accept:* Hindi/Odia/Hinglish line returns a sensible transcript and
  language chip; missing API key → clear setup error, **no fake
  transcript**; Sarvam failure → 502 with detail. *(Verified live
  27 Dec with a synthetic Hindi voice; real mistri voice still to test.)*
- **FR-5 ✅ Tag extraction:** Transcript → structured tags
  `{type: pipe|wire|valve|drain, label, positionHint}` via LLM with strict
  (Zod) schema; owner can confirm/edit before saving.
  *Accept:* sample line yields hot-water pipe tag with hint "switch ke
  upar"; no position is ever invented beyond the mistri's words; schema
  failure degrades to transcript-only, no crash.
- **FR-6 🔨 Anchors:** User can mark anchors (switchboard/door/window/floor
  line) on the photo; stored in wall cm.
  *Accept:* switchboard anchor saved with cm coordinates consistent with
  wall width/height. *(Switchboard, door and window work; no floor-line
  marker in the UI yet.)*

### Zones

- **FR-7 ✅ Path tracing:** User can trace pipe/wire paths on the wall photo
  (tap/draw polyline), labelled, with width/depth notes.
  *Accept:* traced path stored as cm points; renders back over the photo
  in the same place after reload (seeded/local persistence acceptable).
- **FR-8 ✅ Danger/safe zones:** Danger zone = path + 10 cm safety margin,
  rendered red; safe areas rendered green.
  *Accept:* sample home shows red zone over hot-water line, green safe zone
  left of switchboard, matching `data/sample-home.json`.
- **FR-9 ✅ Rooms/walls list:** Home → rooms → walls navigation; missed-wall
  reminder during onboarding summary.
  *Accept:* seeded home navigable; uncaptured suggested wall is visibly
  flagged.

### Ask

- **FR-10 ✅ Ask by voice/text:** User asks about a wall ("Yahan TV laga
  sakta hoon?") by voice (STT) or text; app retrieves wall photo, zones,
  paths, transcript.
  *Accept:* seeded TV-wall question returns danger/safe guidance referencing
  the switchboard anchor.
- **FR-11 🔨 Mistri playback:** The original mistri voice note for that wall
  plays in the answer view.
  *Accept:* seeded audio plays; works with network disabled for seeded home.
  *(Works; the seeded clip is a labelled synthetic placeholder until a real
  mistri recording replaces it.)*
- **FR-12 ✅ Spoken answer (TTS):** Answer is spoken via Sarvam TTS in the
  question's language, short and anchor-referenced, without overclaiming
  precision.
  *Accept:* Hindi question → Hindi spoken answer naming the safe side;
  TTS failure still shows text answer + zones.
- **FR-13 ✅ House memory Q&A:** Main valve, paint code, tile batch,
  waterproofing are stored as memory items and answerable ("Main valve
  kahan hai?").
  *Accept:* seeded memory items answer correctly by voice/text.

### House memory & onboarding

- **FR-14 ✅ Memory entries:** Owner can add memory items (valve/paint/tile/
  waterproofing/other) by voice or text during onboarding.
  *Accept:* item appears in home summary and is answerable via FR-13.
  *(One recording can hold several facts; the owner checks them before
  saving, and the recording is kept with each.)*
- **FR-15 🔨 Onboarding flow:** Create home → template rooms → suggested
  walls → per-wall capture → memory prompts → verification summary, in
  ~15 minutes, voice-first (see PRODUCT §5).
  *Accept:* a new home can be onboarded end to end without typing anything
  except names. *(Hackathon-acceptable: seeded home + capture screen;
  full wizard is first cut if time slips — see §4.)*
- **FR-16 💭 QR handover + family access:** QR sticker per wall opens that
  wall's ask view; family/tenant view-only access; builder→owner transfer.
  *Built so far (29 Dec): one QR per house that opens the whole house on
  another phone. Per-wall stickers and view-only access are roadmap.*

## 2. Non-functional requirements

- **NFR-1 Honesty:** Never fabricate transcripts, tags, positions, or
  answers. Errors are explicit and human-readable (Hinglish where user-
  facing). Built-vs-planned is stated accurately in README/pitch.
- **NFR-2 Safety margin:** Danger zones always include the 10 cm margin;
  copy presents guidance, not guarantees.
- **NFR-3 Secrets:** `SARVAM_API_KEY` server-side only, in `.env.local`
  (gitignored) / host env; never committed, never client-exposed.
- **NFR-4 Privacy:** Address optional; recording only on explicit press;
  no background listening; owner-controlled sharing.
- **NFR-5 Demo resilience:** Seeded home (photos/zones/audio) works without
  live network; live STT only in the capture segment; demo video as backup.
- **NFR-6 Performance:** Capture screen interactive immediately; transcript
  feedback with loading state; 30 s recording cap enforced.
- **NFR-7 Mobile-first:** Works in a phone browser (the on-site device);
  large touch targets; mistri mode = one big button, one line of text.
- **NFR-8 Languages:** Hindi, Odia, Hinglish, English at minimum in capture
  and answering; UI copy Hinglish-friendly.
- **NFR-9 Build health:** `npm run build` + `npm run typecheck` pass before
  every commit; failures reported, not hidden.
- **NFR-10 Scope discipline:** No AR, no 3D model, no auth/payments during
  the hackathon (PRODUCT §8 non-goals).

## 3. Acceptance criteria per feature (summary)

A feature is "done" only when its FR *Accept* line passes on a real device
browser, with the build green. Specifically:

- **Capture (FR-1–4):** real Hindi/Odia voice note → real transcript on
  screen; error paths (no key, mic denied, silent audio) all show clear
  messages. *Checkpoint 2 evidence.*
- **Tags (FR-5):** three sample transcripts (Hindi, Odia, Hinglish) produce
  schema-valid tags with no invented positions.
- **Zones (FR-6–9):** seeded home renders zones/anchors matching
  `data/sample-home.json`; a newly traced path persists and re-renders.
- **Ask (FR-10–13):** 90-second demo flow (PRODUCT §9) runs end to end on
  the seeded home, offline except live capture; spoken answer in Hindi;
  mistri audio plays.
- **Submission:** demo video, README accurate, repo commits + progress posts
  daily, submitted early 29 Dec.

## 4. Cut order (if time slips)

Cut in this order, without debate:

1. House-memory extras beyond seeded items (FR-14 polish).
2. Multi-room/onboarding wizard completeness (FR-15 → seeded home +
   capture screen is acceptable).
3. Typed-fallback polish, tag-editing UI niceties.
4. TTS voice choice/quality tuning (any intelligible Hindi voice passes).

**Never cut:** capture → zones → ask → mistri playback. That loop is the
product and the demo.

## 5. Day plan — 26 to 29 Dec 2026

Deadline 30 Dec 00:00; **29 Dec is the last full build day and submission
day**. Intellipaat sessions Sat/Sun 8–11pm — hackathon work is daytime this
weekend. Commit + progress post daily (leaderboard is 10% of score;
judges 90%).

- **26 Dec (today):** ✅ Private repo created, Abhishek invited. ✅ Scaffold
  pushed (Next.js + TS + Tailwind). ✅ STT capture slice built.
  🔨 **Checkpoint 2 — due tonight 26 Dec 23:59 IST:** one Sarvam product
  working in the app + **15-second recording** (not a screenshot) submitted
  on the Tally form. Needs: API key in `.env.local`, live transcript on
  screen, record wall photo → mistri line → transcript appearing. Form
  answers must match what the video actually shows.
- **27 Dec:** Zone annotation (FR-6–8), rooms/walls list (FR-9),
  house-memory entries (FR-14), tag extraction (FR-5) if time. Commit + post.
- **28 Dec:** Ask flow (FR-10–13): voice question → zones + mistri playback
  + TTS answer; seed realistic home (own top-floor photos if available,
  else sample); error/empty states; offline demo check. Commit + post.
- **29 Dec:** Demo video (90 s), README polish, final build verification,
  **submit early**. Buffer day, not a build day.

## 6. Related docs

- `docs/PRODUCT.md` — personas, scenario, onboarding, MVP, non-goals.
- `docs/BUSINESS.md` — model, distribution, risks, pricing experiments.
- `docs/TECHNICAL.md` — stack, data model, coordinates, Sarvam details.
- `docs/build-plan.md` — original plan and demo flow.
