"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Screws } from "@/components/icons";
import { ImportNotice } from "@/components/import-notice";
import { useSession } from "@/components/app-shell";
import { enterDemo } from "@/lib/auth";
import { useLang } from "@/lib/i18n";
import { SAMPLE_WALL_URL, STORY_ASK_URL, STORY_MISTRI_URL, STORY_QR_URL } from "@/lib/photo-urls";

export default function LandingPage() {
  const router = useRouter();
  const session = useSession();
  const { t } = useLang();

  function demo() {
    enterDemo();
    router.push("/app");
  }

  return (
    <main>
      <ImportNotice />
      <header className="hero landing-hero">
        <p className="small status">{t("Sarvam AI se powered · Hindi · Odia · Hinglish")}</p>
        <h1 lang="hi">{t("दीवार बोलती है")}</h1>
        <p>
          {t(
            "Ghar banta hai, plaster chadhta hai, aur pipe-wire ki yaad mistri ke saath chali jaati hai. Deewar Bolti Hai ghar ko yaad rakhna sikha deti hai.",
          )}
        </p>
        <div className="row fill">
          <button type="button" className="btn sunny" onClick={demo}>
            {t("Demo ghar dekho — bina account →")}
          </button>
          {session ? (
            <Link className="btn" href="/app">
              {t("Mere ghar kholo →")}
            </Link>
          ) : (
            <Link className="btn" href="/signup">
              {t("Account banao")}
            </Link>
          )}
        </div>
        {!session && (
          <p className="small">
            {t("Pehle se account hai?")} <Link href="/login">{t("Login karo")}</Link>
          </p>
        )}
      </header>

      <section className="story" aria-label={t("Ek deewar ki kahani")}>
        <h2>{t("Ek deewar ki kahani")}</h2>

        <article className="story-chapter">
          <figure className="story-photo landing-wall">
            {/* AI-generated realistic sample photo, labelled as sample — not a real capture. */}
            <img src={SAMPLE_WALL_URL} fetchPriority="high" decoding="async" alt={t("Plaster se pehle wali sample deewar")} />
            <span className="landing-zone safe">{t("Khali — yahan safe hai")}</span>
            <span className="landing-zone danger">{t("Garam paani — drill mat karo")}</span>
          </figure>
          <div className="story-text">
            <span className="story-num" aria-hidden="true">1</span>
            <h3>{t("1. Photo lo, plaster se pehle")}</h3>
            <p>
              {t(
                "Eent wali deewar ki photo — pipe, wire, sab dikh raha hai. Ek minute ka kaam, saalon ki yaad.",
              )}
            </p>
            <p className="small">
              {t("Photo pe pipe/wire ka rasta trace karo — lal khatra, hara khali, 10 cm safety margin hamesha.")}
            </p>
            <p className="small story-caption">
              {t("Sample deewar photo hai — asli photo aapke ghar ki hogi, plaster se pehle wali.")}
            </p>
          </div>
        </article>

        <article className="story-chapter flip">
          <figure className="story-photo">
            <img src={STORY_MISTRI_URL} loading="lazy" decoding="async" alt={t("Mistri deewar samjha raha hai, phone mein uski awaaz save ho rahi hai")} />
            <blockquote className="story-bubble mistri-bubble">
              “{t("Switchboard ke right se garam paani ki pipe seedha upar jaati hai. Left side khali hai, wahan TV lag sakta hai.")}”
            </blockquote>
          </figure>
          <div className="story-text">
            <span className="story-num" aria-hidden="true">2</span>
            <h3>{t("2. Mistri bole, deewar sune")}</h3>
            <p>
              {t(
                "“Bhaiya, batao kya kahan hai.” Plumber/electrician apni bhasha mein bolta hai — Hindi, Odia, Hinglish. Sarvam sun ke likh deta hai, awaaz bhi save rehti hai.",
              )}
            </p>
          </div>
        </article>

        <article className="story-chapter">
          <figure className="story-photo">
            <img src={STORY_ASK_URL} loading="lazy" decoding="async" alt={t("Malik phone deewar ki taraf karke poochh raha hai")} />
            <blockquote className="story-bubble ask-bubble">“{t("Yahan TV laga sakta hoon?")}”</blockquote>
          </figure>
          <div className="story-text">
            <span className="story-num" aria-hidden="true">3</span>
            <h3>{t("3. Saalon baad, bas poochho")}</h3>
            <p>
              {t(
                "Plaster ke baad deewar safed hai, par yaad andar hai. Phone deewar ki taraf karo aur bolke poochho — purani photo, mistri ki awaaz aur jawab, sab wapas.",
              )}
            </p>
            <p className="story-chips">
              <span className="story-chip danger">{t("Ruk jao — yahan pipe hai")}</span>
              <span className="story-chip safe">{t("Safe hai — yahan drill karo")}</span>
            </p>
          </div>
        </article>

        <article className="story-chapter flip">
          <figure className="story-photo">
            <img src={STORY_QR_URL} loading="lazy" decoding="async" alt={t("Switchboard ke andar lage QR sticker ko scan karte hue haath")} />
          </figure>
          <div className="story-text">
            <span className="story-num" aria-hidden="true">4</span>
            <h3>{t("4. Ghar hamesha yaad rakhta hai")}</h3>
            <p>
              {t(
                "Handover pe switchboard ke andar QR sticker. Naya malik scan kare — main valve, paint code, tile batch, har deewar ki kahani, sab uske phone mein.",
              )}
            </p>
          </div>
        </article>

        <p className="small story-caption">
          {t("Upar ki photos sample hain — asli photos aapke ghar ki hongi, aapke mistri ki awaaz ke saath.")}
        </p>
      </section>

      <section className="plate">
        <Screws />
        <h2>{t("Problem seedha hai")}</h2>
        <p className="lead">
          {t(
            "Drill chalaya, pipe phata. TV lagana hai, wire kahan hai pata nahi. Main valve, paint code, tile batch — koi yaad nahi rakhta. Gallery mein photo hai, par kaunsi deewar, kaunsa hissa, kya matlab — kuch pata nahi.",
          )}
        </p>
        <p className="lead">
          <strong>{t("Yahan likhna mana hai. Bolna nahi.")}</strong>{" "}
          {t("Mistri type nahi karega — bolega. Isliye ye app awaaz se chalta hai.")}
        </p>
      </section>

      <section className="dado">
        <h2>{t("Ghar ki yaaddaasht")}</h2>
        <p>
          {t(
            "Main valve kahan hai? Paint code kya tha? Tile ka batch? Waterproofing kab hui? Bolke yaad rakho, bolke poochho. Handover pe switchboard ke andar QR sticker — naya malik scan kare, ghar apni kahani khud sunaye.",
          )}
        </p>
        <div className="row fill">
          <button type="button" className="btn sunny" onClick={demo}>
            {t("Abhi try karo →")}
          </button>
          <Link className="btn quiet" href="/handover">
            {t("Handover QR dekho")}
          </Link>
        </div>
        <p className="small">
          {t(
            "Sach ye bhi hai: abhi data isi browser mein rehta hai, account bhi local hai. Server sync roadmap mein hai — demo mein jo dikhta hai, wahi sach hai.",
          )}
        </p>
      </section>

      <footer className="dado-foot">
        <p className="small">{t("Deewar Bolti Hai · Powered by Sarvam AI")}</p>
        <p className="small">{t("Ghar ko yaad hai.")}</p>
      </footer>
    </main>
  );
}
