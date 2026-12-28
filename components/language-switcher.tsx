"use client";

import Link from "next/link";
import { useLang, type Lang } from "@/lib/i18n";

const OPTIONS: { value: Lang; label: string; aria: string }[] = [
  { value: "hinglish", label: "Hinglish", aria: "Hinglish" },
  { value: "en", label: "English", aria: "English" },
  { value: "hi", label: "हिन्दी", aria: "Hindi" },
];

export function LanguageSwitcher() {
  const { lang, setLang } = useLang();
  return (
    <div className="lang-switch" role="group" aria-label="Language / भाषा">
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-label={o.aria}
          aria-pressed={lang === o.value}
          className={lang === o.value ? "on" : ""}
          onClick={() => setLang(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Global navbar: brand + language switcher, on every page. */
export function NavBar() {
  const { t } = useLang();
  return (
    <nav className="global-nav" aria-label={t("Main navigation")}>
      <Link href="/" className="brand" lang="hi">
        दीवार बोलती है
      </Link>
      <LanguageSwitcher />
    </nav>
  );
}
