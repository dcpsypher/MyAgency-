import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Phone, Globe, CalendarCheck, Moon, ArrowRight, Check,
  Clock, Zap, ShieldCheck, MessageSquare, Star, X
} from "lucide-react";

/*
  Always On AI — agency landing page
  Primary conversion goal: free website/AI audit
  Audience: US & Canada SMBs (dental, clinics, salons, legal, contractors...)

  WIRING NOTE (do this before going live):
  - The audit form below is front-end only. To receive leads, point handleSubmit()
    at one of: Formspree (https://formspree.io), a Supabase insert, a webhook to
    Make/Zapier, or your own /api/audit endpoint. Search for `// >>> CONNECT LEADS`.
  - Replace the Calendly/contact placeholders in the footer.
*/

const FONT_IMPORT = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap');
`;

// Live "front desk log" — events that happen while a human desk is closed
const LOG_SEED = [
  { t: "11:47 PM", who: "Dr. Aria Dental · Austin, TX", msg: "After-hours call answered → cleaning booked for Tue 9:00 AM", tag: "booked" },
  { t: "2:14 AM", who: "Northside Physio · Calgary, AB", msg: "Web visitor asked about pricing → consult scheduled", tag: "booked" },
  { t: "6:32 AM", who: "Loma Med Spa · Miami, FL", msg: "Missed-call text-back → no-show recovered, rebooked", tag: "recovered" },
  { t: "1:03 AM", who: "Vance & Co. Law · Toronto, ON", msg: "Intake form completed → intro call set for Thu 4:30 PM", tag: "lead" },
  { t: "9:58 PM", who: "Bright Smile Ortho · Seattle, WA", msg: "FAQ answered, insurance confirmed → new patient booked", tag: "booked" },
  { t: "3:41 AM", who: "Peak HVAC · Denver, CO", msg: "Emergency request captured → first slot reserved 7:00 AM", tag: "lead" },
];

const TAG_STYLE = {
  booked: { label: "BOOKED", cls: "tag-booked" },
  recovered: { label: "RECOVERED", cls: "tag-recovered" },
  lead: { label: "NEW LEAD", cls: "tag-lead" },
};

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const f = () => setReduced(m.matches);
    f();
    m.addEventListener?.("change", f);
    return () => m.removeEventListener?.("change", f);
  }, []);
  return reduced;
}

function LiveClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const time = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  return <span className="clock-mono">{time}</span>;
}

function FrontDeskLog({ reduced }) {
  const [visible, setVisible] = useState(LOG_SEED.slice(0, 3));
  const idx = useRef(3);
  useEffect(() => {
    if (reduced) { setVisible(LOG_SEED.slice(0, 4)); return; }
    const id = setInterval(() => {
      const next = LOG_SEED[idx.current % LOG_SEED.length];
      idx.current += 1;
      setVisible((v) => [next, ...v].slice(0, 4));
    }, 2600);
    return () => clearInterval(id);
  }, [reduced]);

  return (
    <div className="log-card" aria-label="Live front desk activity">
      <div className="log-head">
        <span className="log-pulse" aria-hidden="true" />
        <span className="log-title">Front desk · live</span>
        <span className="log-clock"><Clock size={13} aria-hidden="true" /> <LiveClock /></span>
      </div>
      <div className="log-body">
        {visible.map((e, i) => {
          const tg = TAG_STYLE[e.tag];
          return (
            <div className={`log-row ${i === 0 && !reduced ? "log-row-in" : ""}`} key={`${e.t}-${i}-${e.who}`}>
              <div className="log-row-top">
                <span className="log-time">{e.t}</span>
                <span className={`log-tag ${tg.cls}`}>{tg.label}</span>
              </div>
              <div className="log-who">{e.who}</div>
              <div className="log-msg">{e.msg}</div>
            </div>
          );
        })}
      </div>
      <div className="log-foot">
        <Moon size={13} aria-hidden="true" />
        While your competitors’ phones go to voicemail.
      </div>
    </div>
  );
}

function Reveal({ children, className = "" }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([en]) => { if (en.isIntersecting) { setShown(true); io.disconnect(); } },
      { threshold: 0.18 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${shown ? "reveal-in" : ""} ${className}`}>
      {children}
    </div>
  );
}

