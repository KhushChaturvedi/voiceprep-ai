"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useState } from "react";
import type { SessionRound } from "@/lib/types";
import { ScoreMeter } from "./ScoreMeter";

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1, delayChildren: 0.08 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 26 },
  visible: {
    opacity: 1,
    y: 0,
  },
};

type Props = {
  rounds: SessionRound[];
  overallAverage: number;
  weakAreas: string[];
  loadingWeakAreas?: boolean;
};

export function SummaryCard({
  rounds,
  overallAverage,
  weakAreas,
  loadingWeakAreas,
}: Props) {
  const [copied, setCopied] = useState(false);

  const shareText = `VoicePrep AI - Session summary\nAverage score: ${overallAverage.toFixed(1)}/10\n${rounds
    .map(
      (r, i) =>
        `Q${i + 1}: ${r.evaluation.score}/10 - ${r.question.slice(0, 80)}${r.question.length > 80 ? "..." : ""}`
    )
    .join("\n")}`;

  const copyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="mx-auto w-full max-w-4xl space-y-8 px-4 py-10 sm:px-6"
    >
      <motion.header variants={cardVariants} className="space-y-2 text-center">
        <p className="text-sm font-medium text-indigo-300">Session complete</p>
        <h1 className="text-3xl font-semibold text-white sm:text-4xl md:text-5xl">
          Your interview summary
        </h1>
        <p className="text-gray-400">
          Five questions completed. Review scores and focus areas below.
        </p>
      </motion.header>

      <motion.div
        variants={cardVariants}
        transition={{ duration: 0.45 }}
        className="glass-card flex flex-col items-center gap-6 rounded-[1.75rem] p-8 sm:flex-row sm:justify-center"
      >
        <ScoreMeter score={overallAverage} size={148} stroke={10} label="Avg" />
        <div>
          <p className="text-sm font-medium text-gray-400">Overall average</p>
          <p className="text-3xl font-bold text-white">
            {overallAverage.toFixed(1)}
            <span className="text-lg font-medium text-gray-500">/10</span>
          </p>
        </div>
      </motion.div>

      <section className="space-y-3">
        <motion.h2
          variants={cardVariants}
          className="text-sm font-semibold uppercase tracking-wider text-gray-500"
        >
          Question breakdown
        </motion.h2>
        <motion.ul variants={containerVariants} className="space-y-3">
          {rounds.map((r, i) => (
            <motion.li
              key={i}
              variants={cardVariants}
              transition={{ duration: 0.45 }}
              className="glass-card rounded-[1.5rem] p-4 transition-all duration-300 hover:-translate-y-1 hover:border-white/15"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-indigo-300">
                  Question {i + 1}
                </span>
                <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-xs font-medium text-white">
                  {r.evaluation.score}/10
                </span>
              </div>
              <p className="text-sm leading-7 text-gray-400">{r.question}</p>
            </motion.li>
          ))}
        </motion.ul>
      </section>

      <motion.section
        variants={cardVariants}
        transition={{ duration: 0.45 }}
        className="glass-card rounded-[1.75rem] p-6"
      >
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-500">
          Weak areas (AI)
        </h2>
        {loadingWeakAreas ? (
          <div className="space-y-2 animate-pulse">
            <div className="h-3 w-full rounded bg-white/10" />
            <div className="h-3 w-5/6 rounded bg-white/10" />
            <div className="h-3 w-2/3 rounded bg-white/10" />
          </div>
        ) : (
          <ul className="list-inside list-disc space-y-2 text-sm text-gray-300">
            {weakAreas.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        )}
      </motion.section>

      <motion.div
        variants={cardVariants}
        transition={{ duration: 0.45 }}
        className="flex flex-col gap-3 sm:flex-row sm:justify-center"
      >
        <Link
          href="/interview"
          className="button-premium inline-flex items-center justify-center rounded-2xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-400"
        >
          Start New Session
        </Link>
        <button
          type="button"
          onClick={copyShare}
          className="button-secondary inline-flex items-center justify-center rounded-2xl border border-white/15 px-6 py-3 text-sm font-medium text-gray-200 hover:border-white/25 hover:bg-white/5"
        >
          {copied ? "Copied!" : "Share score"}
        </button>
      </motion.div>
    </motion.div>
  );
}