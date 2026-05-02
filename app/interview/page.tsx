"use client";

import { motion } from "framer-motion";
import { useCallback, useEffect, useReducer } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrowserSpeechBanner } from "@/components/BrowserSpeechBanner";
import { FeedbackCard } from "@/components/FeedbackCard";
import { QuestionCard } from "@/components/QuestionCard";
import { SetupScreen } from "@/components/SetupScreen";
import { VoiceRecorder } from "@/components/VoiceRecorder";
import type {
  Difficulty,
  Domain,
  Evaluation,
  InterviewType,
  QuestionPayload,
  SessionRound,
  SessionStoragePayload,
} from "@/lib/types";

const TOTAL_QUESTIONS = 5;
const SESSION_KEY = "voiceprep-session";

type UiState = "question" | "feedback" | "loading_q" | "loading_ev";

type State = {
  phase: "setup" | "interview";
  interviewType: InterviewType | null;
  difficulty: Difficulty | null;
  domain: Domain | null;
  askedQuestions: string[];
  questionIndex: number;
  completedRounds: SessionRound[];
  currentQuestion: QuestionPayload | null;
  answer: string;
  evaluation: Evaluation | null;
  ui: UiState;
  error: string | null;
};

const initialState: State = {
  phase: "setup",
  interviewType: null,
  difficulty: null,
  domain: null,
  askedQuestions: [],
  questionIndex: 0,
  completedRounds: [],
  currentQuestion: null,
  answer: "",
  evaluation: null,
  ui: "question",
  error: null,
};

type Action =
  | { type: "SET_TYPE"; payload: InterviewType }
  | { type: "SET_DIFFICULTY"; payload: Difficulty }
  | { type: "SET_DOMAIN"; payload: Domain }
  | { type: "START_INTERVIEW" }
  | { type: "RELOAD_QUESTION" }
  | { type: "QUESTION_LOADED"; payload: QuestionPayload }
  | { type: "QUESTION_FAILED"; payload: string }
  | { type: "SET_ANSWER"; payload: string }
  | { type: "EVAL_STARTED" }
  | { type: "EVAL_LOADED"; payload: Evaluation }
  | { type: "EVAL_FAILED"; payload: string }
  | { type: "RETRY" }
  | {
      type: "NEXT_QUESTION";
      payload: { round: SessionRound; nextAsked: string[] };
    }
  | { type: "CLEAR_ERROR" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "SET_TYPE":
      return { ...state, interviewType: action.payload, error: null };
    case "SET_DIFFICULTY":
      return { ...state, difficulty: action.payload, error: null };
    case "SET_DOMAIN":
      return { ...state, domain: action.payload, error: null };
    case "START_INTERVIEW":
      if (!state.interviewType || !state.difficulty || !state.domain) {
        return state;
      }
      return {
        ...state,
        phase: "interview",
        askedQuestions: [],
        questionIndex: 0,
        completedRounds: [],
        currentQuestion: null,
        answer: "",
        evaluation: null,
        ui: "loading_q",
        error: null,
      };
    case "RELOAD_QUESTION":
      return {
        ...state,
        ui: "loading_q",
        error: null,
      };
    case "QUESTION_LOADED":
      return {
        ...state,
        currentQuestion: action.payload,
        answer: "",
        evaluation: null,
        ui: "question",
        error: null,
      };
    case "QUESTION_FAILED":
      return {
        ...state,
        currentQuestion: null,
        ui: "question",
        error: action.payload,
      };
    case "SET_ANSWER":
      return { ...state, answer: action.payload };
    case "EVAL_STARTED":
      return { ...state, ui: "loading_ev", error: null };
    case "EVAL_LOADED":
      return {
        ...state,
        evaluation: action.payload,
        ui: "feedback",
        error: null,
      };
    case "EVAL_FAILED":
      return { ...state, ui: "question", error: action.payload };
    case "RETRY":
      return {
        ...state,
        answer: "",
        evaluation: null,
        ui: "question",
        error: null,
      };
    case "NEXT_QUESTION":
      return {
        ...state,
        completedRounds: [...state.completedRounds, action.payload.round],
        askedQuestions: action.payload.nextAsked,
        questionIndex: state.questionIndex + 1,
        currentQuestion: null,
        answer: "",
        evaluation: null,
        ui: "loading_q",
        error: null,
      };
    case "CLEAR_ERROR":
      return { ...state, error: null };
    default:
      return state;
  }
}

