"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrowserSpeechBanner } from "@/components/BrowserSpeechBanner";
import { SummaryCard } from "@/components/SummaryCard";
import type { SessionStoragePayload } from "@/lib/types";

const SESSION_KEY = "voiceprep-session";

export default function SummaryPage() {
  const router = useRouter();
  const [payload, setPayload] = useState<SessionStoragePayload | null>(null);
  const [weakAreas, setWeakAreas] = useState<string[]>([]);
  const [loadingWeak, setLoadingWeak] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) {
      router.replace("/interview");
      return;
    }
    try {
      const parsed = JSON.parse(raw) as SessionStoragePayload;
      if (!parsed.rounds?.length) {
        router.replace("/interview");
        return;
      }
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage is not available during SSR
      setPayload(parsed);
    } catch {
      router.replace("/interview");
    }
  }, [router]);

  useEffect(() => {
    if (!payload?.rounds?.length) return;

    let cancelled = false;
    (async () => {
      setLoadingWeak(true);
      try {
        const res = await fetch("/api/session-summary", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rounds: payload.rounds }),
        });
        const data = await res.json();
        if (!cancelled && res.ok && Array.isArray(data.weakAreas)) {
          setWeakAreas(data.weakAreas);
        } else if (!cancelled) {
          setWeakAreas([
            "Review questions where your score was lowest and reread the model answers.",
          ]);
        }
      } catch {
        if (!cancelled) {
          setWeakAreas([
            "Could not load AI weak-area analysis. Review your per-question feedback.",
          ]);
        }
      } finally {
        if (!cancelled) setLoadingWeak(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [payload]);

  if (!payload) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-transparent text-gray-400">
        Loading summary...
      </div>
    );
  }

  const avg =
    payload.rounds.reduce((s, r) => s + r.evaluation.score, 0) /
    payload.rounds.length;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="min-h-screen"
    >
      <BrowserSpeechBanner />
      <div className="border-b border-white/5 px-4 py-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl justify-between gap-4">
          <Link
            href="/"
            className="button-secondary rounded-xl px-3 py-1.5 text-sm font-medium text-gray-400 hover:text-white"
          >
            Home
          </Link>
          <Link
            href="/interview"
            className="button-secondary rounded-xl px-3 py-1.5 text-sm font-medium text-indigo-300 hover:text-indigo-200"
          >
            New session
          </Link>
        </div>
      </div>
      <SummaryCard
        rounds={payload.rounds}
        overallAverage={avg}
        weakAreas={weakAreas}
        loadingWeakAreas={loadingWeak}
      />
    </motion.div>
  );
}