# Build plan — 26 to 29 Dec 2026 (deadline 30 Dec 00:00)

Intellipaat sessions Sat/Sun 8–11pm: hackathon work in daytime this weekend.

## Day plan
- **26 Dec:** Repo + capture flow. Photo upload, voice-note record, Sarvam STT call, transcript → tags (LLM extraction with Zod schema). Commit + progress post.
- **27 Dec:** Zone annotation on photo (tap/draw polygons, danger vs safe), wall/room list, house-memory entries (valve, paint, tile). Commit + post.
- **28 Dec:** Ask flow. Voice question → retrieve wall + zones + transcript → spoken answer (Sarvam TTS) + play original mistri note. Seed one realistic home (own top-floor photos if available, else sample). Error/empty states.
- **29 Dec:** Demo video (90s: plain wall → ask → wall opens → mistri voice), README polish, submit early. Buffer, not build day.

## Data model
- `Home { id, name, address? }`
- `Room { id, homeId, name }`
- `Wall { id, roomId, name, photoUrl, finishedPhotoUrl?, capturedAt }`
- `VoiceNote { id, wallId, audioUrl, transcript, language, speakerRole: electrician|plumber|mason|owner, tags: [{type: pipe|wire|valve|drain, label, positionHint}] }`
- `Zone { id, wallId, kind: danger|safe, polygon: [{x,y}], label }` (x,y normalised 0–1)
- `MemoryItem { id, homeId, kind: main_valve|paint_code|tile_batch|waterproofing|other, label, value, voiceNoteId? }`

## Sarvam integration notes
- STT: send recorded audio (webm/wav), language auto/Hindi/Odia; store transcript + detected language.
- Tag extraction: LLM prompt with strict JSON schema; never invent positions not stated in transcript — positionHint only from words like "switch ke upar".
- TTS: answer in the language of the question; pre-generate nothing (answers are dynamic), but cache the mistri's original audio for playback.
- Fallback: if STT fails, allow typed note; demo must not depend on live network for the seeded home.

## Demo flow (90 seconds)
1. Show finished living-room wall photo. "TV yahan laga sakta hoon?" (voice)
2. App opens pre-plaster photo, red zone over hot-water line, green safe zone left of switch.
3. Mistri's original voice plays: "Yeh garam paani ki line hai, switch ke upar se jaati hai."
4. Spoken answer: "Switch ke right side mein garam paani ki line hai — TV left side lagao, wahan safe hai."
5. Bonus: "Main valve kahan hai?" → answer from house memory.

## Cut order
Cut in this order: house-memory extras → multi-room → typed fallback polish. Never cut: capture → zones → ask → mistri playback. That loop is the product.

## Wall coordinates (added 26 Dec, from Utkal's 3D-map question)
No true 3D in v1: each wall has a 2D frame in centimetres — origin bottom-left, x from left corner, y from floor.
- Anchors still visible after plaster (switchboard, door, window, floor line) are recorded in cm first.
- Two tape markers 1m apart in the pre-plaster photo give scale; a homography maps photo taps to wall cm.
- Pipes/wires are paths (polyline + widthCm + depthCm note from the mistri), not just polygons.
- Danger zone = path + 10cm safety margin each side. The margin is what makes approximate tracking safe to drill against.
- Rooms/walls form a graph (Living → TV wall north, Bathroom → shower wall east); no global 3D model.
- Phase 2 pitch: ARKit/ARCore overlay aligned on switch/door anchors, LiDAR depth where available.

## Onboarding a house (~15 min, once)
1. Create home (name, type, floors; address optional for privacy). Roles: owner/builder onboards, mistri only talks — no account.
2. Pick rooms from templates; app suggests only walls likely to hide pipe/wire (TV, shower, sink, switchboard walls).
3. Per wall (~3 min): tape markers → straight photo (retake if skewed) → tap anchors → mistri mode (one big mic, "Bhaiya, batao kya kahan hai") → Sarvam transcript + suggested tags → trace pipe/wire path by finger → depth note by voice.
4. House memory by voice prompts: main valve, paint code, tile batch, waterproofing + guarantee.
5. Handover: QR sticker inside the switchboard — "Is deewar ke baare mein kuch poochna hai? Scan karo."

## Why anyone uses it (the judge answer)
Insurance, not a daily app: capture once, value lands the day a mistake was about to happen.
- Drill moments (TV/AC/geyser/shelf, 2–4×/year): one pipe hit costs ₹5,000–20,000; one save pays back ₹999 many times over.
- Leak hunting: open one tile where the joint is, not half the bathroom (₹800 vs ~₹15,000).
- Renovation/resale: hidden map for buyer/architect; builder handover differentiator.
- Forgotten things at 2am: main valve, paint code, tile batch, waterproofing guarantee.
- Family/tenant: scan QR, ask in Odia/Hindi — knowledge is not locked in one person's head.
- Objection "photo toh gallery mein hai": 3 years later it is unfindable and unexplained. The product is mistri explanation + danger zone + voice answer at the right moment.
- Hardest part is not the use case, it is catching the pre-plaster capture moment — so distribution is builders/contractors at handover, not the app store.
