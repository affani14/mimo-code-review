export interface ReviewRecord {
  id: string;
  timestamp: string;
  prTitle: string;
  repo: string;
  agents: Array<{
    name: string;
    score: number;
    issueCount: number;
    tokensUsed: { input: number; output: number };
  }>;
  totalTokens: { input: number; output: number };
  avgScore: number;
}

const reviews: ReviewRecord[] = [];
let totalTokensConsumed = { input: 0, output: 0 };
let totalReviews = 0;

export function addReview(record: ReviewRecord) {
  reviews.unshift(record);
  if (reviews.length > 100) reviews.pop();
  totalTokensConsumed.input += record.totalTokens.input;
  totalTokensConsumed.output += record.totalTokens.output;
  totalReviews++;
}

export function getStats() {
  return {
    totalReviews,
    totalTokensConsumed,
    recentReviews: reviews.slice(0, 20),
    avgScore:
      reviews.length > 0
        ? Math.round(reviews.reduce((s, r) => s + r.avgScore, 0) / reviews.length)
        : 0,
  };
}
