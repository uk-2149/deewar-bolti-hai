"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState, type ChangeEvent } from "react";
import { AudioPlayer } from "@/components/audio-player";
import { CameraIcon, Screws } from "@/components/icons";
import { RecordButton } from "@/components/record-button";
import { Steps } from "@/components/steps";
import { VoiceNoteCard } from "@/components/voice-note";
import { LANG_NAMES, type Tag, type VoiceNote } from "@/lib/home";
import { useLang } from "@/lib/i18n";
import { newId, saveMedia, useHome, useMediaUrl } from "@/lib/store";
import { transcribeAudio } from "@/lib/voice";

type Draft = { audio: Blob; url: string; transcript: string; language: string; tags: Tag[] };

const TAG_TYPES: Record<Tag["type"], string> = {
  pipe: "Pipe",
  wire: "Wire",
  valve: "Valve",
  drain: "Drain",
};

export default function CapturePage() {
  const { wallId } = useParams<{ wallId: string }>();
  const { data, saveError, update } = useHome();
  const { t, lang } = useLang();
  const wall = data?.walls.find((w) => w.id === wallId);
  const photo = useMediaUrl(wall?.photoUrl);

  const [draft, setDraft] = useState<Draft | null>(null);
  const [role, setRole] = useState<VoiceNote["speakerRole"]>("plumber");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [failedPhoto, setFailedPhoto] = useState<string | null>(null);

  const draftUrl = draft?.url;
  useEffect(
    () => () => {
      if (draftUrl) URL.revokeObjectURL(draftUrl);
    },
    [draftUrl],
  );

  if (!data) return <main className="status">{t("Khul raha hai…")}</main>;
  if (!wall) {
    return (
      <main>
        <p>{t("Yeh deewar nahi mili.")}</p>
        <Link className="back" href="/app">
          {t("← Ghar")}
        </Link>
      </main>
    );
  }
  const marked =
    wall.anchors.some((a) => a.kind !== "floor_line") ||
    data.paths.some((p) => p.wallId === wallId) ||
    data.zones.some((z) => z.wallId === wallId);
  const notes = data.voiceNotes.filter((n) => n.wallId === wallId);

  async function onPhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (
      marked &&
      !confirm(
        t(
          "Photo badalne se purane nishaan galat jagah dikh sakte hain. Baad mein dobara check karna. Badlein?",
        ),
      )
    ) {
      return;
    }
    setError("");
    try {
      const photoUrl = await saveMedia(file);
      await update((d) => ({
        ...d,
        walls: d.walls.map((w) =>
          w.id === wallId ? { ...w, photoUrl, capturedAt: new Date().toISOString().slice(0, 10) } : w,
        ),
      }));
    } catch {
      setError("Photo save nahi hui. Phone mein jagah check karo.");
    }
  }

  function resize(key: "widthCm" | "heightCm", value: number) {
    if (!(value >= 30 && value <= 2000)) return;
    // Marks were placed on the photo, so they keep their place on it.
    void update((d) => {
      const old = d.walls.find((w) => w.id === wallId);
      if (!old) return d;
      const k = value / old[key];
      const [kx, ky] = key === "widthCm" ? [k, 1] : [1, k];
      return {
        ...d,
        walls: d.walls.map((w) =>
          w.id === wallId
            ? {
                ...w,
                [key]: value,
                anchors: w.anchors.map((a) => ({ ...a, xCm: a.xCm * kx, yCm: a.yCm * ky })),
              }
            : w,
        ),
        paths: d.paths.map((p) =>
          p.wallId === wallId ? { ...p, pointsCm: p.pointsCm.map((q) => ({ x: q.x * kx, y: q.y * ky })) } : p,
        ),
      };
    });
  }

  async function onAudio(audio: Blob, filename: string) {
    setError("");
    const url = URL.createObjectURL(audio);
    // Keep the recording even if transcription fails: the audio is the truth.
    setDraft({ audio, url, transcript: "", language: "", tags: [] });
    setBusy("Sarvam sun ke likh raha hai…");
    try {
      const { transcript, language_code } = await transcribeAudio(audio, filename);
      setDraft({ audio, url, transcript, language: language_code ?? "", tags: [] });
      setBusy("Pipe aur wire dhoondh raha hoon…");
      const res = await fetch("/api/tags", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ transcript }),
      });
      const reply = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(t("Tags nahi bane, par transcript theek hai. {detail}", { detail: reply.error ?? "" }));
      setDraft({ audio, url, transcript, language: language_code ?? "", tags: reply.tags });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy("");
    }
  }

  function editTag(index: number, change: Partial<Tag>) {
    if (!draft) return;
    setDraft({ ...draft, tags: draft.tags.map((tag, i) => (i === index ? { ...tag, ...change } : tag)) });
  }

  async function saveNote() {
    if (!draft) return;
    setBusy("Save ho raha hai…");
    try {
      const audioUrl = await saveMedia(draft.audio);
      const ok = await update((d) => ({
        ...d,
        voiceNotes: [
          ...d.voiceNotes,
          {
            id: newId("note"),
            wallId,
            audioUrl,
            transcript: draft.transcript,
            language: draft.language,
            speakerRole: role,
            tags: draft.tags.filter((tag) => tag.label.trim()),
          },
        ],
      }));
      if (ok) setDraft(null);
    } catch {
      setError("Awaaz save nahi hui. Phone mein jagah check karo.");
    } finally {
      setBusy("");
    }
  }

  return (
    <main>
      <Link className="back" href={wall.capturedAt ? `/wall/${wallId}` : "/"}>
        {t("← Wapas")}
      </Link>
      <Steps wallId={wallId} done={[Boolean(wall.capturedAt), notes.length > 0, marked]} />
      <h1>{wall.name}</h1>
      <p className="lead">{t("Plaster se pehle: photo lo, phir mistri se bulwao.")}</p>
      {saveError && <div className="error">{t(saveError)}</div>}

      <section id="photo">
        {photo && photo !== failedPhoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="photo" src={photo} alt={t("Pre-plaster wall")} onError={() => setFailedPhoto(photo)} />
        ) : (
          <div className="wall">
            <span className="hint">{t("Seedhe saamne se, poori deewar")}</span>
          </div>
        )}
        <label className="btn photo-label">
          <CameraIcon /> {photo ? t("Photo badlo") : t("Deewar ki photo lagao")}
          <input type="file" accept="image/*" onChange={onPhoto} />
        </label>
        <div className="row fields">
          {(["widthCm", "heightCm"] as const).map((key) => (
            <label key={key} className="field">
              {key === "widthCm" ? t("Chaudai (cm)") : t("Oonchai (cm)")}
              <input
                key={wall[key]}
                type="number"
                min={30}
                max={2000}
                defaultValue={wall[key]}
                onBlur={(e) => {
                  const value = Number(e.target.value);
                  if (value !== wall[key]) resize(key, value);
                }}
              />
            </label>
          ))}
        </div>
        <p className="small">{t("Tape se naapo: 10 cm ka margin isi naap se banta hai.")}</p>
      </section>

      <section className="dado mistri" id="awaaz">
        <h2 lang={lang === "en" ? "en" : "hi"}>{t("भैया, बताओ क्या कहाँ है")}</h2>
        <p className="lead">{t("Hindi, Odia, Hinglish, jo bhasha apni ho")}</p>
        <div className="plate">
          <Screws />
          <RecordButton
            big
            busy={busy !== ""}
            status={busy ? t(busy) : t("Bolo dabao aur batao")}
            onStart={() => {
              setError("");
              setDraft(null);
            }}
            onDone={onAudio}
            onError={setError}
          />
        </div>
        <label className="upload-label">
          {t("Mic nahi hai? Audio file upload karo")}
          {/* WhatsApp shares voice notes as .mp4, which browsers treat as video */}
          <input
            type="file"
            accept="audio/*,video/mp4,.mp4"
            disabled={busy !== ""}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void onAudio(file, file.name);
            }}
          />
        </label>
        {error && <div className="error">{t(error)}</div>}

        {draft && (
          <div className="note paper">
            <AudioPlayer src={draft.url} label={t("Recording")} />
            {draft.transcript && (
              <>
                <p className="transcript">“{draft.transcript}”</p>
                <span className="lang-chip">{LANG_NAMES[draft.language] ?? t("Language auto-detected")}</span>
              </>
            )}
            {draft.tags.map((tag, i) => (
              <div key={i} className="row">
                <select
                  aria-label={t("Kya hai")}
                  value={tag.type}
                  onChange={(e) => editTag(i, { type: e.target.value as Tag["type"] })}
                >
                  {Object.entries(TAG_TYPES).map(([type, name]) => (
                    <option key={type} value={type}>
                      {t(name)}
                    </option>
                  ))}
                </select>
                <input
                  className="grow"
                  aria-label={t("Naam")}
                  maxLength={120}
                  value={tag.label}
                  onChange={(e) => editTag(i, { label: e.target.value })}
                />
                <span className="status">
                  {tag.positionHint ? `“${tag.positionHint}”` : t("jagah nahi batayi")}
                </span>
                <button
                  type="button"
                  className="link"
                  onClick={() => setDraft({ ...draft, tags: draft.tags.filter((_, j) => j !== i) })}
                >
                  {t("Hatao")}
                </button>
              </div>
            ))}
            {!busy && (
              <div className="row">
                <label className="field">
                  {t("Kisne bola?")}
                  <select value={role} onChange={(e) => setRole(e.target.value as VoiceNote["speakerRole"])}>
                    <option value="plumber">{t("Plumber")}</option>
                    <option value="electrician">{t("Electrician")}</option>
                    <option value="mason">{t("Raj mistri")}</option>
                    <option value="owner">{t("Owner")}</option>
                  </select>
                </label>
                <button type="button" className="btn" onClick={saveNote}>
                  {t("Sahi hai, save karo")}
                </button>
              </div>
            )}
          </div>
        )}

        {notes.map((n) => (
          <div key={n.id}>
            <VoiceNoteCard note={n} />
            <button
              type="button"
              className="link"
              onClick={() => {
                if (!confirm(t("Yeh awaaz hamesha ke liye hat jayegi. Hatayein?"))) return;
                void update((d) => ({
                  ...d,
                  voiceNotes: d.voiceNotes.filter((x) => x.id !== n.id),
                  paths: d.paths.map((p) => (p.voiceNoteId === n.id ? { ...p, voiceNoteId: undefined } : p)),
                }));
              }}
            >
              {t("Yeh awaaz hatao")}
            </button>
          </div>
        ))}
        <Link className="btn sunny" href={`/wall/${wallId}/mark`}>
          {t("Ab pipe aur wire mark karo →")}
        </Link>
      </section>
    </main>
  );
}
