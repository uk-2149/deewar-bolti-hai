"use client";

import { useState } from "react";
import type { HomeData, MemoryFact, MemoryItem } from "@/lib/home";
import { newId, saveMedia, useMediaUrl } from "@/lib/store";
import { useLang } from "@/lib/i18n";
import { errorMessage, transcribeAudio } from "@/lib/voice";
import { AudioPlayer } from "./audio-player";
import { Screws } from "./icons";
import { RecordButton } from "./record-button";

// Hinglish source strings; t() renders them in the UI language. A kind used
// as a saved item's default label stays in this source form in the data.
const KINDS: Record<MemoryItem["kind"], string> = {
  main_valve: "Main valve",
  paint_code: "Paint code",
  tile_batch: "Tile batch",
  waterproofing: "Waterproofing",
  other: "Kuch aur",
};

const EMPTY: MemoryFact = { kind: "main_valve", label: "", value: "" };

type Spoken = { audio: Blob; transcript: string; facts: MemoryFact[] };

/** A message kept as its Hinglish source (+vars), translated at render. */
type Msg = { source: string; vars?: Record<string, string | number> };

/** Main valve, paint, tiles…: listed, and added by voice or by typing. */
export function MemoryCard(props: {
  data: HomeData;
  update: (change: (current: HomeData) => HomeData) => Promise<boolean>;
}) {
  const { data, update } = props;
  const { t } = useLang();
  const [typed, setTyped] = useState<MemoryFact>(EMPTY);
  const [spoken, setSpoken] = useState<Spoken | null>(null);
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState<Msg | null>(null);

  function add(facts: MemoryFact[], audioUrl?: string): Promise<boolean> {
    return update((d) => ({
      ...d,
      memoryItems: [
        ...d.memoryItems,
        ...facts.map((f) => ({
          kind: f.kind,
          label: f.label.trim() || KINDS[f.kind],
          value: f.value.trim(),
          id: newId("mem"),
          homeId: d.home.id,
          ...(audioUrl ? { audioUrl } : {}),
        })),
      ],
    }));
  }

  async function onVoice(audio: Blob, filename: string) {
    setBusy("Sarvam sun ke likh raha hai…");
    try {
      const { transcript } = await transcribeAudio(audio, filename);
      // If sorting fails, the owner can still save the plain words.
      const plain: MemoryFact = { kind: "other", label: "", value: transcript.slice(0, 500) };
      setBusy("Samajh raha hoon…");
      const res = await fetch("/api/memory", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ transcript }),
      }).catch(() => null);
      const reply = await res?.json().catch(() => null);
      const facts: MemoryFact[] = res?.ok && reply?.items?.length ? reply.items : [plain];
      setSpoken({ audio, transcript, facts });
    } catch (e) {
      setError({
        source: "{error} Neeche likh ke bhi jod sakte ho.",
        vars: { error: errorMessage(e, t) },
      });
    } finally {
      setBusy("");
    }
  }

  async function saveSpoken() {
    if (!spoken) return;
    setBusy("Save ho raha hai…");
    try {
      const audioUrl = await saveMedia(spoken.audio);
      if (await add(spoken.facts, audioUrl)) setSpoken(null);
    } catch {
      setError({ source: "Awaaz save nahi hui. Phone mein jagah check karo." });
    } finally {
      setBusy("");
    }
  }

  function setFacts(facts: MemoryFact[]) {
    if (spoken) setSpoken(facts.length ? { ...spoken, facts } : null);
  }

  return (
    <section className="dado" id="memory">
      <h2>{t("Ghar ki yaaddaasht")}</h2>
      <div className="paper diary">
        {data.memoryItems.map((m) => (
          <SavedItem
            key={m.id}
            item={m}
            onRemove={() => {
              if (!confirm(t("“{label}” hata dein?", { label: m.label }))) return;
              void update((d) => ({ ...d, memoryItems: d.memoryItems.filter((x) => x.id !== m.id) }));
            }}
          />
        ))}

        {!adding && (
          <button type="button" className="btn wide" onClick={() => setAdding(true)}>
            {t("+ Yaad rakho")}
          </button>
        )}
      </div>

      {adding && (
        <div className="plate">
          <Screws />
          <RecordButton
            title={t("Kya yaad rakhna hai?")}
            busy={busy !== ""}
            status={t(busy || "Bolke jodo, jaise “Main valve washbasin ke neeche hai”")}
            onStart={() => {
              setError(null);
              setSpoken(null);
            }}
            onDone={onVoice}
            onError={(message) => setError({ source: message })}
          />
          {error && <div className="error">{t(error.source, error.vars)}</div>}
          {spoken && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void saveSpoken();
              }}
            >
              <p className="transcript">“{spoken.transcript}”</p>
              <p className="status">{t("Check karo, khaaskar number. Galat ho toh theek karke save karo.")}</p>
              {spoken.facts.map((fact, i) => (
                <div key={i} className="row">
                  <FactFields
                    fact={fact}
                    onChange={(f) => setFacts(spoken.facts.map((x, j) => (j === i ? f : x)))}
                  />
                  <button
                    type="button"
                    className="link"
                    onClick={() => setFacts(spoken.facts.filter((_, j) => j !== i))}
                  >
                    {t("Hatao")}
                  </button>
                </div>
              ))}
              <div className="row">
                <button className="btn" disabled={busy !== "" || spoken.facts.some((f) => !f.value.trim())}>
                  {t("Sahi hai, yaad rakho")}
                </button>
              </div>
            </form>
          )}

          {!spoken && (
            <form
              className="row"
              onSubmit={async (e) => {
                e.preventDefault();
                if (typed.value.trim() && (await add([typed]))) setTyped({ ...EMPTY, kind: typed.kind });
              }}
            >
              <FactFields fact={typed} onChange={setTyped} />
              <button className="btn">{t("Yaad rakho")}</button>
            </form>
          )}
          <button
            type="button"
            className="link"
            disabled={busy !== ""}
            onClick={() => {
              setAdding(false);
              setSpoken(null);
              setError(null);
            }}
          >
            {t("Band karo")}
          </button>
        </div>
      )}
    </section>
  );
}

