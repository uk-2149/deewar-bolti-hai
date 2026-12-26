# Deewar Bolti Hai — Product

> **A house you can ask.** Capture walls before plastering, in the mistri's own
> voice. Years later, ask the finished wall where it is safe to drill — and
> hear the mistri answer.

Status key used across all docs: **✅ Built** · **🔨 In progress** · **📋 Planned**
· **💭 Roadmap (post-hackathon)**.

Current state (26 Dec 2026): capture screen + Sarvam STT slice ✅ built
(`app/page.tsx`, `app/api/transcribe/route.ts`). Zones, ask flow, TTS,
persistence 📋 planned for 27–28 Dec. See `docs/REQUIREMENTS.md` for the
day plan and `docs/build-plan.md` for the original plan.

---

## 1. The problem: Indian homes have no memory

Pipes and wires get buried in brick and plaster, and usually only the mistri
(plumber/electrician/mason) knows where they run. That knowledge walks away
when he leaves the site.

Years later:

- You drill for a TV or AC and hit a water line — flood, broken tiles,
  ₹5,000–20,000 of damage and repair.
- A damp patch appears; the plumber says "poori deewar todni padegi" because
  nobody knows where the pipe or joint is. Half the bathroom gets broken to
  find one leak (₹15,000 instead of ₹800).
- At 2am a pipe bursts and nobody remembers where the main valve is.
- Repainting: the paint code is forgotten, the new shade doesn't match.
- A tile cracks; the batch is unknown, the replacement looks different.

Every Indian home is built by people who know exactly where everything is —
and that knowledge is never recorded, because the people who have it **talk,
they don't type**. Documentation tools that ask a mistri to fill a form will
never be used. Voice is the only realistic input.

## 2. The product in one paragraph

Before plastering, you photograph each important wall while the electrician
and plumber explain it in their own language: *"Yeh garam paani ki line hai,
switch ke upar se jaati hai."* The app transcribes the explanation (Sarvam
STT), you trace the pipe/wire paths on the photo, and the wall's memory is
saved. Years later you point at the finished wall and ask, *"Yahan TV laga
sakta hoon?"* — the app shows the old pre-plaster photo with danger/safe
zones, plays the mistri's original voice, and answers in your language
(Sarvam TTS). It also remembers the main valve, paint codes, tile batches,
and who did the waterproofing.

## 3. Personas

### 3.1 Owner (primary user, pays)
Building or renovating a home; present on site during construction, or
receives the memory at handover from the builder. First user: Utkal himself,
planning his own top floor. Wants: never drill into a pipe, never break a
whole wall for a leak, answers at 2am. Comfortable with a smartphone;
speaks Hindi/Odia/Hinglish/English.

### 3.2 Builder / architect / interior firm (distribution + payer)
Hands over flats/homes and wants a differentiator: "hum sirf ghar nahi, ghar
ki memory dete hain." Their site team does the capture during construction;
the memory transfers to the owner at handover. Wants: zero extra site
burden, a handover artifact owners actually show neighbours.

### 3.3 Mistri — plumber / electrician / mason (knowledge source, never a "user")
20 years of experience, speaks Odia/Hindi/Hinglish, has never typed an
email. **No account, no typing, no forms.** Someone hands him a phone with
one big mic button and one line: *"Bhaiya, batao kya kahan hai."* He talks
for 30 seconds. That is his entire interaction. If capture ever requires
more of him than talking, the product fails.

### 3.4 Tenant / family member (later asker)
Papa at home, a tenant, a spouse — someone who didn't build the house and
doesn't know where anything is, possibly while the owner is in another city.
Scans the QR sticker inside the switchboard, asks in Odia/Hindi by voice,
gets the answer. View-only access; cannot edit the memory.

## 4. Full user scenario (also the demo script)

**Characters:** Utkal, building his top floor in Bhubaneswar. Raju mistri,
plumber, 20 years of experience, speaks Odia/Hinglish.

**Day 1 — before plastering (capture, ~10 minutes).** The living-room wall
is bare brick; pipes and conduits are exposed. Utkal opens Deewar Bolti
Hai, selects *Living Room → TV Wall*, sticks two tape markers 1 metre apart,
takes a straight photo, taps the switchboard (an anchor that will still be
visible after plaster). He hands the phone to Raju mistri: *"Bhaiya, bas bol
do kya kahan hai."* Raju says: *"Yeh garam paani ki line hai, switch ke upar
se jaati hai. Neeche drain hai. Left side pura khali hai, wahan kuch
nahi."* Sarvam transcribes it; the app suggests tags (hot-water pipe,
drain, safe zone left); Utkal traces the pipe path with his finger on the
photo. Same for the bathroom and kitchen walls; the electrician explains
the conduit runs. Total time: one chai break. House memory is added by
voice: *"Main valve bathroom ke bahar, washbasin ke neeche."* Paint code
and tile batch are photographed from the boxes.

