"use client";

import { motion } from "framer-motion";
import { useMemo, type ReactNode } from "react";
import type { Evaluation } from "@/lib/types";
import { scoreHueClass } from "./ScoreMeter";

function highlightFillers(text: string, fillers: string[]) {
  if (!text.trim()) return text;
  const lowerSet = new Set(fillers.map((f) => f.toLowerCase()));
  if (lowerSet.size === 0) {
    return text;
  }
  const parts: ReactNode[] = [];
  let last = 0;
  let key = 0;
  const re = new RegExp(
    `\\b(${Array.from(lowerSet)
      .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("|")})\\b`,
    "gi"
  );
  for (const m of text.matchAll(re)) {
    const index = m.index ?? 0;
    if (index > last) {
      parts.push(text.slice(last, index));
    }
    parts.push(
      <mark
        key={key++}
        className="rounded bg-amber-500/25 px-0.5 text-amber-200"
      >
        {m[0]}
      </mark>
    );
    last = index + m[0].length;
  }
  if (last < text.length) {
    parts.push(text.slice(last));
  }
  return parts.length ? parts : text;
}

type Props = {
  evaluation: Evaluation;
  transcript: string;
  onNext: () => void;
  onRetry: () => void;
  isLastQuestion: boolean;
};

export function FeedbackCard({
  evaluation,
  transcript,
  onNext,
  onRetry,
  isLastQuestion,
}: Props) {
  const toneBadge =
    evaluation.tone === "Confident"
      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
      : evaluation.tone === "Nervous"
        ? "border-amber-500/40 bg-amber-500/10 text-amber-200"
        : "border-white/15 bg-white/5 text-gray-300";

  const fillerCount = evaluation.fillerWords?.length ?? 0;

  const highlightedTranscript = useMemo(
    () => highlightFillers(transcript, evaluation.fillerWords ?? []),
    [transcript, evaluation.fillerWords]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 80 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 180, damping: 20 }}
      className="glass-card mx-auto w-full max-w-3xl rounded-[1.75rem] p-4 sm:p-6"
    >
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Score / 10
            </p>
            <p
              className={`text-5xl font-bold tabular-nums ${scoreHueClass(evaluation.score)}`}
            >
              {evaluation.score}
            </p>
            <p className="mt-1 text-sm text-gray-400">
              Filler words detected: <span className="text-white">{fillerCount}</span>
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${toneBadge}`}
            >
              Tone: {evaluation.tone}
            </span>
          </div>
        </div>

        {transcript.trim() ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">
              Your answer
            </p>
            <p className="text-sm leading-relaxed text-gray-300">
              {highlightedTranscript}
            </p>
          </div>
        ) : null}

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-emerald-400">
              What was good
            </h3>
            <ul className="list-inside list-disc space-y-1 text-sm text-gray-300">
              {(evaluation.goodPoints ?? []).map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-red-500/25 bg-red-500/5 p-4">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-red-400">
              What was missing
            </h3>
            <ul className="list-inside list-disc space-y-1 text-sm text-gray-300">
              {(evaluation.missingPoints ?? []).map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-indigo-500/25 bg-indigo-500/5 p-4">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-indigo-300">
              Model answer
            </h3>
            <p className="text-sm leading-relaxed text-gray-300">
              {evaluation.modelAnswer}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onRetry}
            className="button-secondary rounded-2xl border border-white/15 px-5 py-2.5 text-sm font-medium text-gray-200 hover:border-white/25 hover:bg-white/5"
          >
            Retry
          </button>
          <button
            type="button"
            onClick={onNext}
            className="button-premium rounded-2xl bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-400"
          >
            {isLastQuestion ? "View summary" : "Next question"}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
