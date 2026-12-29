"use client";

import { useState } from "react";
import { useMediaUrl } from "@/lib/store";

/** Small wall photo. Bare brick while it loads, or if this browser cannot show it. */
export function WallThumb({ photoUrl }: { photoUrl: string }) {
  const url = useMediaUrl(photoUrl); // photos taken here are stored as idb: references
  const [broken, setBroken] = useState<string | null>(null);
  if (!url || url === broken) return <span className="bricks" />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="wall-thumb" src={url} alt="" onError={() => setBroken(url)} />;
}
