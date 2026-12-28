"use client";

import Link from "next/link";
import { useLang } from "@/lib/i18n";

const STEPS = ["Photo", "Awaaz", "Nishaan"];

/** Photo → voice → marks, with the finished ones filled in. */
export function Steps({ wallId, done, current }: { wallId: string; done: boolean[]; current?: number }) {
  const { t } = useLang();
  const href = [`/wall/${wallId}/capture#photo`, `/wall/${wallId}/capture#awaaz`, `/wall/${wallId}/mark`];
  return (
    <ol className="steps">
      {STEPS.map((name, i) => (
        <li key={name} className={done[i] ? "done" : undefined}>
          <Link href={href[i]} aria-current={current === i ? "step" : undefined}>
            {i + 1}. {t(name)}
          </Link>
        </li>
      ))}
    </ol>
  );
}
