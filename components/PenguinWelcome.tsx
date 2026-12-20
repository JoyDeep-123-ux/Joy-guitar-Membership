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
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/penguin.jpg" alt="Cute penguin saying hii" style={{ width: 230, height: 300, objectFit: "cover", borderRadius: 20, animation: "penguinBounce 1.1s ease-in-out infinite" }} />
        <div style={{ display: "inline-block", background: "#fff", border: "2px solid #14213d", borderRadius: 18, padding: "6px 16px", fontWeight: 700, color: "#14213d", fontSize: 20, marginBottom: 4 }}>Hii! 👋</div>
        <h2 style={{ margin: "6px 0 4px", color: "#14213d" }}>Welcome to your class! 🎸</h2>
        <p style={{ margin: "0 0 16px", color: "#555" }}>Joy&apos;s Guitar Lessons is happy to see you.</p>
        <button type="button" className="btn" onClick={() => setShow(false)}>Start learning ▶</button>
      </div>
    </div>
  );
}