export default function AlwaysOnAI() {
  const reduced = useReducedMotion();
  const [form, setForm] = useState({ business: "", url: "", industry: "Dental / Medical", contact: "", pain: "Missing after-hours calls" });
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = useCallback(async () => {
    if (!form.business.trim() || !form.contact.trim()) {
      setErr("Add your business name and a way to reach you.");
      return;
    }
    setErr("");
    // >>> CONNECT LEADS: send `form` to Formspree / Supabase / webhook here.
    // await fetch("https://formspree.io/f/XXXX", { method:"POST", headers:{'Content-Type':'application/json'}, body: JSON.stringify(form) });
    setSent(true);
  }, [form]);

  const scrollToAudit = () => document.getElementById("audit")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });

  return (
    <div className="aoa-root">
      <style>{FONT_IMPORT}{CSS}</style>

      {/* NAV */}
      <header className="nav">
        <div className="wrap nav-inner">
          <div className="brand">
            <span className="brand-dot" aria-hidden="true" />
            Always&nbsp;On <span className="brand-ai">AI</span>
          </div>
          <nav className="nav-links" aria-label="Primary">
            <a href="#what">What we build</a>
            <a href="#how">How it works</a>
            <a href="#who">Who it’s for</a>
          </nav>
          <button className="btn btn-amber btn-sm" onClick={scrollToAudit}>Free audit</button>
        </div>
      </header>

      {/* HERO */}
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-left">
            <div className="eyebrow"><span className="eyebrow-dot" aria-hidden="true" />Websites + AI reception · US &amp; Canada</div>
            <h1 className="h1">
              Your front desk<br /><span className="h1-accent">never sleeps.</span>
            </h1>
            <p className="lede">
              We build the website <em>and</em> the AI receptionist behind it — so every call,
              form, and 2&nbsp;AM visitor turns into a booked appointment instead of a missed one.
            </p>
            <div className="hero-cta">
              <button className="btn btn-amber" onClick={scrollToAudit}>
                Get my free audit <ArrowRight size={17} aria-hidden="true" />
              </button>
              <a className="btn btn-ghost" href="#how">See how it works</a>
            </div>
            <div className="hero-trust">
              <span><ShieldCheck size={15} aria-hidden="true" /> No contracts to start</span>
              <span><Zap size={15} aria-hidden="true" /> Live in ~7 days</span>
              <span><Check size={15} aria-hidden="true" /> Audit in 24 hrs</span>
            </div>
          </div>
          <div className="hero-right">
            <FrontDeskLog reduced={reduced} />
          </div>
        </div>
      </section>

      {/* PROBLEM / STAT */}
      <section className="band">
        <div className="wrap">
          <Reveal className="stat-row">
            <div className="stat">
              <div className="stat-num">62%</div>
              <p>of calls to small businesses go <strong>unanswered</strong>. Most callers never call back — they call the next listing.</p>
            </div>
            <div className="stat">
              <div className="stat-num">After 5&nbsp;PM</div>
              <p>is when a huge share of booking intent happens — exactly when a human desk is closed.</p>
            </div>
            <div className="stat">
              <div className="stat-num">$0</div>
              <p>is what a beautiful website earns if no one’s there to answer and book the people it brings in.</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* WHAT WE BUILD */}
      <section id="what" className="section">
        <div className="wrap">
          <Reveal>
            <span className="kicker">What we build</span>
            <h2 className="h2">Two halves of one system.</h2>
            <p className="section-lede">A site that earns the click, and a receptionist that closes it. We ship both, integrated.</p>
          </Reveal>
          <div className="pillars">
            <Reveal className="pillar">
              <div className="pillar-ico"><Globe size={22} aria-hidden="true" /></div>
              <h3>The website</h3>
              <p>Fast, modern, built to convert — not just to look good. For owners with no site, or one that’s dated, slow, or invisible on Google.</p>
              <ul className="ticks">
                <li><Check size={15} aria-hidden="true" /> Mobile-first, loads in under 2s</li>
                <li><Check size={15} aria-hidden="true" /> Clear path to “book now”</li>
                <li><Check size={15} aria-hidden="true" /> Local SEO foundations</li>
              </ul>
            </Reveal>
            <Reveal className="pillar pillar-lit">
              <div className="pillar-ico pillar-ico-amber"><Phone size={22} aria-hidden="true" /></div>
              <h3>The AI receptionist</h3>
              <p>Answers calls and chats 24/7, books appointments straight into your calendar, and texts back every missed call before the lead moves on.</p>
              <ul className="ticks">
                <li><Check size={15} aria-hidden="true" /> Books to Google / Calendly / your PMS</li>
                <li><Check size={15} aria-hidden="true" /> Answers FAQs, hours, pricing, insurance</li>
                <li><Check size={15} aria-hidden="true" /> Missed-call text-back, instant</li>
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS — real sequence, numbering earns its place */}
      <section id="how" className="section section-alt">
        <div className="wrap">
          <Reveal>
            <span className="kicker">How it works</span>
            <h2 className="h2">From audit to always-on in about a week.</h2>
          </Reveal>
          <div className="steps">
            {[
              { n: "01", icon: <CalendarCheck size={18} aria-hidden="true" />, h: "Free audit", p: "We review your current site and call-handling, then show you exactly where leads leak — calls, after-hours, slow pages." },
              { n: "02", icon: <Globe size={18} aria-hidden="true" />, h: "We build", p: "New (or rebuilt) site plus your AI receptionist, trained on your services, hours, and booking rules." },
              { n: "03", icon: <MessageSquare size={18} aria-hidden="true" />, h: "We connect", p: "Calendar, phone, and chat wired together. The receptionist starts answering and booking — day and night." },
              { n: "04", icon: <Star size={18} aria-hidden="true" />, h: "You watch it fill", p: "Bookings land in your calendar automatically. We tune it monthly so it keeps converting." },
            ].map((s) => (
              <Reveal className="step" key={s.n}>
                <div className="step-n">{s.n}</div>
                <div className="step-ico">{s.icon}</div>
                <h3>{s.h}</h3>
                <p>{s.p}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* WHO IT'S FOR */}
      <section id="who" className="section">
        <div className="wrap">
          <Reveal>
            <span className="kicker">Who it’s for</span>
            <h2 className="h2">Appointment-driven businesses across the US &amp; Canada.</h2>
            <p className="section-lede">If a missed call is a missed sale, this is built for you.</p>
          </Reveal>
          <Reveal className="chips">
            {["Dental & Ortho", "Medical & Clinics", "Med Spas & Salons", "Physio & Chiro", "Law firms", "Real estate", "Home services / HVAC", "Veterinary"].map((c) => (
              <span className="chip" key={c}>{c}</span>
            ))}
          </Reveal>
        </div>
      </section>

      {/* AUDIT CTA + FORM */}
      <section id="audit" className="audit">
        <div className="wrap audit-grid">
          <div className="audit-copy">
            <span className="kicker kicker-amber">Free website + AI audit</span>
            <h2 className="h2">See exactly where you’re losing bookings.</h2>
            <p className="section-lede">
              We’ll review your site and call-handling and send a short, specific breakdown within 24 hours.
              No pitch deck, no obligation — just where the leaks are and what we’d fix first.
            </p>
            <ul className="ticks ticks-lg">
              <li><Check size={16} aria-hidden="true" /> A loom-style walkthrough of your gaps</li>
              <li><Check size={16} aria-hidden="true" /> Estimated leads you’re missing after hours</li>
              <li><Check size={16} aria-hidden="true" /> A clear first-fix recommendation</li>
            </ul>
          </div>

          <div className="audit-form">
            {sent ? (
              <div className="sent">
                <div className="sent-ico"><Check size={26} aria-hidden="true" /></div>
                <h3>You’re in.</h3>
                <p>We’ll send your audit within 24 hours{form.contact ? `, to ${form.contact}` : ""}. Keep an eye out.</p>
                <button className="btn btn-ghost btn-sm" onClick={() => { setSent(false); setForm({ business: "", url: "", industry: "Dental / Medical", contact: "", pain: "Missing after-hours calls" }); }}>
                  Submit another
                </button>
              </div>
            ) : (
              <>
                <h3 className="form-title">Get my free audit</h3>
                <label className="field">
                  <span>Business name</span>
                  <input value={form.business} onChange={set("business")} placeholder="Bright Smile Dental" />
                </label>
                <label className="field">
                  <span>Current website <em>(optional)</em></span>
                  <input value={form.url} onChange={set("url")} placeholder="yoursite.com — or ‘none yet’" />
                </label>
                <div className="field-row">
                  <label className="field">
                    <span>Industry</span>
                    <select value={form.industry} onChange={set("industry")}>
                      <option>Dental / Medical</option>
                      <option>Med Spa / Salon</option>
                      <option>Physio / Chiro</option>
                      <option>Law firm</option>
                      <option>Home services</option>
                      <option>Other</option>
                    </select>
                  </label>
                  <label className="field">
                    <span>Biggest problem</span>
                    <select value={form.pain} onChange={set("pain")}>
                      <option>Missing after-hours calls</option>
                      <option>No website / bad website</option>
                      <option>Too many no-shows</option>
                      <option>Not enough new clients</option>
                    </select>
                  </label>
                </div>
                <label className="field">
                  <span>Email or phone</span>
                  <input value={form.contact} onChange={set("contact")} placeholder="you@business.com" />
                </label>
                {err && <div className="err"><X size={14} aria-hidden="true" /> {err}</div>}
                <button className="btn btn-amber btn-block" onClick={handleSubmit}>
                  Send me the audit <ArrowRight size={17} aria-hidden="true" />
                </button>
                <p className="form-fine">24-hour turnaround · No spam · No obligation</p>
              </>
            )}
          </div>
        </div>
      </section>

      <footer className="foot">
        <div className="wrap foot-inner">
          <div className="brand brand-foot">
            <span className="brand-dot" aria-hidden="true" />
            Always&nbsp;On <span className="brand-ai">AI</span>
          </div>
          <p className="foot-tag">Websites + AI reception for appointment-driven businesses in the US &amp; Canada.</p>
          <div className="foot-links">
            <a href="#audit">Free audit</a>
            <a href="#what">What we build</a>
            <a href="#how">How it works</a>
          </div>
          <p className="foot-copy">© {new Date().getFullYear()} Always On AI</p>
        </div>
      </footer>
    </div>
  );
}

const CSS = `
.aoa-root{
  --night:#0A0E1A; --night-2:#0E1426; --surface:#141C32; --surface-2:#1B2542;
  --line:rgba(255,255,255,.09); --line-2:rgba(255,255,255,.14);
  --amber:#F6A623; --amber-soft:#FFC15E; --amber-glow:rgba(246,166,35,.16);
  --ink:#EBEFFA; --muted:#94A0BE; --muted-2:#6F7B9B;
  --booked:#5CD6A8; --recovered:#7FB8FF; --lead:#FFC15E;
  background:var(--night); color:var(--ink);
  font-family:'Inter',system-ui,sans-serif; line-height:1.55;
  -webkit-font-smoothing:antialiased; overflow-x:hidden;
}
.aoa-root *{box-sizing:border-box;}
.wrap{max-width:1120px;margin:0 auto;padding:0 24px;}
.aoa-root a{color:inherit;text-decoration:none;}
em{font-style:italic;color:var(--amber-soft);font-weight:500;}

/* buttons */
.btn{display:inline-flex;align-items:center;gap:8px;font-family:'Inter',sans-serif;
  font-weight:600;font-size:15px;border:none;border-radius:10px;cursor:pointer;
  padding:13px 20px;transition:transform .18s ease,box-shadow .25s ease,background .2s ease;}
.btn:focus-visible{outline:2px solid var(--amber-soft);outline-offset:2px;}
.btn-sm{padding:9px 15px;font-size:14px;}
.btn-block{width:100%;justify-content:center;margin-top:4px;}
.btn-amber{background:var(--amber);color:#1A1206;box-shadow:0 0 0 0 var(--amber-glow);}
.btn-amber:hover{transform:translateY(-2px);box-shadow:0 12px 30px -10px rgba(246,166,35,.5);}
.btn-ghost{background:transparent;color:var(--ink);border:1px solid var(--line-2);}
.btn-ghost:hover{border-color:var(--amber-soft);color:var(--amber-soft);}

/* nav */
.nav{position:sticky;top:0;z-index:50;background:rgba(10,14,26,.82);
  backdrop-filter:blur(12px);border-bottom:1px solid var(--line);}
.nav-inner{display:flex;align-items:center;justify-content:space-between;height:64px;}
.brand{font-family:'Fraunces',serif;font-weight:600;font-size:21px;letter-spacing:-.01em;display:flex;align-items:center;gap:9px;}
.brand-ai{color:var(--amber);}
.brand-dot{width:9px;height:9px;border-radius:50%;background:var(--amber);
  box-shadow:0 0 0 4px var(--amber-glow);animation:pulse 2.4s ease-in-out infinite;}
.nav-links{display:flex;gap:28px;font-size:14.5px;color:var(--muted);}
.nav-links a:hover{color:var(--ink);}

/* hero */
.hero{position:relative;padding:78px 0 70px;}
.hero::before{content:"";position:absolute;top:-120px;right:-120px;width:520px;height:520px;
  background:radial-gradient(circle,var(--amber-glow),transparent 62%);pointer-events:none;}
.hero-grid{display:grid;grid-template-columns:1.05fr .95fr;gap:54px;align-items:center;position:relative;}
.eyebrow{display:inline-flex;align-items:center;gap:9px;font-size:13px;font-weight:600;
  letter-spacing:.02em;color:var(--muted);text-transform:uppercase;margin-bottom:22px;}
.eyebrow-dot{width:6px;height:6px;border-radius:50%;background:var(--amber);}
.h1{font-family:'Fraunces',serif;font-weight:600;font-size:62px;line-height:1.02;
  letter-spacing:-.02em;margin:0 0 22px;}
.h1-accent{color:var(--amber);font-style:italic;}
.lede{font-size:19px;color:var(--muted);max-width:30em;margin:0 0 30px;}
.hero-cta{display:flex;gap:13px;flex-wrap:wrap;margin-bottom:26px;}
.hero-trust{display:flex;gap:20px;flex-wrap:wrap;font-size:13.5px;color:var(--muted-2);}
.hero-trust span{display:inline-flex;align-items:center;gap:6px;}
.hero-trust svg{color:var(--amber);}

/* live log */
.log-card{background:linear-gradient(180deg,var(--surface),var(--night-2));
  border:1px solid var(--line-2);border-radius:16px;overflow:hidden;
  box-shadow:0 30px 70px -28px rgba(0,0,0,.8);}
.log-head{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid var(--line);}
.log-pulse{width:9px;height:9px;border-radius:50%;background:var(--booked);
  box-shadow:0 0 0 0 rgba(92,214,168,.5);animation:pulse 1.8s ease-in-out infinite;}
.log-title{font-weight:600;font-size:14px;}
.log-clock{margin-left:auto;display:inline-flex;align-items:center;gap:6px;
  font-family:'JetBrains Mono',monospace;font-size:12.5px;color:var(--muted);}
.clock-mono{font-variant-numeric:tabular-nums;}
.log-body{padding:8px 10px;display:flex;flex-direction:column;gap:6px;min-height:268px;}
.log-row{padding:11px 12px;border-radius:11px;background:rgba(255,255,255,.025);
  border:1px solid var(--line);}
.log-row-in{animation:slideIn .5s cubic-bezier(.22,1,.36,1);}
.log-row-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:5px;}
.log-time{font-family:'JetBrains Mono',monospace;font-size:12px;color:var(--muted-2);}
.log-tag{font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.05em;
  padding:2px 7px;border-radius:5px;}
.tag-booked{color:var(--booked);background:rgba(92,214,168,.12);}
.tag-recovered{color:var(--recovered);background:rgba(127,184,255,.12);}
.tag-lead{color:var(--lead);background:rgba(255,193,94,.12);}
.log-who{font-size:13px;font-weight:600;color:var(--ink);margin-bottom:2px;}
.log-msg{font-size:13px;color:var(--muted);line-height:1.4;}
.log-foot{display:flex;align-items:center;gap:8px;padding:13px 16px;border-top:1px solid var(--line);
  font-size:12.5px;color:var(--muted-2);font-style:italic;}
.log-foot svg{color:var(--amber);}

/* band stats */
.band{border-top:1px solid var(--line);border-bottom:1px solid var(--line);
  background:var(--night-2);padding:54px 0;}
.stat-row{display:grid;grid-template-columns:repeat(3,1fr);gap:40px;}
.stat-num{font-family:'Fraunces',serif;font-weight:600;font-size:42px;color:var(--amber);
  line-height:1;margin-bottom:12px;letter-spacing:-.02em;}
.stat p{font-size:15px;color:var(--muted);margin:0;}
.stat strong{color:var(--ink);}

/* sections */
.section{padding:84px 0;}
.section-alt{background:var(--night-2);border-top:1px solid var(--line);border-bottom:1px solid var(--line);}
.kicker{display:inline-block;font-size:12.5px;font-weight:700;letter-spacing:.09em;
  text-transform:uppercase;color:var(--amber);margin-bottom:16px;}
.kicker-amber{color:var(--amber);}
.h2{font-family:'Fraunces',serif;font-weight:600;font-size:38px;line-height:1.1;
  letter-spacing:-.02em;margin:0 0 14px;max-width:18em;}
.section-lede{font-size:17px;color:var(--muted);max-width:36em;margin:0 0 40px;}

/* pillars */
.pillars{display:grid;grid-template-columns:1fr 1fr;gap:22px;}
.pillar{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:30px;}
.pillar-lit{border-color:rgba(246,166,35,.35);
  box-shadow:0 0 0 1px rgba(246,166,35,.06),0 26px 60px -32px var(--amber-glow);}
.pillar-ico{width:46px;height:46px;border-radius:12px;display:flex;align-items:center;justify-content:center;
  background:rgba(255,255,255,.06);color:var(--ink);margin-bottom:18px;}
.pillar-ico-amber{background:var(--amber-glow);color:var(--amber);}
.pillar h3{font-family:'Fraunces',serif;font-weight:600;font-size:23px;margin:0 0 9px;}
.pillar p{color:var(--muted);font-size:15px;margin:0 0 18px;}
.ticks{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:9px;}
.ticks li{display:flex;align-items:flex-start;gap:9px;font-size:14.5px;color:var(--ink);}
.ticks svg{color:var(--amber);flex-shrink:0;margin-top:2px;}
.ticks-lg li{font-size:15.5px;margin-bottom:2px;}

/* steps */
.steps{display:grid;grid-template-columns:repeat(4,1fr);gap:18px;}
.step{background:var(--surface);border:1px solid var(--line);border-radius:15px;padding:26px 22px;position:relative;}
.step-n{font-family:'JetBrains Mono',monospace;font-size:13px;font-weight:700;color:var(--amber);
  letter-spacing:.06em;margin-bottom:18px;}
.step-ico{width:40px;height:40px;border-radius:10px;display:flex;align-items:center;justify-content:center;
  background:var(--amber-glow);color:var(--amber);margin-bottom:14px;}
.step h3{font-family:'Fraunces',serif;font-weight:600;font-size:19px;margin:0 0 7px;}
.step p{font-size:14px;color:var(--muted);margin:0;}

/* chips */
.chips{display:flex;flex-wrap:wrap;gap:11px;}
.chip{padding:10px 17px;border:1px solid var(--line-2);border-radius:999px;font-size:14.5px;
  color:var(--ink);background:var(--surface);transition:border-color .2s,color .2s;}
.chip:hover{border-color:var(--amber-soft);color:var(--amber-soft);}

/* audit */
.audit{padding:84px 0;background:
  radial-gradient(circle at 75% 25%,var(--amber-glow),transparent 55%),var(--night-2);
  border-top:1px solid var(--line);}
.audit-grid{display:grid;grid-template-columns:1fr 1fr;gap:52px;align-items:center;}
.audit-form{background:var(--surface);border:1px solid var(--line-2);border-radius:18px;
  padding:30px;box-shadow:0 30px 70px -30px rgba(0,0,0,.7);}
.form-title{font-family:'Fraunces',serif;font-weight:600;font-size:24px;margin:0 0 20px;}
.field{display:flex;flex-direction:column;gap:7px;margin-bottom:15px;}
.field>span{font-size:13px;font-weight:600;color:var(--muted);}
.field>span em{color:var(--muted-2);font-weight:400;}
.field input,.field select{background:var(--night-2);border:1px solid var(--line-2);border-radius:10px;
  padding:12px 13px;color:var(--ink);font-family:'Inter',sans-serif;font-size:15px;transition:border-color .2s;}
.field input::placeholder{color:var(--muted-2);}
.field input:focus,.field select:focus{outline:none;border-color:var(--amber);}
.field-row{display:grid;grid-template-columns:1fr 1fr;gap:13px;}
.err{display:flex;align-items:center;gap:7px;font-size:13.5px;color:#FF9B9B;margin-bottom:10px;}
.form-fine{text-align:center;font-size:12.5px;color:var(--muted-2);margin:13px 0 0;}
.sent{text-align:center;padding:24px 8px;}
.sent-ico{width:58px;height:58px;border-radius:50%;display:flex;align-items:center;justify-content:center;
  background:var(--amber-glow);color:var(--amber);margin:0 auto 18px;}
.sent h3{font-family:'Fraunces',serif;font-weight:600;font-size:25px;margin:0 0 9px;}
.sent p{color:var(--muted);font-size:15px;margin:0 0 20px;}

/* footer */
.foot{border-top:1px solid var(--line);padding:48px 0;background:var(--night);}
.foot-inner{display:flex;flex-direction:column;gap:16px;align-items:flex-start;}
.brand-foot{font-size:19px;}
.foot-tag{color:var(--muted);font-size:14.5px;margin:0;max-width:32em;}
.foot-links{display:flex;gap:22px;font-size:14px;color:var(--muted);}
.foot-links a:hover{color:var(--amber-soft);}
.foot-copy{font-size:13px;color:var(--muted-2);margin:0;}

/* reveal + anim */
.reveal{opacity:0;transform:translateY(20px);transition:opacity .7s ease,transform .7s cubic-bezier(.22,1,.36,1);}
.reveal-in{opacity:1;transform:none;}
@keyframes pulse{0%,100%{box-shadow:0 0 0 0 var(--amber-glow);}50%{box-shadow:0 0 0 6px rgba(246,166,35,0);}}
@keyframes slideIn{from{opacity:0;transform:translateY(-10px);}to{opacity:1;transform:none;}}

@media (max-width:920px){
  .hero-grid,.audit-grid{grid-template-columns:1fr;gap:40px;}
  .pillars{grid-template-columns:1fr;}
  .steps{grid-template-columns:1fr 1fr;}
  .stat-row{grid-template-columns:1fr;gap:26px;}
  .h1{font-size:48px;}
  .nav-links{display:none;}
}
@media (max-width:560px){
  .steps{grid-template-columns:1fr;}
  .field-row{grid-template-columns:1fr;}
  .h1{font-size:40px;}
  .h2{font-size:30px;}
}
@media (prefers-reduced-motion:reduce){
  .reveal{opacity:1;transform:none;transition:none;}
  .brand-dot,.log-pulse{animation:none;}
}
`;
