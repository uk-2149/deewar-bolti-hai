import { bounds, checkSpot, photoToCm, type Rect } from "./geometry";
import type { HomeData, MemoryItem, Point, Wall } from "./home";

/**
 * Answers come from stored data and geometry, never from an LLM: a wrong side
 * here means a drilled pipe. The LLM only helps to read unusual questions and
 * to translate. This file has no network calls, so the seeded home can also be
 * asked offline.
 */

export type Intent =
  | { kind: "drill" }
  | { kind: "paths" }
  | { kind: "memory"; itemIds: string[] }
  | { kind: "unknown" };

export type Answer = {
  verdict: "danger" | "safe" | "unknown" | "info";
  /** Shown on screen. */
  text: string;
  /** Sent to TTS: same meaning, native script. */
  speech: string;
  languageCode: string;
  /** Mistri voice note that backs this answer. */
  noteId: string | null;
};

// ---------- reading the question ----------

const DRILL =
  /\b(tv|television|drill\w*|shelf|shelves|almirah|almari|cabinet|keel|nail|screw|hang|mount|ched|hole)\b|laga+\s*(sak|du|doo?n|u)|टीवी|टी\.?\s?वी|ड्रिल|शेल्फ|अलमारी|कील|छेद|टांग|टाँग|लगा\s*(सक|दू|ऊ)|ଟିଭି|ଟି\.?\s?ଭି|ଡ୍ରିଲ|କଣ୍ଟା|ସେଲଫ|ଲଗାଇ/i;
const PATHS =
  /\b(pipe\w*|wire\w*|wiring|line|taar|drain)\b|पाइप|वायर|लाइन|तार|ड्रेन|ପାଇପ|ୱାୟାର|ତାର|ଲାଇନ/i;
const MEMORY: [MemoryItem["kind"], RegExp][] = [
  ["main_valve", /\bvalve?\b|वाल्व|वॉल्व|ଭାଲ୍ଭ|ଭଲଭ/i],
  ["paint_code", /\b(paint|colou?r|rang)\b|पेंट|पेन्ट|कलर|रंग|ପେଣ୍ଟ|ରଙ୍ଗ/i],
  ["tile_batch", /\btiles?\b|टाइल|ଟାଇଲ/i],
  ["waterproofing", /water\s?-?proof|वाटर\s?-?प्रूफ|वॉटर\s?-?प्रूफ|ୱାଟର\s?-?ପ୍ରୁଫ/i],
];
/** Things whose bracket needs an area, not one hole. */
const WIDE_MOUNT = /\b(tv|television|shelf|shelves|almirah|almari|cabinet)\b|टीवी|टी\.?\s?वी|शेल्फ|अलमारी|ଟିଭି|ଟି\.?\s?ଭି|ସେଲଫ/i;

/** Reads common questions by keyword. `certain` is false when an LLM should have a look. */
export function readIntent(question: string, data: HomeData): { intent: Intent; certain: boolean } {
  const kinds = MEMORY.filter(([, pattern]) => pattern.test(question)).map(([kind]) => kind);
  const itemIds = data.memoryItems
    .filter(
      (item) =>
        kinds.includes(item.kind) ||
        (item.kind === "other" && question.toLowerCase().includes(item.label.toLowerCase())),
    )
    .map((item) => item.id);
  const asksMemory = kinds.length > 0 || itemIds.length > 0;

  // When both match, treat it as drilling: the cautious reading.
  if (DRILL.test(question)) return { intent: { kind: "drill" }, certain: !asksMemory };
  if (asksMemory) return { intent: { kind: "memory", itemIds }, certain: true };
  if (PATHS.test(question)) return { intent: { kind: "paths" }, certain: true };
  return { intent: { kind: "unknown" }, certain: false };
}

/** Language of a typed question. Roman text is Hinglish unless it is clearly English. */
export function guessLanguage(question: string): string {
  if (/[\u0B00-\u0B7F]/.test(question)) return "od-IN";
  if (/[\u0900-\u097F]/.test(question)) return "hi-IN";
  const hinglish = /\b(kya|hai|hain|kahan|kahaan|yahan|wahan|sakta|sakti|sakte|hoon|kaun\w*|mein|ka|ki|ke|lagau?n)\b/i;
  const english = /\b(can|where|is|the|what|which|how|should|i|my)\b/i;
  return !hinglish.test(question) && english.test(question) ? "en-IN" : "hi-IN";
}

// ---------- building the answer ----------

/** One sentence in Hinglish (screen), Hindi (speech) and English. */
type Line = { hing: string; hi: string; en: string };

const ANCHOR: Record<string, Line> = {
  switchboard: { hing: "switchboard", hi: "स्विचबोर्ड", en: "switchboard" },
  door: { hing: "darwaze", hi: "दरवाज़े", en: "door" },
  window: { hing: "khidki", hi: "खिड़की", en: "window" },
};

