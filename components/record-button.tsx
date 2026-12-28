"use client";

import { useLang } from "@/lib/i18n";
import { MAX_SECONDS, useRecorder } from "@/lib/voice";
import { MicIcon, StopIcon } from "./icons";

const clock = (s: number) => `00:${String(s).padStart(2, "0")}`;

/** The one big button, drawn as a doorbell. `big` is mistri mode. */
export function RecordButton(props: {
  busy: boolean;
  status: string;
  title?: string;
  big?: boolean;
  onStart?: () => void;
  onDone: (blob: Blob, filename: string) => void;
  onError: (message: string) => void;
}) {
  const { t } = useLang();
  const { recording, seconds, start, stop } = useRecorder(props.onDone);

  function begin() {
    props.onStart?.();
    start().catch((e: Error) => props.onError(e.message));
  }

  return (
    <div className={props.big ? "record-row big" : "record-row"}>
      <button
        type="button"
        className={recording ? "bell recording" : "bell"}
        onClick={recording ? stop : begin}
        disabled={props.busy}
      >
        {recording ? <StopIcon /> : <MicIcon />}
        {recording ? t("Ruko") : t("Bolo")}
      </button>
      <div className="record-text">
        {props.title && <h2>{t(props.title)}</h2>}
        <div className="record-status" role="status">
          {props.big && <span className={recording ? "lamp on" : "lamp"} />}
          {recording ? t("Sun raha hoon, bolte raho") : t(props.status)}
        </div>
        {(recording || props.big) && (
          <div className="timer">
            {clock(recording ? seconds : 0)} / {clock(MAX_SECONDS)}
          </div>
        )}
      </div>
    </div>
  );
}
