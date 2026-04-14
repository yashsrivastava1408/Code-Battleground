export const contestModes = ['MATCHMAKING', 'PRIVATE_ROOM', 'PRACTICE'] as const;
export const difficulties = ['EASY', 'MEDIUM', 'HARD'] as const;
export const languages = ['PYTHON', 'CPP', 'JAVA', 'JAVASCRIPT'] as const;

export type ContestMode = (typeof contestModes)[number];
export type Difficulty = (typeof difficulties)[number];
export type Language = (typeof languages)[number];

export type SubmissionVerdict =
  | 'PENDING'
  | 'RUNNING'
  | 'ACCEPTED'
  | 'WRONG_ANSWER'
  | 'TIME_LIMIT_EXCEEDED'
  | 'MEMORY_LIMIT_EXCEEDED'
  | 'RUNTIME_ERROR'
  | 'COMPILATION_ERROR'
  | 'INTERNAL_ERROR';

export interface ProblemSummary {
  id: string;
  title: string;
  slug: string;
  difficulty: Difficulty;
  topicTags: string[];
}

export interface LeaderboardEntry {
  userId: string;
  username: string;
  score: number;
  penaltySeconds: number;
  rank: number;
}

export interface MatchmakingRequest {
  topic?: string;
  difficulty: Difficulty;
  roomSize: number;
}
