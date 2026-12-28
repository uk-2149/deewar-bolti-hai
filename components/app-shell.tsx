"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { currentSession, logOut, type Session } from "@/lib/auth";
import { useLang } from "@/lib/i18n";

/** Session state; `undefined` while reading localStorage. */
export function useSession(): Session | null | undefined {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    const read = () => setSession(currentSession());
    read();
    window.addEventListener("deewar-session", read);
    return () => window.removeEventListener("deewar-session", read);
  }, []);
  return session;
}

/** Route guard: app pages need an account or the labelled demo session. */
export function Guard({ children }: { children: (session: Session) => ReactNode }) {
  const { t } = useLang();
  const session = useSession();
  const router = useRouter();
  useEffect(() => {
    if (session === null) router.replace("/login");
  }, [session, router]);
  if (!session) return <main className="status">{t("Darwaza khul raha hai…")}</main>;
  return <>{children(session)}</>;
}

export function TopBar({ session }: { session: Session }) {
  const router = useRouter();
  const { t } = useLang();
  return (
    <nav className="topbar">
      <Link href="/app" className="brand" lang="hi">
        {t("दीवार बोलती है")}
      </Link>
      <span className="row" style={{ margin: 0 }}>
        <span className="small">{session.demo ? t("Demo mode") : `@${session.username}`}</span>
        <button
          type="button"
          className="link"
          onClick={() => {
            logOut();
            router.push("/");
          }}
        >
          {session.demo ? t("Demo band karo") : t("Logout")}
        </button>
      </span>
    </nav>
  );
}

export type Crumb = { label: string; href?: string };

export function Crumbs({ items }: { items: Crumb[] }) {
  const { t } = useLang();
  return (
    <nav className="crumbs" aria-label={t("Breadcrumb")}>
      {items.map((c, i) => (
        <span key={i}>
          {i > 0 && <span aria-hidden> › </span>}
          {c.href ? <Link href={c.href}>{c.label}</Link> : <b>{c.label}</b>}
        </span>
      ))}
    </nav>
  );
}