**Handover day.** Plaster and paint done. The house looks finished — and
now it remembers. A small QR sticker goes inside the switchboard: *"Is
deewar ke baare mein kuch poochna hai? Scan karo."*

**Three years later — the TV moment.** A 55-inch TV arrives. The installer
points beside the switchboard: *"Sir, yahan drill kar doon?"* Utkal scans
the QR, asks by voice: *"Yahan TV laga sakta hoon?"* The finished wall on
screen opens to the old brick photo — red zone over the hot-water line,
green zone on the left. Raju mistri's voice plays from three years ago.
The app answers in Hindi: *"Switch ke right side drill mat karo, garam
paani ki line hai. TV left side lagao, woh safe hai."* The installer moves
40 cm left. No flood, no broken tiles.

**Year five — the leak.** A damp patch on the bathroom wall. Instead of
breaking half the bathroom, the wall memory shows the cold-water line runs
exactly behind that patch, joint at 90 cm height. The plumber opens one
tile, fixes the joint. ₹800 instead of ₹15,000.

**Year seven — repainting.** *"Living room ka paint code kya tha?"* →
*"Asian Paints 8432."* Same shade, no guessing.

**Pitch line:** *"Every Indian home is built by people who know exactly
where everything is — and that knowledge walks away when they leave. Deewar
Bolti Hai makes the house remember, in the mistri's own voice."*

## 5. Onboarding a house (~15 minutes, once) 📋

Design rule: **if onboarding takes more than ~15 minutes, nobody will do
it.** Every step is voice-first; typing only for names.

**Step 0 — Who onboards.** Owner or builder. The mistri never onboards; he
only talks (see §3.3).

**Step 1 — Create the home (~2 min).** Name ("Top Floor, Bhubaneswar"),
type (flat / independent house / renovation), floors. Address optional —
privacy by default.

**Step 2 — Rooms.** Templates: Living, Kitchen, Bathroom, Bedroom, Balcony;
custom rooms allowed. The app suggests only walls likely to hide pipe/wire
(TV wall, shower wall, sink wall, switchboard wall) — capturing every wall
is unnecessary burden.

**Step 3 — Per-wall capture (~3 min each).** The critical step; capture
quality decides answer quality years later.

1. Select wall: *Living Room → TV Wall*.
2. Stick two tape markers 1 m apart (scale reference for wall-cm
   coordinates — see `docs/TECHNICAL.md` §5).
3. Take a straight-on photo; app warns if too skewed, asks for retake.
4. Tap anchors that survive plaster: switchboard, door frame, window,
   floor line.
5. **Mistri mode:** one big mic button, one line on screen — *"Bhaiya,
   batao kya kahan hai."* He speaks in his language; Sarvam STT transcribes;
   tags are suggested (pipe/wire/valve/drain + position hint).
6. Trace pipe/wire paths on the photo with a finger; taps convert to wall
   coordinates (cm); danger zone = path + safety margin.
7. Depth note by voice: *"pipe chaar inch andar hai"* — stored as a note.

**Step 4 — House memory by voice (~1 min).** The app asks one by one, owner
answers by voice: main valve location, paint code (box photo also works),
tile batch, waterproofing contractor + guarantee. Anything unknown is
skipped and can be added later.

**Step 5 — Verification.** Summary: rooms, walls captured, danger zones,
memory items. Missed walls are highlighted — *"Bathroom shower wall capture
nahi hui, plaster se pehle kar lo."* This reminder is itself product value:
the capture moment does not come back.

**Step 6 — Handover.** QR sticker inside each captured wall's switchboard;
family members get access (view-only or full); if a builder onboarded, the
home transfers to the owner and builder access ends.

## 6. Use cases — why anyone uses it

This is **insurance, not a daily app**: capture once, value lands the day a
mistake was about to happen. Low frequency, high stakes.

1. **Before drilling** — TV, AC, geyser, shelf, frames; 2–4 times a year in
   most homes. One pipe hit costs ₹5,000–20,000; one save repays the price
   many times over.
