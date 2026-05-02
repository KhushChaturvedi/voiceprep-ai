import { NextResponse } from "next/server";
import { generateText, parseModelJson } from "@/lib/gemini";
import { evaluateAnswerPrompt } from "@/lib/prompts";
import type { Difficulty, InterviewType } from "@/lib/types";

type Body = {
  question: string;
  answer: string;
  type: InterviewType;
  difficulty: Difficulty;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Body;
    const { question, answer, type, difficulty } = body;

    if (!question || answer === undefined || answer === null) {
      return NextResponse.json(
        { error: "question and answer are required" },
        { status: 400 }
      );
    }
    if (!type || !difficulty) {
      return NextResponse.json(
        { error: "type and difficulty are required" },
        { status: 400 }
      );
    }

    const prompt = evaluateAnswerPrompt(question, String(answer), type, difficulty);
    const raw = await generateText(prompt);
    const parsed = parseModelJson<{
      score: number;
      tone: string;
      fillerWords: string[];
      goodPoints: string[];
      missingPoints: string[];
      modelAnswer: string;
    }>(raw);

    const score = Number(parsed.score);
    if (!Number.isFinite(score) || score < 1 || score > 10) {
      return NextResponse.json(
        { error: "Invalid score from model" },
        { status: 502 }
      );
    }

    return NextResponse.json({
      score,
      tone: parsed.tone ?? "Neutral",
      fillerWords: Array.isArray(parsed.fillerWords) ? parsed.fillerWords : [],
      goodPoints: Array.isArray(parsed.goodPoints) ? parsed.goodPoints : [],
      missingPoints: Array.isArray(parsed.missingPoints)
        ? parsed.missingPoints
        : [],
      modelAnswer: parsed.modelAnswer ?? "",
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
