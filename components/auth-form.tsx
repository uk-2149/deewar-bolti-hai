"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { enterDemo, logIn, signUp } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { Screws } from "./icons";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const { t } = useLang();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const signup = mode === "signup";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (signup) await signUp(username, password);
      else await logIn(username, password);
      router.push("/app");
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <main>
      <Link className="back" href="/">
        {t("← Deewar Bolti Hai")}
      </Link>
      <header className="hero">
        <h1>{signup ? t("Apna ghar banao") : t("Wapas aa gaye")}</h1>
        <p>
          {signup
            ? t("Ek username, ek password — bas. Ghar yaad rakhna shuru karo.")
            : t("Login karo, deewar tumhara intezaar kar rahi hai.")}
        </p>
      </header>

      <form className="plate auth-card" onSubmit={submit}>
        <Screws />
        <label className="field">
          {t("Username")}
          <input
            autoFocus
            autoComplete="username"
            placeholder={t("jaise utkal")}
            maxLength={40}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </label>
        <label className="field">
          {t("Password")}
          <input
            type="password"
            autoComplete={signup ? "new-password" : "current-password"}
            placeholder={t("kam se kam 6 akshar")}
            maxLength={100}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error && <div className="error">{t(error)}</div>}
        <button className="btn wide" disabled={busy || !username.trim() || !password}>
          {busy ? t("Ek minute…") : signup ? t("Account banao →") : t("Login karo →")}
        </button>
        <p className="small status">
          {signup ? (
            <>
              {t("Pehle se account hai?")} <Link href="/login">{t("Login karo")}</Link>
            </>
          ) : (
            <>
              {t("Naye ho?")} <Link href="/signup">{t("Account banao")}</Link>
            </>
          )}
        </p>
        <p className="small status">
          {t(
            "Sach ye hai: abhi account isi phone/browser mein banta hai (password hash karke, plain text kabhi nahi). Server account + sync roadmap mein hai.",
          )}
        </p>
      </form>

      <section className="dado">
        <h2>{t("Bina account ke dekho")}</h2>
        <p>{t("Demo ghar ready hai — TV wall, pipe ke nishaan, valve, paint code, sab.")}</p>
        <button
          type="button"
          className="btn sunny wide"
          onClick={() => {
            enterDemo();
            router.push("/app");
          }}
        >
          {t("Demo ghar kholo →")}
        </button>
      </section>
    </main>
  );
}
