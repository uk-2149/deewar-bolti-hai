"use client";

import type { HomeData } from "@/lib/home";

/**
 * What happened to the handover link, said plainly.
 * A link that cannot be read must never look like a house that opened.
 */
export function ImportNotice(props: {
  pending: HomeData | null;
  adopted: boolean;
  error: string;
  onAccept: () => void;
  onDismiss: () => void;
}) {
  const { pending, adopted, error, onAccept, onDismiss } = props;

  if (error) {
    return (
      <div className="error" role="alert">
        <b>Link se ghar nahi khula.</b>
        <p className="small">{error}</p>
        <button type="button" className="link" onClick={onDismiss}>
          Theek hai
        </button>
      </div>
    );
  }

  if (pending) {
    return (
      <div className="paper import-note">
        <b>Link mein doosra ghar hai.</b>
        <p className="small">
          “{pending.home.name}” — {pending.walls.length} deewar, {pending.paths.length} nishaan,{" "}
          {pending.memoryItems.length} yaad. Is phone par pehle se ek ghar hai; kholne par wo badal jayega.
        </p>
        <div className="row fill">
          <button type="button" className="btn" onClick={onAccept}>
            Ye ghar kholo
          </button>
          <button type="button" className="btn quiet" onClick={onDismiss}>
            Rehne do
          </button>
        </div>
      </div>
    );
  }

  if (adopted) {
    return (
      <div className="paper import-note">
        <b>Ghar link se khula.</b>
        <p className="small">
          Poora naqsha is phone mein save ho gaya. Photo aur awaaz sirf us phone par rehti hai jahan record
          hui thi.
        </p>
      </div>
    );
  }

  return null;
}