/** Where an area is, relative to something still visible after plaster. */
function where(area: Rect, wall: Wall): Line {
  const visible = wall.anchors.filter((a) => a.kind !== "floor_line");
  const anchor =
    visible.find((a) => a.kind === "switchboard") ??
    visible.sort((a, b) => Math.abs(a.xCm - area.minX) - Math.abs(b.xCm - area.minX))[0];
  const about = (cm: number) => Math.max(5, Math.round(cm / 5) * 5);

  if (!anchor) {
    const from = Math.max(0, Math.round(area.minX / 5) * 5);
    const to = about(area.maxX);
    return {
      hing: `deewar ke left kone se lagbhag ${from} se ${to} cm par`,
      hi: `दीवार के बाएँ कोने से लगभग ${from} से ${to} सेंटीमीटर पर`,
      en: `roughly ${from} to ${to} cm from the left corner of the wall`,
    };
  }
  const name = ANCHOR[anchor.kind];
  const tolerance = 5;
  if (area.maxX < anchor.xCm - tolerance) {
    const cm = about(anchor.xCm - area.maxX);
    return {
      hing: `${name.hing} ke left side mein, lagbhag ${cm} cm door`,
      hi: `${name.hi} के बाईं तरफ़, लगभग ${cm} सेंटीमीटर दूर`,
      en: `to the left of the ${name.en}, about ${cm} cm away`,
    };
  }
  if (area.minX > anchor.xCm + tolerance) {
    const cm = about(area.minX - anchor.xCm);
    return {
      hing: `${name.hing} ke right side mein, lagbhag ${cm} cm door`,
      hi: `${name.hi} के दाईं तरफ़, लगभग ${cm} सेंटीमीटर दूर`,
      en: `to the right of the ${name.en}, about ${cm} cm away`,
    };
  }
  const above = area.maxY > anchor.yCm + tolerance;
  const below = area.minY < anchor.yCm - tolerance;
  if (above && !below) {
    return { hing: `${name.hing} ke upar`, hi: `${name.hi} के ऊपर`, en: `above the ${name.en}` };
  }
  if (below && !above) {
    return { hing: `${name.hing} ke neeche`, hi: `${name.hi} के नीचे`, en: `below the ${name.en}` };
  }
  return {
    hing: `${name.hing} ki seedh mein, upar aur neeche dono taraf`,
    hi: `${name.hi} की सीध में, ऊपर और नीचे दोनों तरफ़`,
    en: `in line with the ${name.en}, both above and below it`,
  };
}

const CHECK_FIRST: Line = {
  hing: "Drill se pehle plumber ya electrician se check karwa lo.",
  hi: "ड्रिल से पहले प्लंबर या इलेक्ट्रीशियन से चेक करवा लो।",
  en: "Get a plumber or electrician to check before drilling.",
};