export default function InterviewPage() {
  const router = useRouter();
  const [state, dispatch] = useReducer(reducer, initialState);

  const fetchQuestion = useCallback(async () => {
    if (
      !state.interviewType ||
      !state.difficulty ||
      !state.domain ||
      state.phase !== "interview"
    ) {
      return;
    }
    try {
      const res = await fetch("/api/generate-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: state.interviewType,
          difficulty: state.difficulty,
          domain: state.domain,
          previousQuestions: state.askedQuestions,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate question");
      }
      dispatch({
        type: "QUESTION_LOADED",
        payload: {
          question: data.question,
          expectedKeyPoints: data.expectedKeyPoints ?? [],
        },
      });
    } catch (e) {
      dispatch({
        type: "QUESTION_FAILED",
        payload: e instanceof Error ? e.message : "Could not load question",
      });
    }
  }, [
    state.askedQuestions,
    state.difficulty,
    state.domain,
    state.interviewType,
    state.phase,
  ]);

  useEffect(() => {
    if (state.phase !== "interview" || state.ui !== "loading_q") return;
    void fetchQuestion();
  }, [state.phase, state.ui, fetchQuestion]);

  const submitAnswer = async () => {
    if (
      !state.currentQuestion ||
      !state.interviewType ||
      !state.difficulty ||
      !state.answer.trim()
    ) {
      return;
    }
    dispatch({ type: "EVAL_STARTED" });
    try {
      const res = await fetch("/api/evaluate-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: state.currentQuestion.question,
          answer: state.answer.trim(),
          type: state.interviewType,
          difficulty: state.difficulty,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Evaluation failed");
      }
      dispatch({
        type: "EVAL_LOADED",
        payload: {
          score: data.score,
          tone: data.tone,
          fillerWords: data.fillerWords,
          goodPoints: data.goodPoints,
          missingPoints: data.missingPoints,
          modelAnswer: data.modelAnswer,
        },
      });
    } catch (e) {
      dispatch({
        type: "EVAL_FAILED",
        payload: e instanceof Error ? e.message : "Could not evaluate answer",
      });
    }
  };

  const handleNextFromFeedback = () => {
    if (
      !state.evaluation ||
      !state.currentQuestion ||
      !state.interviewType ||
      !state.difficulty ||
      !state.domain
    ) {
      return;
    }

    const round: SessionRound = {
      question: state.currentQuestion.question,
      answer: state.answer,
      evaluation: state.evaluation,
    };

    const allRounds = [...state.completedRounds, round];

    if (state.questionIndex >= TOTAL_QUESTIONS - 1) {
      const payload: SessionStoragePayload = {
        rounds: allRounds,
        interviewType: state.interviewType,
        difficulty: state.difficulty,
        domain: state.domain,
      };
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(payload));
      router.push("/summary");
      return;
    }

    dispatch({
      type: "NEXT_QUESTION",
      payload: {
        round,
        nextAsked: [...state.askedQuestions, state.currentQuestion.question],
      },
    });
  };

  const showFeedback = state.ui === "feedback" && Boolean(state.evaluation);

  const questionLoadError =
    state.phase === "interview" &&
    state.ui === "question" &&
    !state.currentQuestion &&
    state.error;

  return (
    <div className="min-h-screen overflow-y-auto bg-transparent">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35 }}
        className="min-h-screen"
      >
        <BrowserSpeechBanner />
        <div className="border-b border-white/5 bg-[#0a0a0a]/55 px-4 py-3 backdrop-blur-xl">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
            <Link
              href="/"
              className="button-secondary rounded-xl px-3 py-1.5 text-sm font-medium text-gray-400 hover:text-white"
            >
              Home
            </Link>
            {state.phase === "interview" ? (
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-gray-400">
                Question {Math.min(state.questionIndex + 1, TOTAL_QUESTIONS)} / {TOTAL_QUESTIONS}
              </span>
            ) : null}
          </div>
        </div>

        {state.phase === "setup" ? (
          <SetupScreen
            interviewType={state.interviewType}
            difficulty={state.difficulty}
            domain={state.domain}
            onSelectType={(t) => dispatch({ type: "SET_TYPE", payload: t })}
            onSelectDifficulty={(d) =>
              dispatch({ type: "SET_DIFFICULTY", payload: d })
            }
            onSelectDomain={(d) => dispatch({ type: "SET_DOMAIN", payload: d })}
            onStart={() => dispatch({ type: "START_INTERVIEW" })}
          />
        ) : (
          <div className="mx-auto max-w-3xl space-y-8 px-4 py-8 sm:px-6">
            {state.error && !questionLoadError ? (
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                role="alert"
                className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200 backdrop-blur-sm"
              >
                {state.error}
                <button
                  type="button"
                  className="ml-3 underline"
                  onClick={() => dispatch({ type: "CLEAR_ERROR" })}
                >
                  Dismiss
                </button>
              </motion.div>
            ) : null}

            {questionLoadError ? (
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-[1.75rem] p-8 text-center"
              >
                <p className="text-gray-300">{state.error}</p>
                <button
                  type="button"
                  className="button-premium mt-4 rounded-2xl bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-400"
                  onClick={() => dispatch({ type: "RELOAD_QUESTION" })}
                >
                  Try again
                </button>
              </motion.div>
            ) : (
              <QuestionCard
                questionNumber={state.questionIndex + 1}
                totalQuestions={TOTAL_QUESTIONS}
                questionText={state.currentQuestion?.question ?? ""}
                category={state.interviewType ?? "Technical"}
                isLoading={state.ui === "loading_q"}
              />
            )}

            {state.ui === "question" || state.ui === "loading_ev" ? (
              <VoiceRecorder
                value={state.answer}
                onChange={(text) => dispatch({ type: "SET_ANSWER", payload: text })}
                onSubmit={() => void submitAnswer()}
                disabled={!state.currentQuestion || Boolean(questionLoadError)}
                isEvaluating={state.ui === "loading_ev"}
              />
            ) : null}

            {state.ui === "loading_q" && !questionLoadError ? (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center text-sm text-gray-500"
              >
                Generating your question...
              </motion.p>
            ) : null}

            {showFeedback && state.evaluation ? (
              <FeedbackCard
                evaluation={state.evaluation}
                transcript={state.answer}
                onNext={handleNextFromFeedback}
                onRetry={() => dispatch({ type: "RETRY" })}
                isLastQuestion={state.questionIndex >= TOTAL_QUESTIONS - 1}
              />
            ) : null}
          </div>
        )}
      </motion.div>
    </div>
  );
}