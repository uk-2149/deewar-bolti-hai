"use client";

import { LANG_NAMES, type VoiceNote } from "@/lib/home";
import { useLang } from "@/lib/i18n";
import { useMediaUrl } from "@/lib/store";
import { AudioPlayer } from "./audio-player";

const ROLE: Record<VoiceNote["speakerRole"], string> = {
  electrician: "Electrician",
  plumber: "Plumber",
  mason: "Raj mistri",
  owner: "Owner",
};

/** The mistri's original recording with its transcript. */
export function VoiceNoteCard({ note }: { note: VoiceNote }) {
  const { t } = useLang();
  const url = useMediaUrl(note.audioUrl);
  return (
    <div className="note paper">
      <strong>
        {note.audioIsSynthetic
          ? t("Sample awaaz (computer ki, asli mistri nahi)")
          : t("{role} ki asli awaaz", { role: t(ROLE[note.speakerRole]) })}
      </strong>
      {url ? (
        <AudioPlayer src={url} label={t("Mistri ki awaaz")} />
      ) : (
        <p className="status">{t("Audio nahi hai.")}</p>
      )}
      <p className="transcript">“{note.transcript}”</p>
      <span className="lang-chip">{LANG_NAMES[note.language] ?? note.language}</span>
    </div>
  );
}
