"use client";

import { LANG_NAMES, type VoiceNote } from "@/lib/home";
import { useMediaUrl } from "@/lib/store";

const ROLE: Record<VoiceNote["speakerRole"], string> = {
  electrician: "Electrician",
  plumber: "Plumber",
  mason: "Raj mistri",
  owner: "Owner",
};

/** The mistri's original recording with its transcript. */
export function VoiceNoteCard({ note }: { note: VoiceNote }) {
  const url = useMediaUrl(note.audioUrl);
  return (
    <div className="note">
      <strong>
        {note.audioIsSynthetic ? "Sample awaaz (computer ki, asli mistri nahi)" : `${ROLE[note.speakerRole]} ki asli awaaz`}
      </strong>
      {url ? <audio controls preload="metadata" src={url} /> : <p className="status">Audio nahi hai.</p>}
      <p className="transcript">“{note.transcript}”</p>
      <span className="lang-chip">{LANG_NAMES[note.language] ?? note.language}</span>
    </div>
  );
}
