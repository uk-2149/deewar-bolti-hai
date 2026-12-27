import type { Point, Wall, WallPath, Zone } from "./home";

export type Rect = { minX: number; maxX: number; minY: number; maxY: number };

type Size = Pick<Wall, "widthCm" | "heightCm">;

/** Photo coordinates (0–1, y down) ↔ wall cm (origin bottom-left, y up). Assumes a straight-on photo of the whole wall. */
export const photoToCm = (p: Point, wall: Size): Point => ({
  x: p.x * wall.widthCm,
  y: (1 - p.y) * wall.heightCm,
});
export const cmToPhoto = (p: Point, wall: Size): Point => ({
  x: p.x / wall.widthCm,
  y: 1 - p.y / wall.heightCm,
});

export function bounds(points: Point[]): Rect {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
}

/** Distance from the centre line of a path at which drilling is dangerous. */
export const dangerRadiusCm = (path: WallPath) => path.widthCm / 2 + path.safetyMarginCm;

const inRect = (p: Point, r: Rect) =>
  p.x >= r.minX && p.x <= r.maxX && p.y >= r.minY && p.y <= r.maxY;

const corners = (r: Rect): Point[] => [
  { x: r.minX, y: r.minY },
  { x: r.maxX, y: r.minY },
  { x: r.maxX, y: r.maxY },
  { x: r.minX, y: r.maxY },
];

function pointToSegment(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  const t = len2 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2)) : 0;
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}

const cross = (o: Point, a: Point, b: Point) =>
  (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

function segmentsCross(a: Point, b: Point, c: Point, d: Point): boolean {
  return (
    Math.sign(cross(a, b, c)) !== Math.sign(cross(a, b, d)) &&
    Math.sign(cross(c, d, a)) !== Math.sign(cross(c, d, b))
  );
}

function segmentHitsRect(a: Point, b: Point, r: Rect): boolean {
  if (inRect(a, r) || inRect(b, r)) return true;
  const c = corners(r);
  return c.some((p, i) => segmentsCross(a, b, p, c[(i + 1) % 4]));
}

function rectToSegment(r: Rect, a: Point, b: Point): number {
  if (segmentHitsRect(a, b, r)) return 0;
  const toRect = (p: Point) =>
    Math.hypot(Math.max(r.minX - p.x, 0, p.x - r.maxX), Math.max(r.minY - p.y, 0, p.y - r.maxY));
  return Math.min(toRect(a), toRect(b), ...corners(r).map((p) => pointToSegment(p, a, b)));
}

function inPolygon(p: Point, polygon: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i];
    const b = polygon[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) {
      inside = !inside;
    }
  }
  return inside;
}

export type SpotCheck = {
  verdict: "danger" | "safe" | "unknown";
  /** Label of the path or zone that decided the verdict. */
  label?: string;
  path?: WallPath;
};

/**
 * Can this spot be drilled? `spot` is the area that will be drilled, in cm.
 * Danger always wins. "safe" needs an area somebody marked as empty; anything
 * unmarked is "unknown", never assumed safe.
 */
export function checkSpot(spot: Rect, wall: Wall, paths: WallPath[], zones: Zone[]): SpotCheck {
  let nearest: { path: WallPath; gap: number } | undefined;
  for (const path of paths) {
    if (path.wallId !== wall.id) continue;
    for (let i = 1; i < path.pointsCm.length; i++) {
      const gap =
        rectToSegment(spot, path.pointsCm[i - 1], path.pointsCm[i]) - dangerRadiusCm(path);
      if (gap <= 0 && (!nearest || gap < nearest.gap)) nearest = { path, gap };
    }
  }
  if (nearest) return { verdict: "danger", label: nearest.path.label, path: nearest.path };

  const own = zones
    .filter((z) => z.wallId === wall.id)
    .map((zone) => ({ zone, polygon: zone.polygon.map((p) => photoToCm(p, wall)) }));
  const crosses = (polygon: Point[]) =>
    polygon.some((p, i) => segmentHitsRect(p, polygon[(i + 1) % polygon.length], spot));

  const danger = own.find(
    ({ zone, polygon }) =>
      zone.kind === "danger" && (crosses(polygon) || inPolygon(corners(spot)[0], polygon)),
  );
  if (danger) return { verdict: "danger", label: danger.zone.label };

  const safe = own.find(
    ({ zone, polygon }) =>
      zone.kind === "safe" && !crosses(polygon) && inPolygon(corners(spot)[0], polygon),
  );
  return safe ? { verdict: "safe", label: safe.zone.label } : { verdict: "unknown" };
}
