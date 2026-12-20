import Link from "next/link";

export default function LicencePage() {
  return (
    <>
      <h1>Licence</h1>
      <p className="muted">Joy&apos;s Guitar Lessons · Last updated: 20 December 2026</p>

      <h2>Course content licence</h2>
      <ul>
        <li>All 30 lesson videos, notes, images and course material belong to Joy&apos;s Guitar Lessons.</li>
        <li>Your membership gives you a personal licence to watch the lessons online during your membership month.</li>
        <li>You may not download, copy, record, sell, share or upload the lessons anywhere.</li>
        <li>Teachers and schools need written permission from Joy to use this course for their students.</li>
      </ul>

      <h2>Music and practice</h2>
      <p>
        Songs and exercises taught are for your personal learning and practice.
        If you perform or upload your playing publicly, follow the rules of that
        platform and the original song owners.
      </p>

      <h2>Permission requests</h2>
      <p>
        For permission or licence questions, message Joy on WhatsApp 9394906834 or
        visit the <Link href="/help">24 Hours Help Centre</Link>. See also our{" "}
        <Link href="/policy">Policies</Link>.
      </p>
    </>
  );
}
