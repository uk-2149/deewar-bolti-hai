# Deewar Bolti Hai — Business

> One line: **people won't open this daily, but the day they open it, it
> saves them thousands.** Insurance economics, builder distribution, voice
> as the moat.

All pricing/market figures below are **hypotheses to test**, not measured
facts, unless stated otherwise. Do not present guesses as data in the pitch.

---

## 1. Market

- **Who has the problem:** every Indian homeowner who builds or renovates —
  independent houses, flats, top-floor additions, bathroom/kitchen redos.
  The pain is universal and recurring across the life of the home (drilling,
  leaks, repainting, resale), even though each home triggers it only a few
  times a year.
- **The moment that matters:** the pre-plaster window during construction
  or renovation. It is narrow (days, per wall) and it never comes back.
  Whoever owns that moment owns the product.
- **Willingness to pay logic:** during construction, spending is in lakhs;
  a one-time ₹999 (hypothesis) is invisible in that budget. The avoided
  cost of a single pipe hit (₹5,000–20,000) or a full-wall leak hunt
  (~₹15,000 vs ₹800) makes the payback story trivially easy to tell.
- **First user / design partner:** Utkal's own top-floor construction — a
  real site, real mistris, real photos. Credibility in the pitch comes
  from this, not from market-size slides.

We deliberately do **not** quote TAM numbers we haven't sourced. If a judge
asks, the honest answer: every new/renovated home is a candidate; the
constraint is distribution at the capture moment, not demand.

## 2. Why now — voice AI

- The knowledge holders (mistris) will talk but will not type, and until
  recently there was no reliable way to turn Odia/Hindi/Hinglish site speech
  into structured, queryable records. Sarvam's STT/TTS for Indian languages
  (including code-mixed Hinglish) makes the capture input and the answer
  output both voice, in the user's own language.
- Smartphones with good cameras are already on every site; the owner or
  contractor's phone is the capture device. No hardware, no sensors, no
  LiDAR requirement for v1.
- Builders/interior firms increasingly compete on handover experience and
  digital artifacts (apps, warranties, documentation packs). A "house
  memory" is a visible, demonstrable differentiator.

**Moat story:** the data asset is per-home and irreplaceable (you cannot
recreate pre-plaster knowledge after plaster), and the capture habit lives
with builders/contractors. Voice-first capture in Indian languages is the
wedge; the accumulated home memories and builder relationships are the moat.

## 3. Business model (hypotheses)

### 3.1 Owner pays once per home — ₹999 guess
- One-time ₹999 per home (to test), paid at construction/renovation time.
- Covers capture, storage of photos/audio/transcripts, and lifetime asking.
- Rationale: matches the insurance shape of the value; no subscription
  fatigue for a product used a few times a year.

### 3.2 Builder / architect / interior firm bundles at handover
- Per-home fee paid by the builder, bundled into handover as a feature:
  "ghar ki memory" with QR stickers in switchboards.