function FactFields({ fact, onChange }: { fact: MemoryFact; onChange: (fact: MemoryFact) => void }) {
  const { t } = useLang();
  return (
    <>
      <select
        aria-label={t("Kis cheez ke baare mein")}
        value={fact.kind}
        onChange={(e) => onChange({ ...fact, kind: e.target.value as MemoryFact["kind"] })}
      >
        {Object.entries(KINDS).map(([kind, name]) => (
          <option key={kind} value={kind}>
            {t(name)}
          </option>
        ))}
      </select>
      <input
        aria-label={t("Naam")}
        placeholder={t("Naam (optional)")}
        maxLength={120}
        value={fact.label}
        onChange={(e) => onChange({ ...fact, label: e.target.value })}
      />
      <input
        className="grow"
        aria-label={t("Kya yaad rakhna hai")}
        placeholder={t("Kya yaad rakhna hai?")}
        maxLength={500}
        value={fact.value}
        onChange={(e) => onChange({ ...fact, value: e.target.value })}
      />
    </>
  );
}

function SavedItem({ item, onRemove }: { item: MemoryItem; onRemove: () => void }) {
  const { t } = useLang();
  const audio = useMediaUrl(item.audioUrl);
  return (
    <div className="diary-line">
      <div className="item">
        <span className="item-label">{item.label}</span>
        <strong>{item.value}</strong>
        <button type="button" className="link" onClick={onRemove}>
          {t("Hatao")}
        </button>
      </div>
      {audio && <AudioPlayer src={audio} label={item.label} />}
    </div>
  );
}
