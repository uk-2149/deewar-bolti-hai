"use client";

import { useEffect, useRef, useState } from "react";
import { buildAnswer, guessLanguage, readIntent, type Answer } from "@/lib/ask";
import type { HomeData, Point, VoiceNote } from "@/lib/home";
import { useMediaUrl } from "@/lib/store";
import { useLang } from "@/lib/i18n";
import { errorMessage, transcribeAudio } from "@/lib/voice";
import { AudioPlayer } from "./audio-player";
import { Screws } from "./icons";
import { RecordButton } from "./record-button";
import { VoiceNoteCard } from "./voice-note";

// 1 silent sample. Playing it inside a tap lets iPhones play the answer later.
const SILENCE = "data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==";

// Hinglish source strings; t() renders them in the UI language.
const VERDICT: Record<Answer["verdict"], string> = {
  danger: "Drill mat karo",
  safe: "Khali mark hai",
  unknown: "Pakka nahi",
  info: "Ghar ko yaad hai",
};

/** A message kept as its Hinglish source (+vars), translated at render. */
type Msg = { source: string; vars?: Record<string, string | number> };

export function AskPanel(props: {
  data: HomeData;
  wallId: string | null;
  tapCm: Point | null;
  examples: string[];
  /** This wall's recordings, listed under the answer. */
  notes?: VoiceNote[];
  onAnswer?: () => void;
}) {
  const { data, wallId, tapCm } = props;
  const { lang, t, voiceLang } = useLang();
  const [text, setText] = useState("");
  const [asked, setAsked] = useState("");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [speechUrl, setSpeechUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState<Msg | null>(null);
  const [notice, setNotice] = useState("");
  const [playing, setPlaying] = useState(false);
  const mutedRef = useRef(false); // user pressed "Chup"
  const playerRef = useRef<HTMLAudioElement | null>(null);
  const answerRef = useRef<HTMLDivElement | null>(null);
  const runRef = useRef(0); // ignores results of a question that was replaced

  const note = data.voiceNotes.find((n) => n.id === answer?.noteId);
  const noteUrl = useMediaUrl(note?.audioUrl);
  const noteUrlRef = useRef(noteUrl);
  useEffect(() => {
    noteUrlRef.current = noteUrl;
  });

  useEffect(
    () => () => {
      runRef.current++;
      playerRef.current?.pause();
    },
    [],
  );
  useEffect(
    () => () => {
      if (speechUrl) URL.revokeObjectURL(speechUrl);
    },
    [speechUrl],
  );

  // The bell stays at the bottom of a wall page, so bring the answer into view.
  useEffect(() => {
    if (!answer) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    answerRef.current?.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
  }, [answer]);

  function begin() {
    runRef.current++;
    playerRef.current ??= new Audio();
    playerRef.current.src = SILENCE;
    void playerRef.current.play().catch(() => {});
    mutedRef.current = false;
    setError(null);
    setNotice("");
    setAnswer(null);
    setSpeechUrl(null);
    setAsked("");
  }

  /** Plays one clip to its end. Resolves early if the browser refuses. */
  async function play(url: string): Promise<void> {
    const player = playerRef.current;
    if (!player || mutedRef.current) return;
    setPlaying(true);
    await new Promise<void>((resolve) => {
      player.onended = player.onerror = player.onpause = () => resolve();
      player.src = url;
      player.play().catch(() => resolve());
    });
    setPlaying(false);
  }

  function hush() {
    mutedRef.current = true;
    playerRef.current?.pause();
  }

  async function ask(question: string, languageCode: string) {
    const run = runRef.current;
    const current = () => run === runRef.current;
    setAsked(question);
    setBusy("Ghar yaad kar raha hai…");

    let result: Answer;
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question, languageCode, uiLanguage: lang, wallId, tapCm, data }),
      });
      if (!res.ok) throw new Error();
      result = await res.json();
    } catch {
      // No server: the same engine answers here, in Hindi or English.
      result = buildAnswer(data, readIntent(question, data).intent, {
        question,
        languageCode,
        wallId,
        tapCm,
        displayLang: lang,
      });
    }
    if (!current()) return;
    setAnswer(result);
    setBusy("");
    props.onAnswer?.();

    const speech = fetch("/api/speak", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: result.speech, languageCode: result.languageCode }),
    })
      .then(async (res) => (res.ok ? URL.createObjectURL(await res.blob()) : null))
      .catch(() => null);

    // The mistri speaks first, then the house answers.
    if (result.noteId) {
      await new Promise((r) => setTimeout(r, 300)); // let the note's audio load
      if (current() && noteUrlRef.current) await play(noteUrlRef.current);
    }
    const url = await speech;
    if (!current()) {
      if (url) URL.revokeObjectURL(url);
      return;
    }
    if (!url)
      return setNotice(
        "Jawab ki awaaz nahi ban payi (network ya Sarvam). Likha hua jawab upar hai.",
      );
    setSpeechUrl(url);
    await play(url);
  }

  async function onVoice(blob: Blob, filename: string) {
    const run = runRef.current;
    setBusy("Sawaal samajh raha hoon…");
    try {
      const { transcript, language_code } = await transcribeAudio(blob, filename);
      // The speaker's detected language wins for voice: Odia (or any other
      // language) is kept and answered in it, Hindi/English as detected.
      // The UI language still sets the written answer's script via lang.
      if (run === runRef.current) await ask(transcript, language_code ?? guessLanguage(transcript));
    } catch (e) {
      if (run !== runRef.current) return;
      setBusy("");
      setError({
        source: "{error} Sawaal likh ke bhi poochh sakte ho.",
        vars: { error: errorMessage(e, t) },
      });
    }
  }

  function askTyped(question: string) {
    if (!question.trim()) return;
    begin();
    // Typed questions follow the UI language, unless typed in Odia script.
    void ask(question.trim(), guessLanguage(question) === "od-IN" ? "od-IN" : voiceLang);
  }

  const bell = (
    <RecordButton
      title={t("Ghar se poochho")}
      busy={busy !== ""}
      status={t(
        busy || (wallId ? "Photo pe tap karo, phir ghanti dabao" : "Ghanti dabao, sawaal poochho"),
      )}
      onStart={begin}
      onDone={onVoice}
      onError={(message) => setError({ source: message })}
    />
  );
  const typing = (
    <>
      <form
        className="row nowrap"
        onSubmit={(e) => {
          e.preventDefault();
          askTyped(text);
        }}
      >
        <input
          className="grow"
          value={text}
          maxLength={500}
          onChange={(e) => setText(e.target.value)}
          placeholder={t("Ya yahan likho")}
          aria-label={t("Sawaal")}
        />
        <button className="btn" disabled={busy !== "" || !text.trim()}>
          {t("Poochho")}
        </button>
      </form>
      <div className="row chips">
        {props.examples.map((q) => (
          <button key={q} type="button" className="chip" disabled={busy !== ""} onClick={() => askTyped(q)}>
            {q}
          </button>
        ))}
      </div>
      {error && <div className="error">{t(error.source, error.vars)}</div>}
    </>
  );
  const otherNotes = props.notes?.filter((n) => !answer || n.id !== note?.id) ?? [];

  return (
    <>
      {wallId ? (
        <section className="ask-typed" aria-label={t("Likh ke poochho")}>
          {typing}
        </section>
      ) : (
        <section className="plate">
          <Screws />
          {bell}
          {typing}
        </section>
      )}

      {asked && <p className="asked">{asked}</p>}
      {answer && (
        <div ref={answerRef} className={`answer ${answer.verdict}`} aria-live="polite">
          <Screws />
          <strong lang={lang === "en" ? "en" : "hi"}>{t(VERDICT[answer.verdict])}</strong>
          <p>{answer.text}</p>
          {playing && (
            <button type="button" className="btn quiet" onClick={hush}>
              {t("Awaaz band karo")}
            </button>
          )}
          {speechUrl && !playing && <AudioPlayer src={speechUrl} label={t("Jawab")} />}
          {notice && <p className="notice">{t(notice)}</p>}
        </div>
      )}
      {answer && note && <VoiceNoteCard note={note} />}

      {otherNotes.length > 0 && (
        <section>
          <h2>{t("Mistri ne kya bola tha")}</h2>
          {otherNotes.map((n) => (
            <VoiceNoteCard key={n.id} note={n} />
          ))}
        </section>
      )}
      {wallId && <div className="dado ask-bar">{bell}</div>}
    </>
  );
}
