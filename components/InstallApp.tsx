"use client";

import { useEffect, useState } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export default function InstallApp() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [showIosSteps, setShowIosSteps] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    setInstalled(standalone);
    setIsIos(/iphone|ipad|ipod/i.test(window.navigator.userAgent));
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed || (!promptEvent && !isIos)) return null;

  return (
    <div className="notice" style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
      <strong>📱 Install Joy&apos;s Guitar app</strong>
      <span>Same lessons and login, one tap from your home screen.</span>
      {promptEvent ? (
        <button
          className="btn small"
          type="button"
          onClick={async () => {
            await promptEvent.prompt();
            const choice = await promptEvent.userChoice;
            if (choice.outcome === "accepted") setInstalled(true);
            setPromptEvent(null);
          }}
        >
          Install app
        </button>
      ) : (
        <button className="btn small" type="button" onClick={() => setShowIosSteps((v) => !v)}>
          How to install
        </button>
      )}
      {showIosSteps && (
        <span>
          On iPhone, first open this link in <strong>Safari</strong> (the Share
          button does not show inside WhatsApp/Instagram).{" "}
          <button
            className="btn small secondary"
            type="button"
            onClick={() => navigator.clipboard?.writeText(window.location.origin)}
          >
            Copy link
          </button>{" "}
          Paste it in Safari, then tap Share ⬆️ at the bottom → scroll down →
          “Add to Home Screen” → Add. The name will show Joy&apos;s Guitar Class.
        </span>
      )}
    </div>
  );
}
