"use client";

import { useEffect, useRef, useState } from "react";

type Phase = "idle" | "recording" | "transcribing" | "done" | "error";

const MAX_SECONDS = 30; // Sarvam REST STT limit per request

const LANG_NAMES: Record<string, string> = {
  "hi-IN": "Hindi",
  "od-IN": "Odia",
  "en-IN": "English",
  "bn-IN": "Bengali",
  "ta-IN": "Tamil",
  "te-IN": "Telugu",
  "mr-IN": "Marathi",
};

export default function CapturePage() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [seconds, setSeconds] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [language, setLanguage] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      recorderRef.current?.stream.getTracks().forEach((t) => t.stop());
    };
  }, []);

  async function transcribe(blob: Blob, filename: string) {
    setPhase("transcribing");
    setError("");
    const form = new FormData();
    form.append("file", blob, filename);
    try {
      const res = await fetch("/api/transcribe", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
      setTranscript(data.transcript);
      setLanguage(data.language_code);
      setPhase("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Kuch gadbad ho gayi. Dobara try karo.");
      setPhase("error");
    }
  }

  async function startRecording() {
    setError("");
    setTranscript("");
    setLanguage(null);
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setError("Mic access nahi mila. Browser mein microphone allow karo, ya neeche se audio file upload karo.");
      setPhase("error");
      return;
    }
    const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
      ? "audio/webm;codecs=opus"
      : "audio/webm";
    const recorder = new MediaRecorder(stream, { mimeType });
    chunksRef.current = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    recorder.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      const blob = new Blob(chunksRef.current, { type: "audio/webm" });
      setAudioUrl(URL.createObjectURL(blob));
      void transcribe(blob, "mistri-voice-note.webm");
    };
    recorderRef.current = recorder;
    recorder.start();
    setSeconds(0);
    setPhase("recording");
    timerRef.current = setInterval(() => {
      setSeconds((s) => {
        if (s + 1 >= MAX_SECONDS) stopRecording();
        return s + 1;
      });
    }, 1000);
  }

  function stopRecording() {
    if (timerRef.current) clearInterval(timerRef.current);
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  }

  function onAudioUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAudioUrl(URL.createObjectURL(file));
    void transcribe(file, file.name);
    e.target.value = "";
  }

  function onPhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoUrl(URL.createObjectURL(file));
    e.target.value = "";
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <main>
      <h1>Deewar Bolti Hai</h1>
      <p className="sub">
        Plaster se pehle deewar ki photo lo, mistri se uski bhasha mein samjhao —
        ghar hamesha yaad rakhega. Powered by Sarvam AI.
      </p>

      <section className="card">
        <div className="wall">
          {photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photoUrl} alt="Pre-plaster wall" />
          ) : (
            <span className="hint">Living Room → TV Wall (plaster se pehle)</span>
          )}
        </div>
        <label className="photo-label">
          📷 Deewar ki photo lagao
          <input type="file" accept="image/*" onChange={onPhotoUpload} />
        </label>
      </section>

      <section className="card">
        <p className="prompt">“Bhaiya, batao kya kahan hai.”</p>
        <p className="prompt-sub">
          Phone mistri ko do. Woh apni bhasha mein bolega — Hindi, Odia, Hinglish, kuch bhi.
          Max {MAX_SECONDS} second.
        </p>

        <div className="record-row">
          {phase === "recording" ? (
            <button className="record-btn recording" onClick={stopRecording}>
              ■ Ruko
            </button>
          ) : (
            <button
              className="record-btn"
              onClick={startRecording}
              disabled={phase === "transcribing"}
            >
              🎙 Bolo
            </button>
          )}
          <div>
            <div className="timer">
              {mm}:{ss}
            </div>
            <div className="status">
              {phase === "recording" && "Sun raha hoon… bolte raho"}
              {phase === "transcribing" && "Sarvam sun ke likh raha hai…"}
              {phase === "done" && "Ho gaya! Neeche dekho 👇"}
              {(phase === "idle" || phase === "error") && "Record dabao aur bolo"}
            </div>
          </div>
        </div>

        <label className="upload-label">
          Mic nahi hai? Audio file upload karo
          <input type="file" accept="audio/*" onChange={onAudioUpload} />
        </label>

        {audioUrl && <audio controls src={audioUrl} />}
      </section>

      {phase === "error" && error && <div className="error">{error}</div>}

      {phase === "done" && transcript && (
        <section className="card">
          <span className="lang-chip">
            {language ? `${LANG_NAMES[language] ?? language} (${language})` : "Language auto-detected"}
          </span>
          <p className="transcript">“{transcript}”</p>
          <p className="status">
            Yeh voice note is deewar ke saath save hoga — saalon baad jab koi poochhega
            “yahan TV laga sakta hoon?”, mistri ki yahi awaaz jawab degi.
          </p>
        </section>
      )}
    </main>
  );
}
