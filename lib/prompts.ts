export const generateQuestionPrompt = (
  type: string,
  difficulty: string,
  domain: string,
  previousQuestions: string[]
) => `
You are an expert ${type} interviewer at a top tech company.
Generate ONE ${difficulty} level interview question for a ${domain} developer.
Previously asked questions (do not repeat): ${previousQuestions.join(", ")}
Return ONLY a JSON object: { "question": "...", "expectedKeyPoints": ["point1", "point2", "point3"] }
No extra text, just JSON.
`;

export const evaluateAnswerPrompt = (
  question: string,
  answer: string,
  type: string,
  difficulty: string
) => `
You are an expert ${type} interviewer evaluating a ${difficulty} level candidate.
Question: ${question}
Candidate Answer: ${answer}
Evaluate strictly and return ONLY a JSON object:
{
  "score": <number 1-10>,
  "tone": "<Confident|Nervous|Neutral>",
  "fillerWords": ["list of filler words found"],
  "goodPoints": ["what candidate did well"],
  "missingPoints": ["what was missing or wrong"],
  "modelAnswer": "ideal answer in 3-4 sentences"
}
No extra text, just JSON.
`;

export const sessionSummaryPrompt = (
  roundsJson: string
) => `
You are a career coach reviewing a mock interview session (5 questions).
Session data (JSON): ${roundsJson}
Return ONLY a JSON object:
{ "weakAreas": ["2-5 specific improvement areas based on patterns in scores and missing points"] }
No extra text, just JSON.
`;
