"use client";

import { useState, type CSSProperties, type MouseEvent } from "react";
import { bounds, cmToPhoto, dangerRadiusCm, photoToCm } from "@/lib/geometry";
import type { Anchor, HomeData, Point, Wall } from "@/lib/home";
import { useLang } from "@/lib/i18n";
import { useMediaUrl } from "@/lib/store";

export const ANCHOR_LABEL: Record<Anchor["kind"], string> = {
  switchboard: "Switchboard",
  door: "Darwaza",
  window: "Khidki",
  floor_line: "Floor",
};

/**
 * Wall photo with its zones. The SVG is drawn in wall cm and stretched over
 * the photo, so a line as wide as the danger zone is the danger zone.
 */
export function WallView(props: {
  wall: Wall;
  data: HomeData;
  showZones: boolean;
  /** Spot the user is asking about. */
  tapCm?: Point | null;
  /** Line being traced right now. */
  draftCm?: Point[];
  onTap?: (cm: Point) => void;
}) {
  const { wall, data, draftCm = [] } = props;
  const { t } = useLang();
  const photo = useMediaUrl(wall.photoUrl);
  const [brokenPhoto, setBrokenPhoto] = useState<string | null>(null);
  const showPhoto = photo && photo !== brokenPhoto;

  const paths = data.paths.filter((p) => p.wallId === wall.id);
  const zones = data.zones.filter((z) => z.wallId === wall.id);
  const line = (points: Point[]) =>
    points.map((p) => `${p.x},${wall.heightCm - p.y}`).join(" ");
  const at = (cm: Point): CSSProperties => {
    const p = cmToPhoto(cm, wall);
    return { left: `${p.x * 100}%`, top: `${p.y * 100}%` };
  };

  function tap(e: MouseEvent<HTMLDivElement>) {
    if (!props.onTap) return;
    const box = e.currentTarget.getBoundingClientRect();
    const clamp = (n: number) => Math.max(0, Math.min(1, n));
    props.onTap(
      photoToCm(
        { x: clamp((e.clientX - box.left) / box.width), y: clamp((e.clientY - box.top) / box.height) },
        wall,
      ),
    );
  }

  return (
    <div
      className={props.onTap ? "wall-view tappable" : "wall-view"}
      style={showPhoto ? undefined : { aspectRatio: `${wall.widthCm} / ${wall.heightCm}` }}
      onClick={tap}
    >
      {showPhoto ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photo}
          alt={t("{name}, plaster se pehle", { name: wall.name })}
          onError={() => setBrokenPhoto(photo)}
        />
      ) : (
        <span className="no-photo">{t("Asli photo nahi hai, sirf drawing")}</span>
      )}

      {props.showZones && (
        <>
          <svg viewBox={`0 0 ${wall.widthCm} ${wall.heightCm}`} preserveAspectRatio="none" aria-hidden>
            <defs>
              {/* Stripes, so danger does not depend on seeing red. */}
              <pattern id="danger-stripes" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="12" height="12" fill="#c4161c" fillOpacity=".7" />
                <rect width="5" height="12" fill="#fff" fillOpacity=".55" />
              </pattern>
            </defs>
            {zones.map((z) => (
              <polygon
                key={z.id}
                className={`zone-${z.kind}`}
                points={z.polygon
                  .map((p) => `${p.x * wall.widthCm},${p.y * wall.heightCm}`)
                  .join(" ")}
              />
            ))}
            {paths.map((p) => (
              <g key={p.id}>
                <polyline
                  className="path-danger"
                  points={line(p.pointsCm)}
                  strokeWidth={2 * dangerRadiusCm(p)}
                />
                <polyline className="path-edge" points={line(p.pointsCm)} strokeWidth={p.widthCm + 3} />
                <polyline className={`path-${p.kind}`} points={line(p.pointsCm)} strokeWidth={p.widthCm} />
              </g>
            ))}
          </svg>
          {zones.map((z) => {
            const box = bounds(z.polygon.map((p) => photoToCm(p, wall)));
            // A traced line already carries this label.
            if (z.kind === "danger" && paths.some((p) => p.label === z.label)) return null;
            return (
              <span
                key={z.id}
                className={`tag-${z.kind}`}
                style={at({ x: (box.minX + box.maxX) / 2, y: (box.minY + box.maxY) / 2 })}
              >
                {z.kind === "safe" ? "✓ " : ""}
                {t(z.label)}
              </span>
            );
          })}
          {paths.map((p) => {
            const box = bounds(p.pointsCm);
            const top = p.pointsCm.reduce((a, b) => (b.y > a.y ? b : a));
            return (
              <span
                key={p.id}
                className="tag-danger"
                style={at({ x: box.maxY - box.minY > 20 ? top.x : (box.minX + box.maxX) / 2, y: top.y })}
              >
                {p.label}
              </span>
            );
          })}
        </>
      )}

      {props.showZones &&
        wall.anchors
          .filter((a) => a.kind !== "floor_line")
          .map((a, i) => (
            <span key={i} className="anchor" style={at({ x: a.xCm, y: a.yCm })}>
              {t(ANCHOR_LABEL[a.kind])}
            </span>
          ))}

      {draftCm.length > 0 && (
        <svg viewBox={`0 0 ${wall.widthCm} ${wall.heightCm}`} preserveAspectRatio="none" aria-hidden>
          <polyline className="draft" points={line(draftCm)} />
          {draftCm.map((p, i) => (
            <circle key={i} className="draft-dot" cx={p.x} cy={wall.heightCm - p.y} r={4} />
          ))}
        </svg>
      )}
      {props.tapCm && <span className="tap" style={at(props.tapCm)} />}
    </div>
  );
}