2. **Leak hunting** — open one tile where the joint is, not half the
   bathroom (₹800 vs ~₹15,000).
3. **Renovation / resale** — the hidden map goes to the buyer/architect;
   for builders it is a handover differentiator.
4. **Forgotten things at 2am** — main valve, paint code, tile batch,
   waterproofing guarantee, which mistri did what.
5. **Family / tenant** — scan QR, ask in Odia/Hindi; knowledge is not locked
   in one person's head or one city.

**Objection: "Photo toh gallery mein bhi hai."** Three years later, among
4,000 photos, that wall is unfindable — and even if found, nothing says
which line is hot water. The product is not the photo; it is **mistri
explanation + danger zone + voice answer, at the right moment**.

## 7. MVP scope (Sarvam Year-End Hackathon, submit by 29 Dec 2026)

The loop that *is* the product — **capture → zones → ask → mistri playback**
— is never cut.

| # | Feature | Status |
|---|---------|--------|
| 1 | Capture screen: wall photo upload + preview | ✅ Built (`app/page.tsx`) |
| 2 | Voice-note recording (MediaRecorder, 30s cap) + audio upload fallback | ✅ Built |
| 3 | Sarvam STT transcription + detected language | ✅ Built (`app/api/transcribe/route.ts`); live test needs API key |
| 4 | Transcript → structured tags (LLM, strict schema) | 📋 Planned |
| 5 | Zone annotation: trace paths, danger/safe zones on photo | 📋 Planned (27 Dec) |
| 6 | Rooms/walls list, house-memory entries | 📋 Planned (27 Dec) |
| 7 | Ask flow: voice question → photo + zones + mistri playback | 📋 Planned (28 Dec) |
| 8 | Spoken answer via Sarvam TTS | 📋 Planned (28 Dec) |
| 9 | Seeded realistic sample home for demo | 🔨 `data/sample-home.json` exists; wiring 📋 |
| 10 | Simulated prototype (`prototype.html`) | ✅ Built (static demo of the magic moment) |

## 8. Non-goals (explicitly out of MVP)

- **True AR alignment** of the old photo onto the finished wall. Side-by-side
  photo + zones gives the same demo magic at ~10% of the engineering.
  ARKit/ARCore overlay is a phase-2 pitch, not a build item. 💭
- **Full 3D model of the house.** Wall-relative 2D coordinates in cm are
  enough to answer "can I drill here?" safely (see TECHNICAL §5).
- **Accounts/auth/multi-user permissions** beyond a demo-level notion.
  Handover transfer and view-only family access are product design, not
  hackathon code. 💭
- **Payments, builder dashboard, CRM.** Business model is a pitch, not code,
  this week. 💭
- **Automatic pipe detection from photos (CV).** The mistri's voice + human
  tracing is the input; CV detection is unreliable and unnecessary for MVP.
- **Native mobile app.** Responsive web (Next.js) only; the phone browser
  is the device.

## 9. Success criteria for the hackathon demo

The demo wins if a judge remembers one moment: **a plain wall turns
transparent and the mistri speaks.**

1. **90-second demo flow works end to end** on the seeded home: finished
   wall → voice question "TV yahan laga sakta hoon?" → pre-plaster photo
   with red/green zones → mistri's original voice plays → spoken answer in
   Hindi → bonus "Main valve kahan hai?" answered from house memory.
2. **Sarvam is load-bearing, not decorative:** STT captures the mistri,
   TTS answers the owner, in Indian languages (Hindi/Odia/Hinglish). If
   Sarvam were removed, the product could not exist — judges should feel
   that.
3. **Capture is shown live or near-live:** record a real voice note, see a
   real transcript appear (Checkpoint 2, 26 Dec night, is exactly this).
4. **Demo does not depend on live network for the seeded home** — seeded
   data + cached audio; live STT is shown in the capture segment only.
5. **The hard questions have honest answers:** capture-moment distribution
   (builders), no-AR decision, wall-cm coordinates + safety margin,
   ₹999/builder-bundle pricing as a hypothesis to test.
6. **Submitted early on 29 Dec** with demo video, README, and daily progress
   posts/commits feeding the leaderboard (10% of score; 90% is judges).

## 10. Related docs

- `docs/BUSINESS.md` — market, model, distribution, risks.
- `docs/TECHNICAL.md` — stack, data model, coordinates, Sarvam integration.
- `docs/REQUIREMENTS.md` — numbered requirements, acceptance criteria, plan.
- `docs/build-plan.md` — original day plan and design notes.
