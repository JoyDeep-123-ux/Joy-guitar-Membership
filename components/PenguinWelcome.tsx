"use client";

import { useEffect, useState } from "react";

export default function PenguinWelcome() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(true);
    const t = setTimeout(() => setShow(false), 8000);
    return () => clearTimeout(t);
  }, []);
  if (!show) return null;
  return (
    <div
      onClick={() => setShow(false)}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "rgba(10,15,35,0.55)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <style>{`
        @keyframes penguinBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
        @keyframes penguinPop{from{transform:scale(.6);opacity:0}to{transform:scale(1);opacity:1}}
        @keyframes waveHand{0%,100%{transform:rotate(0deg)}25%{transform:rotate(-38deg)}75%{transform:rotate(18deg)}}
        @keyframes blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.08)}}
        .penguin-body{animation:penguinBounce 1.1s ease-in-out infinite;transform-origin:50% 90%}
        .penguin-arm{animation:waveHand .7s ease-in-out infinite;transform-origin:168px 118px}
        .penguin-eye{animation:blink 3s infinite;transform-origin:center;transform-box:fill-box}
      `}</style>
      <div
        style={{
          background: "linear-gradient(180deg,#fff8ec,#ffffff)",
          borderRadius: 28,
          padding: "22px 24px",
          textAlign: "center",
          maxWidth: 360,
          width: "100%",
          animation: "penguinPop .45s ease",
          boxShadow: "0 20px 60px rgba(0,0,0,.35)",
        }}
      >
        <svg viewBox="0 0 220 240" width="210" height="230" role="img" aria-label="Cute penguin waving hello" className="penguin-body">
          {/* feet */}
          <ellipse cx="78" cy="226" rx="26" ry="10" fill="#f59e0b" />
          <ellipse cx="142" cy="226" rx="26" ry="10" fill="#f59e0b" />
          {/* left flipper */}
          <ellipse cx="34" cy="150" rx="16" ry="44" fill="#1f2a44" transform="rotate(18 34 150)" />
          {/* body */}
          <ellipse cx="110" cy="138" rx="72" ry="88" fill="#1f2a44" />
          {/* belly */}
          <ellipse cx="110" cy="156" rx="50" ry="64" fill="#ffffff" />
          {/* waving right arm / flipper */}
          <g className="penguin-arm">
            <ellipse cx="186" cy="86" rx="15" ry="46" fill="#1f2a44" transform="rotate(-32 186 86)" />
          </g>
          {/* face */}
          <ellipse cx="110" cy="74" rx="48" ry="42" fill="#ffffff" />
          {/* cheeks */}
          <circle cx="74" cy="92" r="11" fill="#ffb6c9" opacity="0.9" />
          <circle cx="146" cy="92" r="11" fill="#ffb6c9" opacity="0.9" />
          {/* eyes */}
          <g className="penguin-eye">
            <circle cx="90" cy="72" r="8" fill="#14213d" />
            <circle cx="93" cy="69" r="2.6" fill="#fff" />
          </g>
          <g className="penguin-eye">
            <circle cx="130" cy="72" r="8" fill="#14213d" />
            <circle cx="133" cy="69" r="2.6" fill="#fff" />
          </g>
          {/* beak */}
          <path d="M98 86 Q110 78 122 86 Q110 102 98 86Z" fill="#f59e0b" />
          {/* bow tie */}
          <path d="M110 122 L88 110 L88 134 Z" fill="#e63946" />
          <path d="M110 122 L132 110 L132 134 Z" fill="#e63946" />
          <circle cx="110" cy="122" r="6" fill="#b91c1c" />
          {/* tiny guitar */}
          <g transform="rotate(-24 72 178)">
            <ellipse cx="72" cy="186" rx="24" ry="19" fill="#b45309" />
            <ellipse cx="82" cy="172" rx="16" ry="13" fill="#d97706" />
            <circle cx="76" cy="180" r="7" fill="#451a03" />
            <rect x="88" y="150" width="34" height="7" rx="3" fill="#78350f" transform="rotate(-28 88 150)" />
          </g>
        </svg>
        <div style={{ display: "inline-block", background: "#fff", border: "2px solid #14213d", borderRadius: 18, padding: "6px 16px", fontWeight: 700, color: "#14213d", fontSize: 20, marginBottom: 4 }}>Hyy! 👋</div>
        <h2 style={{ margin: "6px 0 4px", color: "#14213d" }}>Welcome to your class! 🎸</h2>
        <p style={{ margin: "0 0 16px", color: "#555" }}>Joy&apos;s Guitar Lessons is happy to see you.</p>
        <button type="button" className="btn" onClick={() => setShow(false)}>Start learning ▶</button>
      </div>
    </div>
  );
}
