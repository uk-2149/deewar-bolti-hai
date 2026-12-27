"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toWav } from "@/app/to-wav";

export const MAX_SECONDS = 30; // Sarvam REST STT limit per request

export type Transcript = { transcript: string; language_code: string | null };

async function send(blob: Blob, filename: string): Promise<Transcript> {
  const form = new FormData();
  form.append("file", blob, filename);
  const res = await fetch("/api/transcribe", { method: "POST", body: form }).catch(() => {
    throw new Error("Network nahi hai. Dobara try karo.");
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

/** Transcribes a recording or an uploaded file with Sarvam STT. */
export async function transcribeAudio(blob: Blob, filename: string): Promise<Transcript> {
  if (blob.type.startsWith("audio/webm")) return send(blob, filename);
  let converted: Awaited<ReturnType<typeof toWav>>;
  try {
    converted = await toWav(blob);
  } catch {
    // This browser can't decode it, but Sarvam might (e.g. OGG on older
    // Safari). Send the original; the API returns a clear error if not.
    return send(blob, filename);
  }
  if (converted.seconds > MAX_SECONDS) {
    throw new Error(
      `Yeh audio ${Math.ceil(converted.seconds)} second ka hai. Max ${MAX_SECONDS} second — chhota karke dobara upload karo.`,
    );
  }
  return send(converted.wav, "voice-note.wav");
}

/** Microphone recorder that stops itself just before Sarvam's limit. */
export function useRecorder(onDone: (blob: Blob, filename: string) => void) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });

  const stop = useCallback(() => {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  }, []);

  useEffect(() => {
    if (!recording) return;
    const tick = setInterval(() => setSeconds((s) => s + 1), 1000);
    const limit = setTimeout(stop, MAX_SECONDS * 1000 - 500);
    return () => {
      clearInterval(tick);
      clearTimeout(limit);
    };
  }, [recording, stop]);

  // Leaving the page drops an unfinished recording and frees the mic.
  useEffect(
    () => () => {
      const recorder = recorderRef.current;
      if (!recorder) return;
      recorder.onstop = null;
      recorder.stream.getTracks().forEach((t) => t.stop());
    },
    [],
  );

  /** Throws a user-readable error when recording can't start. */
  const start = useCallback(async () => {
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      throw new Error(
        "Mic access nahi mila. Browser mein microphone allow karo, ya audio file upload karo.",
      );
    }
    try {
      // iPhones before iOS 18.4 can only record MP4.
      const mimeType = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((t) =>
        MediaRecorder.isTypeSupported(t),
      );
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        setRecording(false);
        const type = (recorder.mimeType || chunks[0]?.type || "audio/webm").split(";")[0];
        onDoneRef.current(
          new Blob(chunks, { type }),
          type === "audio/webm" ? "voice-note.webm" : "voice-note.m4a",
        );
      };
      recorderRef.current = recorder;
      recorder.start();
    } catch {
      stream.getTracks().forEach((t) => t.stop());
      throw new Error("Is phone mein recording nahi chal rahi. Audio file upload karo.");
    }
    setSeconds(0);
    setRecording(true);
  }, []);

  return { recording, seconds, start, stop };
}
