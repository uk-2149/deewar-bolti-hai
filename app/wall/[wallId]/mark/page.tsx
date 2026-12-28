"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Steps } from "@/components/steps";
import { ANCHOR_LABEL, WallView } from "@/components/wall-view";
import { cmToPhoto } from "@/lib/geometry";
import { SAFETY_MARGIN_CM, type Anchor, type Point, type WallPath } from "@/lib/home";
import { newId, useHome } from "@/lib/store";

type Tool = "anchor" | "path" | "safe";

const HELP: Record<Tool, string> = {
  anchor: "Switchboard, darwaza ya khidki pe tap karo — jo plaster ke baad bhi dikhega.",
  path: "Pipe ya wire ke raste pe ek-ek karke tap karo, phir neeche save karo.",
  safe: "Khali jagah ke do ulte kono pe tap karo. Sirf woh jagah jo mistri ne khali batayi.",
};

export default function MarkPage() {
  const { wallId } = useParams<{ wallId: string }>();
  const { data, saveError, update } = useHome();
  const [tool, setTool] = useState<Tool>("anchor");
  const [anchorKind, setAnchorKind] = useState<Anchor["kind"]>("switchboard");
  const [points, setPoints] = useState<Point[]>([]);
  const [path, setPath] = useState({ kind: "pipe" as WallPath["kind"], label: "", width: "5", depth: "" });

  if (!data) return <main className="status">Khul raha hai…</main>;
  const wall = data.walls.find((w) => w.id === wallId);
  if (!wall) {
    return (
      <main>
        <p>Yeh deewar nahi mili.</p>
        <Link className="back" href="/app">← Ghar</Link>
      </main>
    );
  }
  const paths = data.paths.filter((p) => p.wallId === wallId);
  const zones = data.zones.filter((z) => z.wallId === wallId);
  const notes = data.voiceNotes.filter((n) => n.wallId === wallId);
  const width = Number(path.width);
  const canSavePath = points.length >= 2 && path.label.trim() !== "" && width > 0;

  function onTap(cm: Point) {
    if (tool === "path") return setPoints([...points, cm]);
    if (tool === "anchor") {
      const anchor: Anchor = { kind: anchorKind, xCm: Math.round(cm.x), yCm: Math.round(cm.y) };
      return void update((d) => ({
        ...d,
        walls: d.walls.map((w) =>
          w.id === wallId
            ? { ...w, anchors: [...w.anchors.filter((a) => a.kind !== anchorKind), anchor] }
            : w,
        ),
      }));
    }
    if (points.length === 0) return setPoints([cm]);
    const a = cmToPhoto(points[0], wall!);
    const b = cmToPhoto(cm, wall!);
    setPoints([]);
    if (Math.abs(a.x - b.x) < 0.02 || Math.abs(a.y - b.y) < 0.02) return; // same spot twice
    const polygon = [a, { x: b.x, y: a.y }, b, { x: a.x, y: b.y }];
    void update((d) => ({
      ...d,
      zones: [...d.zones, { id: newId("zone"), wallId, kind: "safe", label: "Khali", polygon }],
    }));
  }

  async function savePath() {
    if (!canSavePath) return;
    const depth = Number(path.depth);
    const saved: WallPath = {
      id: newId("path"),
      wallId,
      kind: path.kind,
      label: path.label.trim(),
      pointsCm: points.map((p) => ({ x: Math.round(p.x), y: Math.round(p.y) })),
      widthCm: width,
      ...(path.depth && depth >= 0 ? { depthCm: depth } : {}),
      safetyMarginCm: SAFETY_MARGIN_CM,
      ...(notes.length ? { voiceNoteId: notes[notes.length - 1].id } : {}),
    };
    if (await update((d) => ({ ...d, paths: [...d.paths, saved] }))) {
      setPoints([]);
      setPath({ ...path, label: "", depth: "" });
    }
  }

  return (
    <main>
      <Link className="back" href={`/wall/${wallId}`}>← {wall.name}</Link>
      <Steps
        wallId={wallId}
        done={[Boolean(wall.capturedAt), notes.length > 0, paths.length + zones.length > 0]}
        current={2}
      />
      <h1>Nishaan lagao</h1>
      {saveError && <div className="error">{saveError}</div>}

      <section>
        <div className="row fill tools">
          {(["anchor", "path", "safe"] as const).map((t) => (
            <button
              key={t}
              type="button"
              className={t === tool ? "btn" : "btn quiet"}
              aria-pressed={t === tool}
              onClick={() => {
                setTool(t);
                setPoints([]);
              }}
            >
              {{ anchor: "Switch / darwaza", path: "Pipe / wire", safe: "Khali jagah" }[t]}
            </button>
          ))}
        </div>
        {tool === "anchor" && (
          <div className="row">
            {(["switchboard", "door", "window"] as const).map((k) => (
              <button
                key={k}
                type="button"
                className={k === anchorKind ? "chip on" : "chip"}
                aria-pressed={k === anchorKind}
                onClick={() => setAnchorKind(k)}
              >
                {ANCHOR_LABEL[k]}
              </button>
            ))}
          </div>
        )}

        <p className="lead">{HELP[tool]}</p>
        <WallView wall={wall} data={data} showZones draftCm={points} onTap={onTap} />

        {tool === "path" && (
          <form
            className="paper"
            onSubmit={(e) => {
              e.preventDefault();
              void savePath();
            }}
          >
            <div className="row">
              {notes
                .flatMap((n) => n.tags)
                .map((t, i) => (
                  <button
                    key={i}
                    type="button"
                    className="chip"
                    onClick={() => setPath({ ...path, label: t.label, kind: t.type === "valve" ? "pipe" : t.type })}
                  >
                    {t.label}
                  </button>
                ))}
            </div>
            <div className="row">
              <select
                aria-label="Kya hai"
                value={path.kind}
                onChange={(e) => setPath({ ...path, kind: e.target.value as WallPath["kind"] })}
              >
                <option value="pipe">Pipe</option>
                <option value="wire">Wire</option>
                <option value="drain">Drain</option>
              </select>
              <input
                className="grow"
                aria-label="Naam"
                placeholder="Naam, jaise “Garam paani ki line”"
                maxLength={120}
                value={path.label}
                onChange={(e) => setPath({ ...path, label: e.target.value })}
              />
            </div>
            <div className="row">
              <label className="field">
                Motai (cm)
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={path.width}
                  onChange={(e) => setPath({ ...path, width: e.target.value })}
                />
              </label>
              <label className="field">
                Gehrai (cm)
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  placeholder="pata ho toh"
                  value={path.depth}
                  onChange={(e) => setPath({ ...path, depth: e.target.value })}
                />
              </label>
            </div>
            <div className="row">
              <button className="btn" disabled={!canSavePath}>
                Rasta save karo ({points.length} point)
              </button>
              <button
                type="button"
                className="btn quiet"
                disabled={!points.length}
                onClick={() => setPoints(points.slice(0, -1))}
              >
                Pichla point hatao
              </button>
            </div>
          </form>
        )}
      </section>

      {paths.length + zones.length + wall.anchors.length > 0 && (
        <section className="paper">
          <h2>Is deewar pe</h2>
          {wall.anchors
            .filter((a) => a.kind !== "floor_line")
            .map((a) => (
              <Item
                key={a.kind}
                name={ANCHOR_LABEL[a.kind]}
                onRemove={() =>
                  update((d) => ({
                    ...d,
                    walls: d.walls.map((w) =>
                      w.id === wallId ? { ...w, anchors: w.anchors.filter((x) => x.kind !== a.kind) } : w,
                    ),
                  }))
                }
              />
            ))}
          {paths.map((p) => (
            <Item
              key={p.id}
              name={`${p.label} (${p.safetyMarginCm} cm margin)`}
              onRemove={() => update((d) => ({ ...d, paths: d.paths.filter((x) => x.id !== p.id) }))}
            />
          ))}
          {zones.map((z) => (
            <Item
              key={z.id}
              name={z.kind === "safe" ? `✓ ${z.label} (area)` : `${z.label} (khatra area)`}
              onRemove={() => update((d) => ({ ...d, zones: d.zones.filter((x) => x.id !== z.id) }))}
            />
          ))}
        </section>
      )}
      <Link className="btn last" href={`/wall/${wallId}`}>
        Ho gaya, deewar se poochho →
      </Link>
    </main>
  );
}

function Item({ name, onRemove }: { name: string; onRemove: () => void }) {
  return (
    <div className="item">
      <span>{name}</span>
      <button type="button" className="link" onClick={() => confirm(`“${name}” hata dein?`) && onRemove()}>
        Hatao
      </button>
    </div>
  );
}
