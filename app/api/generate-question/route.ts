import { NextResponse } from "next/server";
import { generateText, parseModelJson } from "@/lib/gemini";
import { generateQuestionPrompt } from "@/lib/prompts";
import type { Domain, Difficulty, InterviewType } from "@/lib/types";

type Body = {
  type: InterviewType;
  difficulty: Difficulty;
  domain: Domain;
  previousQuestions?: string[];
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Body;
    const { type, difficulty, domain, previousQuestions = [] } = body;

    if (!type || !difficulty || !domain) {
      return NextResponse.json(
        { error: "type, difficulty, and domain are required" },
        { status: 400 }
      );
    }

    const prompt = generateQuestionPrompt(
      type,
      difficulty,
      domain,
      previousQuestions
    );
    const raw = await generateText(prompt);
    const parsed = parseModelJson<{
      question: string;
      expectedKeyPoints: string[];
    }>(raw);

    if (!parsed.question || !Array.isArray(parsed.expectedKeyPoints)) {
      return NextResponse.json(
        { error: "Invalid response shape from model" },
        { status: 502 }
      );
    }

    return NextResponse.json({
      question: parsed.question,
      expectedKeyPoints: parsed.expectedKeyPoints,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
