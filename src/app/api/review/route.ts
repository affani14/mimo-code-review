import { NextRequest, NextResponse } from "next/server";
import { runMultiAgentReview } from "@/lib/mimo";
import { addReview } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { diff, prTitle, repo, apiKey } = body;

    if (!diff || !prTitle) {
      return NextResponse.json(
        { error: "Missing required fields: diff, prTitle" },
        { status: 400 }
      );
    }

    const key = apiKey || process.env.MIMO_API_KEY;
    if (!key) {
      return NextResponse.json(
        { error: "No API key provided" },
        { status: 400 }
      );
    }

    const results = await runMultiAgentReview(diff, prTitle, key);

    const totalTokens = {
      input: results.reduce((s, r) => s + r.tokensUsed.input, 0),
      output: results.reduce((s, r) => s + r.tokensUsed.output, 0),
    };

    const avgScore = Math.round(
      results.reduce((s, r) => s + r.score, 0) / results.length
    );

    addReview({
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      prTitle,
      repo: repo || "unknown",
      agents: results.map((r) => ({
        name: r.agent,
        score: r.score,
        issueCount: r.issues.length,
        tokensUsed: r.tokensUsed,
      })),
      totalTokens,
      avgScore,
    });

    return NextResponse.json({ results, totalTokens, avgScore });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
