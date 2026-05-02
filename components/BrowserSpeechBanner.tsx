"use client";

import { useEffect, useState } from "react";

function hasSpeechRecognition(): boolean {
  if (typeof window === "undefined") return true;
  const w = window as Window & {
    SpeechRecognition?: unknown;
    webkitSpeechRecognition?: unknown;
  };
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function BrowserSpeechBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // SpeechRecognition is only knowable after mount; avoid SSR false positives.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only API gate
    setShow(!hasSpeechRecognition());
  }, []);

  if (!show) return null;

  return (
    <div
      role="status"
      className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-3 text-center text-sm text-amber-100"
    >
      Voice input works best in{" "}
      <span className="font-semibold text-white">Chrome</span> or{" "}
      <span className="font-semibold text-white">Edge</span>. In Firefox,
      speech recognition may be unavailable — you can still type your answers.
    </div>
  );
}
