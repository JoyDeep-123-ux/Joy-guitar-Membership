import Link from "next/link";

export const metadata = {
  title: "Joy Admin App",
  manifest: "/admin-manifest.webmanifest",
};

export default function AdminAppPage() {
  return (
    <>
      <h1>📱 Joy Admin App</h1>
      <p className="muted">
        Install this page as an app on your phone. It will open your Admin page
        directly, so you can approve students fast.
      </p>
      <section className="card">
        <h2>iPhone</h2>
        <ol>
          <li>Tap the <strong>Share</strong> button in Safari.</li>
          <li>Tap <strong>Add to Home Screen</strong>.</li>
          <li>Name it <strong>Joy Admin</strong> and tap Add.</li>
        </ol>
        <h2>Android</h2>
        <ol>
          <li>Tap <strong>Install app</strong> if it shows, or the ⋮ menu.</li>
          <li>Tap <strong>Add to Home screen</strong>.</li>
        </ol>
        <p>
          <Link className="btn" href="/admin">Open Admin now</Link>
        </p>
        <p className="muted">Log in with hemantguwala@gmail.com. Only your admin account can open it.</p>
      </section>
    </>
  );
}
