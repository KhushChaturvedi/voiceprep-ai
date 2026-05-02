import { NextResponse } from "next/server";
import { generateText, parseModelJson } from "@/lib/gemini";
import { sessionSummaryPrompt } from "@/lib/prompts";
import type { SessionRound } from "@/lib/types";

type Body = {
  rounds: SessionRound[];
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Body;
    const { rounds } = body;

    if (!Array.isArray(rounds) || rounds.length === 0) {
      return NextResponse.json(
        { error: "rounds array is required" },
        { status: 400 }
      );
    }

    const roundsJson = JSON.stringify(
      rounds.map((r) => ({
        question: r.question,
        answer: r.answer,
        score: r.evaluation.score,
        missingPoints: r.evaluation.missingPoints,
      }))
    );

    const prompt = sessionSummaryPrompt(roundsJson);
    const raw = await generateText(prompt);
    const parsed = parseModelJson<{ weakAreas: string[] }>(raw);

    return NextResponse.json({
      weakAreas: Array.isArray(parsed.weakAreas) ? parsed.weakAreas : [],
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
