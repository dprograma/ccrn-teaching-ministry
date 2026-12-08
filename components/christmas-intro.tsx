"use client";

import { useEffect, useState } from "react";

// Seasonal homepage intro — stops appearing after this date, reverting to a
// plain homepage with no code changes needed. Chosen as Epiphany (the parish
// is Catholic Church of Epiphany), the traditional close of the Christmas
// season — ask if a different cutoff is wanted.
const EXPIRES_AFTER = new Date("2027-01-06T00:00:00");
const SESSION_KEY = "xmas-intro-seen-2026";

type Stage = "hidden" | "box" | "burst" | "card" | "done";

const CONFETTI = [
  { dx: 180, dy: -40, rot: 210, color: "#A4242C", delay: 0 },
  { dx: 140, dy: -160, rot: -140, color: "#C9A14A", delay: 0.04 },
  { dx: 60, dy: -230, rot: 300, color: "#2F6B4F", delay: 0.02 },
  { dx: -40, dy: -250, rot: -220, color: "#FFFFFF", delay: 0.08 },
  { dx: -140, dy: -200, rot: 180, color: "#A4242C", delay: 0.05 },
  { dx: -200, dy: -80, rot: -260, color: "#2F6B4F", delay: 0.1 },
  { dx: -210, dy: 40, rot: 150, color: "#C9A14A", delay: 0.06 },
  { dx: -160, dy: 150, rot: -190, color: "#FFFFFF", delay: 0.12 },
  { dx: -60, dy: 210, rot: 240, color: "#A4242C", delay: 0.03 },
  { dx: 50, dy: 220, rot: -300, color: "#2F6B4F", delay: 0.09 },
  { dx: 160, dy: 160, rot: 200, color: "#C9A14A", delay: 0.01 },
  { dx: 210, dy: 50, rot: -170, color: "#FFFFFF", delay: 0.11 },
  { dx: 230, dy: -120, rot: 260, color: "#A4242C", delay: 0.07 },
  { dx: -100, dy: -300, rot: -240, color: "#C9A14A", delay: 0.14 },
  { dx: 100, dy: 280, rot: 220, color: "#2F6B4F", delay: 0.13 },
  { dx: -230, dy: -40, rot: -200, color: "#FFFFFF", delay: 0.15 },
];

const BALLOONS = [
  { bx: -150, sway: -12, rise: -430, delay: 0.15, color: "#A4242C" },
  { bx: -60, sway: 5, rise: -433, delay: 0.27, color: "#2F6B4F" },
  { bx: 70, sway: 1, rise: -428, delay: 0.39, color: "#C9A14A" },
  { bx: 150, sway: -8, rise: -433, delay: 0.51, color: "#A4242C" },
];

function GiftBox({ bursting }: { bursting: boolean }) {
  return (
    <div className="xmas-gift">
      <div className="xmas-flap xmas-left" />
      <div className="xmas-flap xmas-right" />
      <div className="xmas-box-body" />
      <div className="xmas-lid-wrap">
        <div className="xmas-lid-top" />
        <svg className="xmas-bow" viewBox="0 0 60 40" fill="none">
          <ellipse cx="18" cy="16" rx="16" ry="11" fill="var(--goldl)" stroke="#8C6A24" strokeWidth="1.5" transform="rotate(-18 18 16)" />
          <ellipse cx="42" cy="16" rx="16" ry="11" fill="var(--goldl)" stroke="#8C6A24" strokeWidth="1.5" transform="rotate(18 42 16)" />
          <rect x="24" y="10" width="12" height="14" rx="3" fill="#8C6A24" />
        </svg>
      </div>
      {bursting && (
        <>
          {CONFETTI.map((c, i) => (
            <div
              key={i}
              className="xmas-confetti-piece"
              style={
                {
                  "--dx": `${c.dx}px`,
                  "--dy": `${c.dy}px`,
                  "--rot": `${c.rot}deg`,
                  background: c.color,
                  animationDelay: `${c.delay}s`,
                } as React.CSSProperties
              }
            />
          ))}
          {BALLOONS.map((b, i) => (
            <div
              key={i}
              className="xmas-balloon"
              style={
                {
                  "--bx": `${b.bx}px`,
                  "--sway": `${b.sway}px`,
                  "--rise": `${b.rise}px`,
                  animationDelay: `${b.delay}s`,
                } as React.CSSProperties
              }
            >
              <svg width="46" height="90" viewBox="0 0 46 90" fill="none">
                <ellipse cx="23" cy="28" rx="22" ry="27" fill={b.color} />
                <ellipse cx="15" cy="18" rx="6" ry="9" fill="rgba(255,255,255,.35)" />
                <path d="M18 54l5 6 5-6" fill={b.color} />
                <path d="M23 60 L20 90 M23 60 L26 90" stroke="#8C6A24" strokeWidth="1.2" />
              </svg>
            </div>
          ))}
          <Hamper side="left" ribbon="#C9A14A" delay="0s" />
          <Hamper side="right" ribbon="#2F6B4F" delay=".65s" />
        </>
      )}
    </div>
  );
}

