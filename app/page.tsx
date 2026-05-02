"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const heroWords = ["Ace", "Your", "Next", "Interview"];
const features = [
  {
    title: "Voice recognition",
    body: "Answer naturally with your voice using the Web Speech API with instant live transcription.",
  },
  {
    title: "AI evaluation",
    body: "Gemini reviews each answer for clarity, confidence, completeness, and structure.",
  },
  {
    title: "Instant feedback",
    body: "Get a score, filler-word analysis, missing points, and a polished model answer in seconds.",
  },
];

export default function Home() {
  return (
    <div className="relative min-h-screen">
      <main className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 pb-20 pt-16 sm:px-8 sm:pt-24">
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="glass-card shimmer-border relative overflow-hidden rounded-[2rem] px-6 py-18 text-center sm:px-12 sm:py-24"
        >
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.18),transparent_40%),radial-gradient(circle_at_80%_20%,rgba(217,70,239,0.12),transparent_28%)]"
            aria-hidden
          />
          <div className="relative mx-auto max-w-3xl space-y-7">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.45 }}
              className="text-sm font-semibold uppercase tracking-[0.28em] text-indigo-300"
            >
              VoicePrep AI
            </motion.p>

            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-7xl">
              {heroWords.map((word, index) => (
                <motion.span
                  key={word}
                  initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{
                    delay: 0.18 + index * 0.12,
                    duration: 0.55,
                    ease: "easeOut",
                  }}
                  className="mr-[0.32em] inline-block"
                >
                  {word}
                </motion.span>
              ))}
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55, duration: 0.5 }}
              className="mx-auto max-w-2xl text-lg leading-8 text-gray-300 sm:text-xl"
            >
              Practice with AI. Get real feedback. Land the job.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7, duration: 0.45 }}
              className="pt-3"
            >
              <Link
                href="/interview"
                className="button-premium inline-flex items-center justify-center rounded-2xl bg-indigo-500 px-8 py-3.5 text-sm font-semibold text-white hover:bg-indigo-400"
              >
                Start Practicing Free
              </Link>
            </motion.div>
          </div>
        </motion.section>

        <motion.section
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.12, delayChildren: 0.75 } },
          }}
          className="mt-16 grid gap-6 md:grid-cols-3"
        >
          {features.map((card) => (
            <motion.article
              key={card.title}
              variants={{
                hidden: { opacity: 0, y: 24 },
                visible: { opacity: 1, y: 0 },
              }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="glass-card rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-white/15"
            >
              <h2 className="text-lg font-semibold text-white">{card.title}</h2>
              <p className="mt-3 text-sm leading-7 text-gray-400">{card.body}</p>
            </motion.article>
          ))}
        </motion.section>
      </main>
    </div>
  );
}
