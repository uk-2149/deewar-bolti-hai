"use client";

import Link from "next/link";
import type { Wall } from "@/lib/home";
import { useLang } from "@/lib/i18n";
import { WallThumb } from "./wall-thumb";

const PAINT = [
  ["#f3a6b8", "#c95f80"],
  ["#cdbdea", "#7e62ae"],
  ["#ffd0a0", "#c9752e"],
];

/** A captured wall is painted. One without a photo is still bare brick. */
export function WallTile({ wall, room, index }: { wall: Wall; room: string; index: number }) {
  const { t } = useLang();
  const done = Boolean(wall.capturedAt);
  const [upper, lower] = PAINT[index % PAINT.length];
  return (
    <Link
      className={done ? "wall-tile" : "wall-tile missing"}
      href={done ? `/wall/${wall.id}` : `/wall/${wall.id}/capture`}
    >
      {done && wall.photoUrl && !wall.photoUrl.startsWith("/sample/") ? (
        // Real captured photo thumbnail; seeded sample has no real photo yet.
        <WallThumb photoUrl={wall.photoUrl} />
      ) : done ? (
        <svg viewBox="0 0 168 116" aria-hidden>
          <rect width="168" height="116" fill={upper} />
          <rect y="80" width="168" height="36" fill={lower} />
          <rect y="77" width="168" height="4" fill="#fbf8ee" />
          {/\btv\b/i.test(wall.name) && (
            <>
              <rect x="16" y="18" width="62" height="38" rx="3" fill="#1e2340" />
              <path d="M24 52 38 28" stroke="#4a5272" strokeWidth="3" />
            </>
          )}
          {/* Anchors sit where the owner marked them. */}
          {wall.anchors.map((a, i) => {
            const x = (a.xCm / wall.widthCm) * 168;
            const y = (1 - a.yCm / wall.heightCm) * 116;
            if (a.kind === "switchboard")
              return (
                <g key={i} transform={`translate(${x - 13} ${y - 9})`}>
                  <rect width="26" height="18" rx="2" fill="#fbf8ee" />
                  <path d="M7 4v10M19 4v10" stroke="#1e2340" strokeWidth="6" />
                </g>
              );
            if (a.kind === "door")
              return (
                <rect
                  key={i}
                  x={x - 16}
                  y="36"
                  width="32"
                  height="80"
                  fill="#8a4b2d"
                  stroke="#fbf8ee"
                  strokeWidth="2"
                />
              );
            if (a.kind === "window")
              return (
                <rect
                  key={i}
                  x={x - 18}
                  y={y - 14}
                  width="36"
                  height="28"
                  fill="#a9dcd8"
                  stroke="#fbf8ee"
                  strokeWidth="3"
                />
              );
            return null;
          })}
        </svg>
      ) : (
        <div className="bricks" />
      )}
      <span className="wall-tile-text">
        <span className="small">{room}</span>
        <strong>{wall.name}</strong>
        <b>{done ? t("Poochho →") : t("Photo lo →")}</b>
      </span>
    </Link>
  );
}
