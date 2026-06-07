// Shared cross-module types. Standalone — does not replace src/civiq-world/types.
export interface Official {
  id: string;
  name: string;
  office: string;
  party?: string;
  state?: string;
  district?: string;
  photoUrl?: string;
}

export interface VoteRecord {
  id: string;
  billId: string;
  billTitle: string;
  date: string;
  position: "yea" | "nay" | "present" | "not_voting";
}

export interface NewsArticle {
  id: string;
  title: string;
  summary?: string;
  source: string;
  url: string;
  publishedAt: string;
}

export interface QuizResult {
  quizId: string;
  score: number;
  total: number;
  completedAt: string;
}

export interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export class ApiError extends Error {
  constructor(public statusCode: number, message: string, public source: string) {
    super(message);
    this.name = "ApiError";
  }
}
