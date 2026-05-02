"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";

type RecognitionResult = {
  isFinal: boolean;
  0: { transcript: string };
};

type RecognitionEvent = {
  resultIndex: number;
  results: { length: number; [index: number]: RecognitionResult };
};

type SpeechRecognitionInstance = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: Event) => void) | null;
  onend: (() => void) | null;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

type Props = {
  value: string;
  onChange: (text: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  isEvaluating?: boolean;
};

function getRecognitionCtor(): SpeechRecognitionConstructor | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as Window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition;
}

export function VoiceRecorder({
  value,
  onChange,
  onSubmit,
  disabled,
  isEvaluating,
}: Props) {
  const [recording, setRecording] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [rippleSeed, setRippleSeed] = useState(0);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const baseRef = useRef("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Web Speech API is client-only
    setSpeechSupported(Boolean(getRecognitionCtor()));
  }, []);

  const stopRecognition = useCallback(() => {
    const r = recognitionRef.current;
    if (r) {
      try {
        r.stop();
      } catch {
        /* ignore */
      }
    }
    recognitionRef.current = null;
    setRecording(false);
  }, []);

  useEffect(() => {
    return () => stopRecognition();
  }, [stopRecognition]);

  const startRecognition = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) return;

    stopRecognition();
    baseRef.current = value.trim() ? `${value.trim()} ` : "";

    const recognition = new Ctor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let interim = "";
      let finalChunk = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const piece = result[0]?.transcript ?? "";
        if (result.isFinal) {
          finalChunk += piece;
        } else {
          interim += piece;
        }
      }
      const combined =
        baseRef.current +
        finalChunk +
        (finalChunk && interim ? " " : "") +
        interim;
      onChange(combined.trimStart());
    };

    recognition.onerror = () => {
      setRecording(false);
    };

    recognition.onend = () => {
      setRecording(false);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setRippleSeed((seed) => seed + 1);
      setRecording(true);
    } catch {
      setRecording(false);
    }
  }, [onChange, stopRecognition, value]);

  const toggleMic = () => {
    if (disabled || isEvaluating) return;
    if (recording) stopRecognition();
    else startRecognition();
  };

  const canSubmit = value.trim().length > 0 && !disabled && !isEvaluating;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-[1.75rem] p-6 sm:p-8"
    >
      <p className="mb-4 text-center text-sm text-gray-400">
        Speak your answer or type below. Submit when you are ready.
      </p>

      <div className="relative mx-auto mb-8 flex h-48 max-w-sm items-center justify-center">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-32 w-32 rounded-full border border-indigo-400/10 bg-indigo-500/5 blur-xl" />
        </div>

        <AnimatePresence>
          {recording ? (
            <motion.div
              key={rippleSeed}
              initial={{ scale: 0.7, opacity: 0.55 }}
              animate={{ scale: 2.3, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="absolute h-24 w-24 rounded-full border border-red-400/60"
            />
          ) : null}
        </AnimatePresence>

        {recording ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-1">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <span
                key={i}
                className="sound-bar w-1 rounded-full bg-red-500/80"
                style={{ animationDelay: `${i * 0.08}s` }}
              />
            ))}
          </div>
        ) : null}

        <motion.button
          type="button"
          onClick={toggleMic}
          whileHover={disabled || isEvaluating || !speechSupported ? undefined : { scale: 1.04 }}
          whileTap={disabled || isEvaluating || !speechSupported ? undefined : { scale: 0.98 }}
          disabled={disabled || isEvaluating || !speechSupported}
          title={
            !speechSupported
              ? "Speech recognition not available in this browser"
              : recording
                ? "Stop recording"
                : "Start recording"
          }
          className={`relative z-10 flex h-24 w-24 items-center justify-center rounded-full border-2 transition-all duration-300 ${
            recording
              ? "border-red-500 bg-red-500/20 text-red-200 shadow-[0_0_40px_rgba(239,68,68,0.42)]"
              : "mic-idle border-indigo-400/30 bg-[#161824] text-white shadow-[0_0_32px_rgba(99,102,241,0.18)] hover:border-indigo-300/60"
          } disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100`}
          aria-pressed={recording}
        >
          <svg
            className="h-10 w-10"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden
          >
            <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c-.49 0-.9.36-.98.85C16.52 14.9 14.42 17 12 17s-4.52-2.1-4.93-4.15A.99.99 0 0 0 6.09 12c-.61 0-1.09.54-1 1.14.49 3.06 3.04 5.36 6.41 5.78V21c0 .55.45 1 1 1s1-.45 1-1v-2.08c3.39-.43 5.93-2.73 6.41-5.79a1.01 1.01 0 0 0-1-1.13z" />
          </svg>
        </motion.button>
      </div>

      <label className="mb-2 block text-xs font-medium uppercase tracking-wide text-gray-500">
        Your answer
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled || isEvaluating}
        rows={5}
        placeholder="Transcript appears here, or type your response..."
        className="w-full resize-y rounded-2xl border border-white/10 bg-[#16161c] px-4 py-3 text-sm text-white placeholder:text-gray-600 transition-all duration-300 focus:border-indigo-500/50 focus:outline-none focus:ring-1 focus:ring-indigo-500/40 disabled:opacity-50"
      />

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:justify-end">
        {recording ? (
          <button
            type="button"
            onClick={stopRecognition}
            className="button-secondary rounded-2xl border border-white/15 px-4 py-2.5 text-sm font-medium text-gray-300 hover:border-white/25 hover:bg-white/5"
          >
            Stop recording
          </button>
        ) : null}
        <button
          type="button"
          disabled={!canSubmit}
          onClick={() => {
            stopRecognition();
            onSubmit();
          }}
          className="button-premium rounded-2xl bg-indigo-500 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-gray-500 disabled:shadow-none disabled:hover:scale-100"
        >
          {isEvaluating ? "Evaluating..." : "Submit Answer"}
        </button>
      </div>
    </motion.div>
  );
}