"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { dictA } from "./dict/a";
import { dictB } from "./dict/b";
import { dictC } from "./dict/c";

export type Lang = "hinglish" | "en" | "hi";
export type Dict = Record<string, { en: string; hi: string }>;

const DICT: Dict = { ...dictA, ...dictB, ...dictC };
const KEY = "deewar-lang";

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  /** Translate a Hinglish source string. `{name}` placeholders are filled from vars. */
  t: (source: string, vars?: Record<string, string | number>) => string;
  /** Default Sarvam language code for ask/TTS from the UI language. */
  voiceLang: string;
};

const LanguageContext = createContext<Ctx>({
  lang: "hinglish",
  setLang: () => {},
  t: (s) => s,
  voiceLang: "hi-IN",
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("hinglish");

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved === "en" || saved === "hi" || saved === "hinglish") setLangState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "en" ? "en" : "hi";
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(KEY, l);
    } catch {}
  }, []);

  const t = useCallback(
    (source: string, vars?: Record<string, string | number>) => {
      let out = lang === "hinglish" ? source : (DICT[source]?.[lang] ?? source);
      if (vars) {
        for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, String(v));
      }
      return out;
    },
    [lang],
  );

  return (
    <LanguageContext.Provider
      value={{ lang, setLang, t, voiceLang: lang === "en" ? "en-IN" : "hi-IN" }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang(): Ctx {
  return useContext(LanguageContext);
}

/** All dictionary keys, for the parity check. */
export const DICT_KEYS = Object.keys(DICT);
export const DICTIONARY = DICT;
