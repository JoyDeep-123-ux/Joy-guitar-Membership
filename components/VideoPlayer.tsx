"use client";

import { useEffect, useState } from "react";

const POSITIONS = [
  { top: "6%", left: "4%" },
  { top: "6%", right: "4%" },
  { bottom: "14%", left: "4%" },
  { bottom: "14%", right: "4%" },
  { top: "42%", left: "34%" },
] as const;

/**
 * Lesson video with a moving watermark showing the student's email.
 * Screen recording cannot be blocked on the web, but any recording will
 * carry the student's identity, which deters sharing.
 */
export default function VideoPlayer({ src, email }: { src: string; email: string }) {
  const [pos, setPos] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setPos((p) => (p + 1) % POSITIONS.length), 7000);
    return () => clearInterval(t);
  }, []);
  return (
    <div style={{ position: "relative" }}>
      <video
        controls
        controlsList="nodownload"
        disablePictureInPicture
        playsInline
        preload="metadata"
        src={src}
        style={{ width: "100%", display: "block" }}
      />
      {pos % 2 === 0 ? (
      <div
        aria-hidden
        style={{
          position: "absolute",
          ...POSITIONS[pos],
          color: "rgba(255,255,255,0.55)",
          background: "rgba(0,0,0,0.25)",
          padding: "2px 8px",
          borderRadius: 6,
          fontSize: 13,
          pointerEvents: "none",
          userSelect: "none",
          transition: "all 1s ease",
          zIndex: 2,
        }}
      >
        {email}
      </div>
      ) : (
      <div
        aria-hidden
        style={{
          position: "absolute",
          ...POSITIONS[pos],
          color: "rgba(255,215,130,0.75)",
          background: "rgba(0,0,0,0.25)",
          padding: "2px 8px",
          borderRadius: 6,
          fontSize: 13,
          fontWeight: 600,
          pointerEvents: "none",
          userSelect: "none",
          transition: "all 1s ease",
          zIndex: 2,
        }}
      >
        🎸 Joy&apos;s Guitar Lessons
      </div>
      )}
    </div>
  );
}
