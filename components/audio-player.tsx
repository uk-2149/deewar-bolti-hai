"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/lib/i18n";
import { PlayIcon, StopIcon } from "./icons";

const BARS = 26;

/** Real loudness of the clip, so the wave is the recording and not decoration. */
async function readWave(src: string): Promise<{ peaks: number[]; seconds: number }> {
  const bytes = await (await fetch(src)).arrayBuffer();
  const audio = await new OfflineAudioContext(1, 1, 16000).decodeAudioData(bytes);
  const samples = audio.getChannelData(0);
  const size = Math.max(1, Math.floor(samples.length / BARS));
  const peaks = Array.from({ length: BARS }, (_, i) => {
    let max = 0;
    for (let j = i * size; j < Math.min(samples.length, (i + 1) * size); j++) {
      max = Math.max(max, Math.abs(samples[j]));
    }
    return max;
  });
  const top = Math.max(...peaks) || 1;
  return { peaks: peaks.map((p) => p / top), seconds: audio.duration };
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, "0")}`;

export function AudioPlayer({ src, label }: { src: string; label: string }) {
  const { t } = useLang();
  const ref = useRef<HTMLAudioElement>(null);
  const [wave, setWave] = useState<{ src: string; peaks: number[]; seconds: number } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setFailed(false);
    setAt(0);
    // Some browsers can play a clip they can't decode here: flat bars then.
    readWave(src)
      .then((w) => !cancelled && setWave({ src, ...w }))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [src]);

  const known = wave?.src === src ? wave : null;
  const seconds = known?.seconds ?? 0;

  function toggle() {
    const audio = ref.current;
    if (!audio) return;
    if (playing) return audio.pause();
    document.querySelectorAll("audio").forEach((other) => other !== audio && other.pause());
    audio.currentTime = 0;
    audio.play().catch((e: Error) => e.name !== "AbortError" && setFailed(true));
  }

  return (
    <div className="player">
      <button
        type="button"
        className="play"
        aria-label={playing ? t("{label} roko", { label }) : t("{label} sunao", { label })}
        onClick={toggle}
      >
        {playing ? <StopIcon /> : <PlayIcon />}
      </button>
      {failed ? (
        <span className="status">{t("Yeh audio is phone pe nahi chal raha.")}</span>
      ) : (
        <>
          <span className="wave" aria-hidden>
            {Array.from({ length: BARS }, (_, i) => (
              <i
                key={i}
                className={seconds && at / seconds > i / BARS ? "heard" : undefined}
                style={{ height: `${known ? Math.max(12, known.peaks[i] * 100) : 30}%` }}
              />
            ))}
          </span>
          {seconds > 0 && <span className="clock">{clock(playing ? at : seconds)}</span>}
        </>
      )}
      <audio
        ref={ref}
        preload="metadata"
        src={src}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setAt(0);
        }}
        onTimeUpdate={(e) => setAt(e.currentTarget.currentTime)}
      />
    </div>
  );
}
