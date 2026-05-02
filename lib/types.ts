export type InterviewType = "Technical" | "HR" | "Behavioral";
export type Difficulty = "Junior" | "Mid" | "Senior";
export type Domain =
  | "Frontend"
  | "Backend"
  | "Full Stack"
  | "DSA"
  | "General";

export type Evaluation = {
  score: number;
  tone: string;
  fillerWords: string[];
  goodPoints: string[];
  missingPoints: string[];
  modelAnswer: string;
};

export type QuestionPayload = {
  question: string;
  expectedKeyPoints: string[];
};

export type SessionRound = {
  question: string;
  answer: string;
  evaluation: Evaluation;
};

export type SessionStoragePayload = {
  rounds: SessionRound[];
  interviewType: InterviewType;
  difficulty: Difficulty;
  domain: Domain;
};
