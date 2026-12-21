import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import InstallApp from "@/components/InstallApp";
import "./globals.css";

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0d4f4a" };

export const metadata: Metadata = {
  title: "Joy's Guitar Lessons",
  description:
    "Beginner-to-intermediate guitar lessons in Hindi. 30 lessons, 10 minutes each. Membership ₹199/month.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Joy's Guitar Class", statusBarStyle: "default" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = isSupabaseConfigured ? await getCurrentUser() : null;
  return (
    <html lang="en">
      <body>
        <header className="site">
          <div className="wrap">
            <Link href="/"><strong>🎸 Joy&apos;s Guitar Lessons</strong></Link>
            <nav>
              <Link href="/lessons">Lessons</Link>
              <Link href="/join">Join ₹199/month</Link>
              <Link href="/help">24h Help</Link>
              <Link href="/refund">Refund</Link>
              {user ? (
                <>
                  <Link href="/dashboard">My membership</Link>
                  <Link href="/admin">Admin</Link>
                  <form action="/auth/signout" method="post">
                    <button className="btn small secondary" type="submit">Log out</button>
                  </form>
                </>
              ) : (
                <>
                  <Link href="/login">Log in</Link>
                  <Link href="/signup">Sign up</Link>
                </>
              )}
            </nav>
          </div>
        </header>
        <main className="wrap">
          <InstallApp />
          {!isSupabaseConfigured && (
            <div className="notice">
              <strong>Setup needed:</strong> add the Supabase keys from <code>.env.example</code> to
              switch on student logins, approvals and the video lock. See the README.
            </div>
          )}
          {children}
        </main>
        <footer>
          <div className="wrap">Joy&apos;s Guitar Lessons · Beginner to Intermediate · 30 lessons · 10 minutes each · <Link href="/help">24 Hours Help Centre</Link> · <Link href="/refund">Refund</Link> · <Link href="/policy">Policies</Link> · <Link href="/licence">Licence</Link></div>
        </footer>
      </body>
    </html>
  );
}
