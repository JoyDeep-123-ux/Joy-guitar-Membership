"use client";

import { useRef } from "react";
import Link from "next/link";

export type SlideLesson = { id: number; title: string; topic: string };

const GROUPS = [
  { code: "L1", name: "Level 1 (L1) — Beginner", range: "Lessons 1–10", min: 1, max: 10 },
  { code: "L2", name: "Level 2 (L2) — Growing Player", range: "Lessons 11–20", min: 11, max: 20 },
  { code: "L3", name: "Level 3 (L3) — Intermediate", range: "Lessons 21–30", min: 21, max: 30 },
];

export default function LevelSlides({ lessons, active }: { lessons: SlideLesson[]; active: boolean }) {
  const refs = useRef<(HTMLElement | null)[]>([]);
  const go = (i: number) => refs.current[i]?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
  return (
    <div>
      <p>
        {GROUPS.map((g, i) => (
          <span key={g.code}>
            <button type="button" className={`btn small ${i === 0 ? "" : "secondary"}`} onClick={() => go(i)}>
              🎸 {g.code} · {g.range}
            </button>{" "}
          </span>
        ))}
      </p>
      <div
        style={{
          display: "flex",
          overflowX: "auto",
          scrollSnapType: "x mandatory",
          gap: 16,
          paddingBottom: 12,
          WebkitOverflowScrolling: "touch",
        }}
      >
        {GROUPS.map((g, i) => (
          <section
            key={g.code}
            id={g.code.toLowerCase()}
            ref={(el) => { refs.current[i] = el; }}
            style={{ minWidth: "100%", scrollSnapAlign: "start" }}
          >
            <h2>🎸 {g.name}</h2>
            <p className="muted">{g.range} · 10 lessons · 10 minutes each · swipe for next level →</p>
            <div className="grid">
              {lessons.filter((l) => l.id >= g.min && l.id <= g.max).map((lesson) => (
                <article className={`card ${active ? "" : "locked"}`} key={lesson.id}>
                  <span className="badge">{g.code} · Lesson {lesson.id}</span>
                  <h3>{lesson.title}</h3>
                  <p className="muted">{lesson.topic}</p>
                  {active ? (
                    <Link className="btn small" href={`/lessons/${lesson.id}`}>▶ Watch (10 min)</Link>
                  ) : (
                    <Link className="btn small secondary" href="/join">🔒 Locked — join to watch</Link>
                  )}
                </article>
              ))}
            </div>
            <p>
              {i > 0 && <button type="button" className="btn small secondary" onClick={() => go(i - 1)}>← {GROUPS[i - 1].code}</button>}{" "}
              {i < 2 && <button type="button" className="btn small" onClick={() => go(i + 1)}>{GROUPS[i + 1].code} →</button>}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}