- For the builder it is marketing + fewer post-handover callbacks ("sir,
  pipe kahan hai?" calls go to the app, not their engineer).
- Volume pricing per project/society; white-label handover page possible
  later. 💭

### 3.3 Later options (not MVP, do not pitch as built)
- Renovation/architect add-on packs; resale transfer fee when a home
  changes owner; society-level maintenance memory (common lines, valves);
  anonymised, consented aggregate insights for builders (which layouts leak
  where). All 💭 roadmap.

### What we will not do
- Ads. Selling home data. Subscription for basic asking — the owner must
  trust that the memory is theirs and always accessible, especially in an
  emergency at 2am.

## 4. Distribution — the capture moment is the channel

The hardest part is not the use case; it is **catching the pre-plaster
moment**. App-store discovery will not do that. Channels, in order:

1. **Builders / contractors / interior firms** — they are on site at the
   exact moment, for every wall, as a matter of routine. Capture becomes a
   checklist item before plastering, like curing or waterproofing checks.
2. **Owners building independently** — reached through the people already
   advising them: architects, mistris themselves, material dealers
   (paint/tile shops at purchase time), home-loan/registration touchpoints.
3. **Word of mouth at the save moment** — the TV-installation save is a
   story owners retell; the QR sticker in the switchboard is a permanent,
   in-home advertisement seen by every future electrician/plumber/tenant.
4. **Resale/renovation** — memory transfer makes the product visible to the
   next owner and their architect.

Hackathon translation: pitch distribution as builders-at-handover first,
owner-direct second. Do not claim app-store virality.

## 5. Competition and alternatives

| Alternative | Why it falls short |
|---|---|
| Gallery photos on the owner's phone | Unfindable after 3 years among thousands of photos; unexplained — nothing says which line is hot water; not shared with family/tenant/buyer. |
| Architect/builder drawings (as-built plans) | Rarely exist for independent homes; often don't match site reality (mistri reroutes on site); unreadable by owners; no voice, no zones, no asking. |
| Asking the mistri later | He has moved on, changed numbers, forgotten, or charges for a visit. Knowledge locked in one head. |
| Wall scanners / stud finders (hardware) | Detect *something* behind the wall, not *what* it is, where the joint is, or which valve controls it; extra hardware nobody owns at drill time. |
| Generic home-maintenance apps / notes apps | Require typing and discipline; no capture-moment workflow; no mistri voice; no spatial zones. |
| Doing nothing (status quo) | The real competitor. Cost is paid later as damage, broken tiles, and guesswork — which is exactly the pitch. |

No direct Indian competitor is known to us doing voice-captured,
wall-level hidden-infrastructure memory; state this as "we haven't found
one", not as a proven fact.

## 6. Risks and mitigations

| Risk | Severity | Mitigation |
|---|---|---|
| Capture moment missed (plaster done before anyone captures) | **Highest** | Builder checklist distribution; missed-wall reminders during onboarding; renovation entry point (bathroom/kitchen redo reopens walls). |
| Onboarding burden >15 min → nobody finishes | High | Voice-first, template rooms, only pipe/wire walls suggested, mistri only talks; measure capture time on the real site. |
| Wrong zone/answer → user drills into a pipe trusting us | High (trust + liability) | 10 cm safety margin around every path; answers always show the photo + play the mistri, not just a verdict; language is "yeh zone danger hai", never a guarantee; depth/position marked as approximate. |
| STT errors on site noise / dialect | Medium | Sarvam keyterms for site vocabulary; transcript shown for owner confirmation; original audio always kept and playable — transcript is an index, audio is the truth. |
| Willingness to pay unproven | Medium | Pricing experiments (§7); builder-bundle route where owner never sees a price. |
| Privacy: photos/audio of a home, family access | Medium | Address optional; owner controls sharing; view-only family/tenant access; no data sale; export/delete home memory. |
| Builder won't change site routine | Medium | Capture framed as handover marketing + fewer callbacks; pilot with one small builder/interior firm; keep per-wall capture ~3 min. |
| Platform/API dependence (Sarvam pricing, model changes) | Low–Med | Audio + transcripts stored in open formats; STT/TTS behind our own API routes so provider/model can change; seeded demo works offline. |
| Low usage frequency → forgotten product | Low | QR sticker in switchboard is the reminder; value story is per-incident, not engagement. |

## 7. Pricing experiments (post-hackathon, in order)

1. **Concierge pilot:** capture 5–10 real homes manually (own top floor
   first) free; measure capture time, ask moments, and whether owners show
   it to others. Learn before pricing.
2. **Owner price test:** ₹499 vs ₹999 vs ₹1,499 one-time at
   construction/renovation touchpoints; measure conversion and objections.
3. **Builder bundle test:** one interior firm/builder, per-home fee,
   handover inclusion; measure callback reduction and owner delight.
4. **Transfer test:** resale memory transfer free vs paid — trust may be
   worth more than the fee.

Success metric that matters early: **saves** — times an ask prevented
damage or a wall-breaking — not downloads or DAU.

## 8. Roadmap beyond the hackathon

- **Phase 1 (hackathon, 26–29 Dec 2026):** capture → zones → ask → mistri
  playback loop; seeded demo home; Checkpoint 2 STT proof. ✅/📋 per
  REQUIREMENTS.
- **Phase 2 (real-site pilot):** capture Utkal's top floor for real;
  persistence (DB + object storage), accounts, QR handover, family
  view-only access; 5–10 concierge homes.
- **Phase 3 (builder channel):** builder checklist workflow, per-project
  pricing, handover transfer, callback-reduction measurement.
- **Phase 4 (product depth):** AR overlay aligned on switch/door anchors,
  LiDAR depth where available, society common-infrastructure memory,
  renovation/resale transfer, more languages and mistri dialects.

## 9. Related docs

- `docs/PRODUCT.md` — personas, scenario, onboarding, MVP scope.
- `docs/TECHNICAL.md` — how it is built; safety-margin design.
- `docs/REQUIREMENTS.md` — requirements and acceptance criteria.
