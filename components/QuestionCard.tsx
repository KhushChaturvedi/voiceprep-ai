"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import type { InterviewType } from "@/lib/types";

function AnswerTimer({
  questionText,
  isLoading,
}: {
  questionText: string;
  isLoading?: boolean;
}) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!questionText || isLoading) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [questionText, isLoading]);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return <span className="tabular-nums">{mm}:{ss}</span>;
}

type Props = {
  questionNumber: number;
  totalQuestions: number;
  questionText: string;
  category: InterviewType;
  isLoading?: boolean;
};

export function QuestionCard({
  questionNumber,
  totalQuestions,
  questionText,
  category,
  isLoading,
}: Props) {
  const timerKey = isLoading
    ? `loading-${questionNumber}`
    : questionText || `empty-${questionNumber}`;

  return (
    <motion.div
      layout
      className="glass-card rounded-[1.75rem] p-6 sm:p-8"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-indigo-300">
          {category}
        </span>
        <div className="flex items-center gap-3 text-sm text-gray-400">
          <span className="tabular-nums text-white/90">
            Q{questionNumber}/{totalQuestions}
          </span>
          <span className="h-1 w-1 rounded-full bg-white/20" aria-hidden />
          <AnswerTimer
            key={timerKey}
            questionText={isLoading ? "" : questionText}
            isLoading={isLoading}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-3"
            aria-busy="true"
          >
            <div className="h-4 w-3/4 rounded bg-white/10" />
            <div className="h-4 w-full rounded bg-white/10" />
            <div className="h-4 w-5/6 rounded bg-white/10" />
          </motion.div>
        ) : (
          <motion.p
            key={questionText}
            initial={{ opacity: 0, x: 46 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ duration: 0.48, ease: "easeOut" }}
            className="text-lg font-medium leading-relaxed text-white sm:text-2xl"
          >
            {questionText}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