function Hamper({ side, ribbon, delay }: { side: "left" | "right"; ribbon: string; delay: string }) {
  return (
    <div
      className="xmas-hamper"
      style={{ [side]: "calc(50% + 50px)", animationDelay: delay } as React.CSSProperties}
    >
      <svg width="88" height="80" viewBox="0 0 110 100" fill="none">
        <path d="M12 46h86l-8 46a8 8 0 0 1-8 7H28a8 8 0 0 1-8-7z" fill="#B9834B" />
        <path d="M6 46c0-10 10-16 23-16h52c13 0 23 6 23 16" stroke="#8C5E33" strokeWidth="4" fill="none" />
        <path d="M30 46V22a25 14 0 0 1 50 0v24" stroke="#8C5E33" strokeWidth="4" fill="none" />
        <rect x="40" y="2" width="30" height="18" rx="4" fill={ribbon} />
        <path d="M42 2l13 10 13-10" stroke="#5e4522" strokeWidth="2" fill="none" />
        <circle cx="40" cy="60" r="9" fill="#A4242C" />
        <circle cx="58" cy="54" r="10" fill="#2F6B4F" />
        <circle cx="76" cy="60" r="8" fill="#C9A14A" />
      </svg>
    </div>
  );
}

export function ChristmasIntro() {
  const [stage, setStage] = useState<Stage>("hidden");

  useEffect(() => {
    if (new Date() >= EXPIRES_AFTER) return;
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem(SESSION_KEY)) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.body.style.overflow = "hidden";

    if (prefersReduced) {
      const t0 = setTimeout(() => setStage("card"), 0);
      return () => {
        clearTimeout(t0);
        document.body.style.overflow = "";
      };
    }

    const t0 = setTimeout(() => setStage("box"), 0);
    const t1 = setTimeout(() => setStage("burst"), 1100);
    const t2 = setTimeout(() => setStage("card"), 3400);
    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
      document.body.style.overflow = "";
    };
  }, []);

  function finish() {
    sessionStorage.setItem(SESSION_KEY, "1");
    document.body.style.overflow = "";
    setStage("done");
  }

  if (stage === "hidden" || stage === "done") return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center overflow-hidden px-4"
      style={{ background: "radial-gradient(circle at 50% 38%, #22406B 0%, #13294B 60%, #0b1830 100%)" }}
      role="dialog"
      aria-modal="true"
      aria-label="A Christmas welcome"
    >
      {stage !== "card" && (
        <button
          onClick={finish}
          className="absolute top-5 right-5 text-[13px] font-semibold text-white/70 hover:text-white underline underline-offset-2"
        >
          Skip intro
        </button>
      )}

      {(stage === "box" || stage === "burst") && (
        <div className={stage === "box" ? "xmas-idle" : "xmas-burst"}>
          <GiftBox bursting={stage === "burst"} />
        </div>
      )}

      {stage === "card" && (
        <div className="relative max-w-sm w-full bg-card text-ink rounded-2xl border border-line p-8 text-center xmas-card-in">
          <svg className="w-14 h-14 mx-auto mb-3.5 text-navy" viewBox="0 0 64 64" fill="none">
            <g opacity=".55" stroke="#C9A14A" strokeWidth="1.3" strokeLinecap="round">
              <path d="M32 4v8M14 11l4 7M50 11l-4 7M6 24l7 4M58 24l-7 4" />
            </g>
            <path d="M32 9v17M25.5 15h13" stroke="#C9A14A" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M8 48c7-4.4 14-4.4 24 0 10-4.4 17-4.4 24 0" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
            <path d="M8 48V33c7-4.4 14-4.4 24 0 10-4.4 17-4.4 24 0v15" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
            <path d="M32 33v15" stroke="#C9A14A" strokeWidth="2" strokeLinecap="round" />
            <path d="M14 38h12M38 38h12M16 43h10M40 43h10" stroke="#C9A14A" strokeWidth="1.1" strokeLinecap="round" opacity=".65" />
          </svg>
          <div className="text-[11px] tracking-[0.22em] uppercase text-gold font-bold">
            A Christmas Gift, With Love
          </div>
          <h2 className="font-display text-2xl font-semibold mt-2.5 mb-3 leading-snug">
            Merry Christmas from the Teaching Ministry!
          </h2>
          <p className="font-serif italic text-[15px] text-muted leading-relaxed mb-6">
            With joy, we open our newly renewed home online — a gift to the whole parish family
            this Christmas season.
          </p>
          <button
            onClick={finish}
            className="px-7 py-3.5 rounded-full bg-navy text-white font-semibold text-[15px]"
          >
            Enter the website
          </button>
          <div className="font-serif italic text-[12px] text-muted mt-4">Otito dịrị Jesu</div>
        </div>
      )}
    </div>
  );
}
