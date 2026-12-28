"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Screws } from "@/components/icons";
import { useSession } from "@/components/app-shell";
import { enterDemo } from "@/lib/auth";

const STEPS = [
  {
    title: "1. Photo lo, plaster se pehle",
    body: "Eent wali deewar ki photo — pipe, wire, sab dikh raha hai. Ek minute ka kaam, saalon ki yaad.",
  },
  {
    title: "2. Mistri bole, deewar sune",
    body: "“Bhaiya, batao kya kahan hai.” Plumber/electrician apni bhasha mein bolta hai — Hindi, Odia, Hinglish. Sarvam sun ke likh deta hai, awaaz bhi save rehti hai.",
  },
  {
    title: "3. Nishaan lagao",
    body: "Photo pe pipe/wire ka rasta trace karo. Lal = khatra, hara = khali. 10 cm ka safety margin hamesha.",
  },
  {
    title: "4. Saalon baad, bas poochho",
    body: "“Yahan TV laga sakta hoon?” Deewar purani photo dikhati hai, mistri ki awaaz sunati hai, aur bolke jawab deti hai — safe hai ya ruk jao.",
  },
];

export default function LandingPage() {
  const router = useRouter();
  const session = useSession();

  function demo() {
    enterDemo();
    router.push("/app");
  }

  return (
    <main>
      <header className="hero landing-hero">
        <p className="small status">Sarvam AI se powered · Hindi · Odia · Hinglish</p>
        <h1 lang="hi">दीवार बोलती है</h1>
        <p>
          Ghar banta hai, plaster chadhta hai, aur pipe-wire ki yaad mistri ke saath chali jaati
          hai. Deewar Bolti Hai ghar ko yaad rakhna sikha deti hai.
        </p>
        <div className="row fill">
          <button type="button" className="btn sunny" onClick={demo}>
            Demo ghar dekho — bina account →
          </button>
          {session ? (
            <Link className="btn" href="/app">
              Mere ghar kholo →
            </Link>
          ) : (
            <Link className="btn" href="/signup">
              Account banao
            </Link>
          )}
        </div>
        {!session && (
          <p className="small">
            Pehle se account hai? <Link href="/login">Login karo</Link>
          </p>
        )}
      </header>

      <section className="plate">
        <Screws />
        <h2>Problem seedha hai</h2>
        <p className="lead">
          Drill chalaya, pipe phata. TV lagana hai, wire kahan hai pata nahi. Main valve, paint
          code, tile batch — koi yaad nahi rakhta. Gallery mein photo hai, par kaunsi deewar,
          kaunsa hissa, kya matlab — kuch pata nahi.
        </p>
        <p className="lead">
          <strong>Yahan likhna mana hai. Bolna nahi.</strong> Mistri type nahi karega — bolega.
          Isliye ye app awaaz se chalta hai.
        </p>
      </section>

      <section>
        <h2>Kaise kaam karta hai</h2>
        <div className="tiles steps-grid">
          {STEPS.map((s) => (
            <article key={s.title} className="paper step-card">
              <strong>{s.title}</strong>
              <p className="small">{s.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="dado">
        <h2>Ghar ki yaaddaasht</h2>
        <p>
          Main valve kahan hai? Paint code kya tha? Tile ka batch? Waterproofing kab hui? Bolke
          yaad rakho, bolke poochho. Handover pe switchboard ke andar QR sticker — naya malik scan
          kare, ghar apni kahani khud sunaye.
        </p>
        <div className="row fill">
          <button type="button" className="btn sunny" onClick={demo}>
            Abhi try karo →
          </button>
          <Link className="btn quiet" href="/handover">
            Handover QR dekho
          </Link>
        </div>
        <p className="small">
          Sach ye bhi hai: abhi data isi browser mein rehta hai, account bhi local hai. Server
          sync roadmap mein hai — demo mein jo dikhta hai, wahi sach hai.
        </p>
      </section>

      <footer className="dado-foot">
        <p className="small">Deewar Bolti Hai · Powered by Sarvam AI</p>
        <p className="small">Ghar ko yaad hai.</p>
      </footer>
    </main>
  );
}
