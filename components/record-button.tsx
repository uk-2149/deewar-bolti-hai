"use client";

import { useRecorder } from "@/lib/voice";

/** The one big button. */
export function RecordButton(props: {
  busy: boolean;
  status: string;
  onStart?: () => void;
  onDone: (blob: Blob, filename: string) => void;
  onError: (message: string) => void;
}) {
  const { recording, seconds, start, stop } = useRecorder(props.onDone);

  function begin() {
    props.onStart?.();
    start().catch((e: Error) => props.onError(e.message));
  }

  return (
    <div className="record-row">
      <button
        type="button"
        className={recording ? "record-btn recording" : "record-btn"}
        onClick={recording ? stop : begin}
        disabled={props.busy}
      >
        {recording ? "■ Ruko" : "🎙 Bolo"}
      </button>
      <div>
        <div className="timer">00:{String(seconds).padStart(2, "0")}</div>
        <div className="status" role="status">
          {recording ? "Sun raha hoon… bolte raho" : props.status}
        </div>
      </div>
    </div>
  );
}
