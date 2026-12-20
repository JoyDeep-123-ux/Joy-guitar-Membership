"use client";

import { useEffect, useState } from "react";

export default function PenguinWelcome() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(true);
    const t = setTimeout(() => setShow(false), 6000);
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
      <style>{`@keyframes penguinBounce{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-18px) rotate(3deg)}} @keyframes penguinPop{from{transform:scale(.6);opacity:0}to{transform:scale(1);opacity:1}}`}</style>
      <div
        style={{
          background: "#fff",
          borderRadius: 24,
          padding: "28px 24px",
          textAlign: "center",
          maxWidth: 340,
          width: "100%",
          animation: "penguinPop .45s ease",
          boxShadow: "0 20px 60px rgba(0,0,0,.35)",
        }}
      >
        <div style={{ fontSize: 96, lineHeight: 1.1, animation: "penguinBounce 1s ease-in-out infinite" }}>🐧</div>
        <h2 style={{ margin: "10px 0 4px", color: "#14213d" }}>Welcome to your class! 🎸</h2>
        <p style={{ margin: "0 0 16px", color: "#555" }}>Joy&apos;s Guitar Lessons is happy to see you.</p>
        <button type="button" className="btn" onClick={() => setShow(false)}>Start learning ▶</button>
      </div>
    </div>
  );
}