export function buildAnswer(
  data: HomeData,
  intent: Intent,
  opts: {
    question: string;
    languageCode: string;
    wallId: string | null;
    tapCm: Point | null;
    /** UI language for the written answer; speech still follows the question. */
    displayLang?: "hinglish" | "en" | "hi";
  },
): Answer {
  const lines: Line[] = [];
  const finish = (verdict: Answer["verdict"], noteId: string | null = null): Answer => {
    // English if the UI is English or the question was; Hindi script if the
    // UI is Hindi; Hinglish otherwise. Speech/TTS matches: en-IN for
    // English, hi-IN for everything else (Odia etc. are translated by the
    // ask route, which overrides text, speech and languageCode).
    const english = opts.displayLang === "en" || opts.languageCode === "en-IN";
    const shown = english ? "en" : opts.displayLang === "hi" ? "hi" : "hing";
    return {
      verdict,
      text: lines.map((l) => l[shown]).join(" "),
      speech: lines.map((l) => (english ? l.en : l.hi)).join(" "),
      languageCode: english ? "en-IN" : "hi-IN",
      noteId,
    };
  };

  if (intent.kind === "memory") {
    const items = data.memoryItems.filter((item) => intent.itemIds.includes(item.id));
    for (const { label, value } of items) {
      const line = `${label}: ${value}.`;
      lines.push({ hing: line, hi: line, en: line });
    }
    if (items.length === 0) {
      lines.push({
        hing: "Iska record ghar ki yaaddaasht mein nahi hai. Pata chale toh jod do.",
        hi: "इसका रिकॉर्ड घर की याददाश्त में नहीं है। पता चले तो जोड़ दो।",
        en: "The house has no record of this yet. Add it when you find out.",
      });
    }
    return finish(items.length ? "info" : "unknown");
  }

  if (intent.kind === "unknown") {
    lines.push({
      hing: "Yeh sawaal samajh nahi aaya. Aise poochho: “Yahan TV laga sakta hoon?” ya “Main valve kahan hai?”",
      hi: "यह सवाल समझ नहीं आया। ऐसे पूछो: यहाँ टीवी लगा सकता हूँ? या, मेन वाल्व कहाँ है?",
      en: "I did not understand that. Try “Can I mount a TV here?” or “Where is the main valve?”",
    });
    return finish("unknown");
  }

  const wall = data.walls.find((w) => w.id === opts.wallId);
  if (!wall) {
    lines.push({
      hing: "Kaunsi deewar? Pehle list se deewar chuno, phir poochho.",
      hi: "कौन सी दीवार? पहले लिस्ट से दीवार चुनो, फिर पूछो।",
      en: "Which wall? Pick a wall from the list first, then ask.",
    });
    return finish("unknown");
  }

  const paths = data.paths.filter((p) => p.wallId === wall.id);
  const zones = data.zones.filter((z) => z.wallId === wall.id);
  const latestNote = data.voiceNotes.filter((n) => n.wallId === wall.id).at(-1)?.id ?? null;
  const noteId = paths.find((p) => p.voiceNoteId)?.voiceNoteId ?? latestNote;

  const suggestSafe = () => {
    for (const zone of zones.filter((z) => z.kind === "safe")) {
      const at = where(bounds(zone.polygon.map((p) => photoToCm(p, wall))), wall);
      lines.push({
        hing: `Hara area khali mark hai: ${at.hing}.`,
        hi: `हरा एरिया खाली मार्क है: ${at.hi}।`,
        en: `The green area is marked empty: ${at.en}.`,
      });
    }
  };

  if (intent.kind === "drill" && opts.tapCm) {
    // A TV or shelf bracket spreads its holes over roughly 60 × 40 cm.
    const wide = WIDE_MOUNT.test(opts.question);
    const [w, h] = wide ? [30, 20] : [0, 0];
    const { x, y } = opts.tapCm;
    const spot = { minX: x - w, maxX: x + w, minY: y - h, maxY: y + h };
    const { verdict, label, path } = checkSpot(spot, wall, paths, zones);

    if (verdict === "danger") {
      lines.push({
        hing: `Nahi, yahan drill mat karo. Yahan ${label} ka danger zone hai.`,
        hi: `नहीं, यहाँ ड्रिल मत करो। यहाँ ${label} का डेंजर ज़ोन है।`,
        en: `No, do not drill here. This is inside the danger zone of: ${label}.`,
      });
      suggestSafe();
    } else if (verdict === "safe") {
      lines.push({
        hing: "Haan, yeh jagah khali mark hai aur record mein yahan koi pipe ya wire nahi hai. Hare area ke andar hi raho.",
        hi: "हाँ, यह जगह खाली मार्क है और रिकॉर्ड में यहाँ कोई पाइप या वायर नहीं है। हरे एरिया के अंदर ही रहो।",
        en: "Yes, this spot is marked empty and no pipe or wire is recorded here. Stay inside the green area.",
      });
    } else {
      lines.push(
        {
          hing: "Pakka nahi keh sakte. Yeh jagah khali mark nahi hui hai.",
          hi: "पक्का नहीं कह सकते। यह जगह खाली मार्क नहीं हुई है।",
          en: "Not sure. This spot was never marked as empty.",
        },
        CHECK_FIRST,
      );
      suggestSafe();
    }
    return finish(verdict, path?.voiceNoteId ?? noteId);
  }

  if (paths.length === 0 && zones.length === 0) {
    lines.push(
      {
        hing: "Is deewar pe abhi koi pipe ya wire mark nahi hai.",
        hi: "इस दीवार पर अभी कोई पाइप या वायर मार्क नहीं है।",
        en: "No pipe or wire has been marked on this wall yet.",
      },
      CHECK_FIRST,
    );
    return finish("unknown", noteId);
  }
  for (const path of paths) {
    const at = where(bounds(path.pointsCm), wall);
    lines.push({
      hing: `${path.label} ${at.hing} hai. Lal area mein drill mat karo.`,
      hi: `${path.label} ${at.hi} है। लाल एरिया में ड्रिल मत करो।`,
      en: `${path.label} is ${at.en}. Do not drill in the red area.`,
    });
  }
  suggestSafe();
  if (intent.kind === "drill") {
    lines.push({
      hing: "Pakki jagah ke liye photo pe tap karke phir poochho.",
      hi: "पक्की जगह के लिए फ़ोटो पर टैप करके फिर पूछो।",
      en: "For an exact spot, tap it on the photo and ask again.",
    });
  }
  return finish("info", noteId);
}
