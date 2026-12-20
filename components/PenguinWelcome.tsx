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
        background: "rgba(10,15,35,0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <style>{`
        @keyframes penguinWave{0%,100%{transform:rotate(-4deg) translateY(0)}50%{transform:rotate(4deg) translateY(-12px)}}
        @keyframes penguinPop{from{transform:scale(.6);opacity:0}to{transform:scale(1);opacity:1}}
        @keyframes bubbleBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
      `}</style>
      <div style={{ textAlign: "center", animation: "penguinPop .45s ease" }}>
        <div
          style={{
            display: "inline-block",
            background: "#fff",
            borderRadius: 22,
            padding: "10px 22px",
            fontWeight: 800,
            color: "#14213d",
            fontSize: 24,
            boxShadow: "0 10px 30px rgba(0,0,0,.25)",
            animation: "bubbleBob 1s ease-in-out infinite",
          }}
        >
          Hii! 👋 Welcome to your class! 🎸
        </div>
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/penguin.webp"
            alt="Cute penguin waving hii"
            style={{
              width: 260,
              maxWidth: "75vw",
              animation: "penguinWave 0.9s ease-in-out infinite",
              transformOrigin: "50% 90%",
              filter: "drop-shadow(0 18px 24px rgba(0,0,0,.35))",
            }}
          />
        </div>
        <button type="button" className="btn" onClick={() => setShow(false)}>Start learning ▶</button>
      </div>
    </div>
  );
}
