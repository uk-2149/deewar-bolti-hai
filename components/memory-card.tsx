"use client";

import { useState } from "react";
import type { HomeData, MemoryFact, MemoryItem } from "@/lib/home";
import { newId, saveMedia, useMediaUrl } from "@/lib/store";
import { transcribeAudio } from "@/lib/voice";
import { AudioPlayer } from "./audio-player";
import { Screws } from "./icons";
import { RecordButton } from "./record-button";

const KINDS: Record<MemoryItem["kind"], string> = {
  main_valve: "Main valve",
  paint_code: "Paint code",
  tile_batch: "Tile batch",
  waterproofing: "Waterproofing",
  other: "Kuch aur",
};

const EMPTY: MemoryFact = { kind: "main_valve", label: "", value: "" };

type Spoken = { audio: Blob; transcript: string; facts: MemoryFact[] };

/** Main valve, paint, tiles…: listed, and added by voice or by typing. */
export function MemoryCard(props: {
  data: HomeData;
  update: (change: (current: HomeData) => HomeData) => Promise<boolean>;
}) {
  const { data, update } = props;
  const [typed, setTyped] = useState<MemoryFact>(EMPTY);
  const [spoken, setSpoken] = useState<Spoken | null>(null);
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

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
      setError(`${(e as Error).message} Neeche likh ke bhi jod sakte ho.`);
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
      setError("Awaaz save nahi hui. Phone mein jagah check karo.");
    } finally {
      setBusy("");
    }
  }

  function setFacts(facts: MemoryFact[]) {
    if (spoken) setSpoken(facts.length ? { ...spoken, facts } : null);
  }

  return (
    <section className="dado" id="memory">
      <h2>Ghar ki yaaddaasht</h2>
      <div className="paper diary">
        {data.memoryItems.map((m) => (
          <SavedItem
            key={m.id}
            item={m}
            onRemove={() => {
              if (!confirm(`“${m.label}” hata dein?`)) return;
              void update((d) => ({ ...d, memoryItems: d.memoryItems.filter((x) => x.id !== m.id) }));
            }}
          />
        ))}

        {!adding && (
          <button type="button" className="btn wide" onClick={() => setAdding(true)}>
            + Yaad rakho
          </button>
        )}
      </div>

      {adding && (
        <div className="plate">
          <Screws />
          <RecordButton
            title="Kya yaad rakhna hai?"
            busy={busy !== ""}
            status={busy || "Bolke jodo, jaise “Main valve washbasin ke neeche hai”"}
            onStart={() => {
              setError("");
              setSpoken(null);
            }}
            onDone={onVoice}
            onError={setError}
          />
          {error && <div className="error">{error}</div>}
          {spoken && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void saveSpoken();
              }}
            >
              <p className="transcript">“{spoken.transcript}”</p>
              <p className="status">Check karo, khaaskar number. Galat ho toh theek karke save karo.</p>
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
                    Hatao
                  </button>
                </div>
              ))}
              <div className="row">
                <button className="btn" disabled={busy !== "" || spoken.facts.some((f) => !f.value.trim())}>
                  Sahi hai, yaad rakho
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
              <button className="btn">Yaad rakho</button>
            </form>
          )}
          <button
            type="button"
            className="link"
            disabled={busy !== ""}
            onClick={() => {
              setAdding(false);
              setSpoken(null);
              setError("");
            }}
          >
            Band karo
          </button>
        </div>
      )}
    </section>
  );
}

function FactFields({ fact, onChange }: { fact: MemoryFact; onChange: (fact: MemoryFact) => void }) {
  return (
    <>
      <select
        aria-label="Kis cheez ke baare mein"
        value={fact.kind}
        onChange={(e) => onChange({ ...fact, kind: e.target.value as MemoryFact["kind"] })}
      >
        {Object.entries(KINDS).map(([kind, name]) => (
          <option key={kind} value={kind}>
            {name}
          </option>
        ))}
      </select>
      <input
        aria-label="Naam"
        placeholder="Naam (optional)"
        maxLength={120}
        value={fact.label}
        onChange={(e) => onChange({ ...fact, label: e.target.value })}
      />
      <input
        className="grow"
        aria-label="Kya yaad rakhna hai"
        placeholder="Kya yaad rakhna hai?"
        maxLength={500}
        value={fact.value}
        onChange={(e) => onChange({ ...fact, value: e.target.value })}
      />
    </>
  );
}

function SavedItem({ item, onRemove }: { item: MemoryItem; onRemove: () => void }) {
  const audio = useMediaUrl(item.audioUrl);
  return (
    <div className="diary-line">
      <div className="item">
        <span className="item-label">{item.label}</span>
        <strong>{item.value}</strong>
        <button type="button" className="link" onClick={onRemove}>
          Hatao
        </button>
      </div>
      {audio && <AudioPlayer src={audio} label={item.label} />}
    </div>
  );
}
