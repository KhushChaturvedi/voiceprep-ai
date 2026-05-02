"use client";

import { motion } from "framer-motion";
import type { Difficulty, Domain, InterviewType } from "@/lib/types";

const TYPES: InterviewType[] = ["Technical", "HR", "Behavioral"];
const DIFFICULTIES: Difficulty[] = ["Junior", "Mid", "Senior"];
const DOMAINS: Domain[] = [
  "Frontend",
  "Backend",
  "Full Stack",
  "DSA",
  "General",
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
  },
};

type Props = {
  interviewType: InterviewType | null;
  difficulty: Difficulty | null;
  domain: Domain | null;
  onSelectType: (t: InterviewType) => void;
  onSelectDifficulty: (d: Difficulty) => void;
  onSelectDomain: (d: Domain) => void;
  onStart: () => void;
};

function OptionCard<T extends string>({
  label,
  selected,
  onSelect,
}: {
  label: T;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <motion.button
      variants={itemVariants}
      transition={{ duration: 0.42 }}
      whileHover={{ scale: 1.02, y: -4 }}
      whileTap={{ scale: 0.985 }}
      type="button"
      onClick={onSelect}
      className={`group relative overflow-hidden rounded-2xl border px-4 py-4 text-left backdrop-blur-sm sm:px-5 sm:py-5 ${
        selected
          ? "border-indigo-400/70 bg-[#171721] shadow-[0_16px_40px_rgba(99,102,241,0.18)]"
          : "glass-card hover:border-white/15"
      }`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.12),transparent_45%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <span className="relative block text-sm font-medium text-white">{label}</span>
      {selected ? (
        <span
          className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500 text-xs text-white shadow-[0_0_18px_rgba(99,102,241,0.5)]"
          aria-hidden
        >
          ?
        </span>
      ) : null}
    </motion.button>
  );
}

export function SetupScreen({
  interviewType,
  difficulty,
  domain,
  onSelectType,
  onSelectDifficulty,
  onSelectDomain,
  onStart,
}: Props) {
  const canStart = Boolean(interviewType && difficulty && domain);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="mx-auto w-full max-w-5xl space-y-10 px-4 py-10 sm:px-6"
    >
      <header className="space-y-3 text-center sm:text-left">
        <p className="text-sm font-medium text-indigo-300">VoicePrep AI</p>
        <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl md:text-5xl">
          Configure your interview flow
        </h1>
        <p className="max-w-2xl text-base leading-7 text-gray-400">
          Pick your interview type, seniority, and focus area. Each section animates in progressively so the setup feels guided instead of crowded.
        </p>
      </header>

      <motion.section
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-10"
      >
        <div className="glass-card rounded-3xl p-6 sm:p-7">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-500">
            Interview type
          </h2>
          <motion.div variants={containerVariants} className="grid gap-3 sm:grid-cols-3">
            {TYPES.map((t) => (
              <OptionCard
                key={t}
                label={t}
                selected={interviewType === t}
                onSelect={() => onSelectType(t)}
              />
            ))}
          </motion.div>
        </div>

        <div className="glass-card rounded-3xl p-6 sm:p-7">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-500">
            Difficulty
          </h2>
          <motion.div variants={containerVariants} className="grid gap-3 sm:grid-cols-3">
            {DIFFICULTIES.map((d) => (
              <OptionCard
                key={d}
                label={d}
                selected={difficulty === d}
                onSelect={() => onSelectDifficulty(d)}
              />
            ))}
          </motion.div>
        </div>

        <div className="glass-card rounded-3xl p-6 sm:p-7">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-500">
            Domain
          </h2>
          <motion.div variants={containerVariants} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {DOMAINS.map((d) => (
              <OptionCard
                key={d}
                label={d}
                selected={domain === d}
                onSelect={() => onSelectDomain(d)}
              />
            ))}
          </motion.div>
        </div>
      </motion.section>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 0.4 }}
        className="flex justify-center pt-2 sm:justify-end"
      >
        <button
          type="button"
          disabled={!canStart}
          onClick={onStart}
          className="button-premium rounded-2xl bg-indigo-500 px-8 py-3.5 text-sm font-semibold text-white hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-gray-500 disabled:shadow-none disabled:hover:scale-100"
        >
          Start Interview
        </button>
      </motion.div>
    </motion.div>
  );
}
