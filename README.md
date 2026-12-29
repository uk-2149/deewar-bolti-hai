# Deewar Bolti Hai — a house you can ask

Indian homes have no memory. Pipes and wires get buried in brick and plaster, and usually only the mistri knows where. Years later you drill for a TV and hit a water line, or break half the bathroom to find a leak.

**Deewar Bolti Hai** captures the house before plastering: photograph each wall while the electrician/plumber explains it in their own language ("Yeh garam paani ki line hai, switch ke upar se jaati hai"). Years later, point at the finished wall and ask "Yahan TV laga sakta hoon?" — the app shows the old photo with danger zones marked and plays the mistri's explanation.

It also remembers the main valve, paint codes, tile batches, and who did the waterproofing.

## Why Sarvam
The knowledge lives in a tradesman's head and he will talk, not type. Sarvam STT captures Hindi/Odia/Hinglish explanations; Sarvam TTS answers back in the homeowner's language.

## MVP (Sarvam Year-End Hackathon, submit by 29 Dec 2026)
1. **Capture:** upload pre-plaster wall photo + voice note → STT transcript → structured tags (pipe/wire/valve, position relative to switch/door).
2. **Annotate:** draw danger zones (pipe/wire paths) and safe zones on the photo.
3. **Ask:** voice question ("TV kahan lagaun?") → photo with zones highlighted + original voice note + spoken answer.
4. **House memory:** main valve, paint code, tile batch, waterproofing contractor — same store, voice-queryable.

Deliberately NOT in MVP: true AR alignment of old photo to finished wall. Side-by-side photo + zones gives the same demo magic at 10% of the engineering.

## Business sketch
₹999/home one-time (to test), or builders/architects/interior firms bundle it at handover.

## Run

### App (Next.js + Sarvam)
```bash
npm install
cp .env.example .env.local   # paste your SARVAM_API_KEY (dashboard.sarvam.ai → Key Management)
npm run dev                  # http://localhost:3000
```
Capture screen: wall photo (upload) + big record button. The mistri speaks
(Hindi/Odia/Hinglish, max 30s), audio goes to `POST /api/transcribe`, which
forwards it to Sarvam speech-to-text (`saaras:v4`, mode `transcribe`,
auto language detection, site keyterms like "garam paani"/"switchboard")
and shows the transcript + detected language. Audio-file upload works as a
mic fallback. Without `SARVAM_API_KEY` the API returns a clear error — no
fake transcript.

From the home screen: open a wall → tap a spot → ask "Yahan TV laga sakta
hoon?". New walls: photo + mistri's voice → mark pipes, wires and empty areas
→ ask. Everything is saved in this browser only.

**Status (29 Dec 2026):** live at https://deewar-bolti-hai.vercel.app — a
story landing page ("Ek deewar ki kahani"), a proper app (dashboard →
home → room → wall), and the full capture → zones → ask → mistri playback
loop. UI in Hinglish / English / हिन्दी (navbar switcher); Odia questions
are detected and answered in Odia. The sample wall photo is a realistic
AI-generated sample, labelled as a sample in the UI — not a real capture —
and the seeded mistri voice is a labelled synthetic placeholder. Accounts
are local demo auth only (username + salted hash in this browser, no server
accounts); homes, photos and audio live in this browser's IndexedDB and do
not sync between phones — the QR handover link carries a house to another
phone. Sarvam routes (`/api/transcribe`, `/api/tags`, `/api/memory`,
`/api/ask`, `/api/speak`) run server-side with per-visitor and daily rate
limits; geometry, never the LLM, decides danger/safe, and an unmarked wall
answers "unknown", never "safe". Zones are guidance with a 10 cm margin,
not a guarantee. Set `SARVAM_API_KEY` in `.env.local` (see `.env.example`);
never commit a real key.

Production check: `npm run build && npm start`.

### Prototype
Open `prototype.html` in a browser (sample wall, zones, simulated voice Q&A).
Build plan: `docs/build-plan.md`.
