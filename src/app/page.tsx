"use client";

import { useState, useEffect, useCallback } from "react";

interface AgentResult {
  agent: string;
  role: string;
  issues: Array<{
    severity: string;
    line: string;
    description: string;
    fix: string;
  }>;
  summary: string;
  score: number;
  tokensUsed: { input: number; output: number };
}

interface ReviewRecord {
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

interface Stats {
  totalReviews: number;
  totalTokensConsumed: { input: number; output: number };
  recentReviews: ReviewRecord[];
  avgScore: number;
}

function formatNum(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return n.toString();
}

function ScoreBadge({ score }: { score: number }) {
  const color =
    score >= 80
      ? "bg-green-400"
      : score >= 60
      ? "bg-yellow-400"
      : score >= 40
      ? "bg-orange-400"
      : "bg-red-400";
  return (
    <div className={`score-badge ${color}`}>{score}</div>
  );
}

function SeverityTag({ severity }: { severity: string }) {
  return (
    <span
      className={`severity-${severity} text-xs font-bold px-2 py-1 rounded-full uppercase`}
    >
      {severity}
    </span>
  );
}

function AgentCard({ result }: { result: AgentResult }) {
  const icon =
    result.role === "security"
      ? "🛡️"
      : result.role === "logic"
      ? "🧠"
      : "✨";
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="nb-card p-5 animate-slide-up">
      <div
        className="flex items-center justify-between cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">{icon}</span>
          <div>
            <h3 className="font-bold text-lg">{result.agent}</h3>
            <p className="text-sm text-gray-500">
              {result.issues.length} issues found
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right text-xs text-gray-400">
            <div>{formatNum(result.tokensUsed.input)} in</div>
            <div>{formatNum(result.tokensUsed.output)} out</div>
          </div>
          <ScoreBadge score={result.score} />
        </div>
      </div>

      <p className="mt-3 text-sm text-gray-600">{result.summary}</p>

      {expanded && result.issues.length > 0 && (
        <div className="mt-4 space-y-3">
          {result.issues.map((issue, i) => (
            <div
              key={i}
              className="border-2 border-gray-200 rounded-lg p-3 bg-gray-50"
            >
              <div className="flex items-center gap-2 mb-2">
                <SeverityTag severity={issue.severity} />
                <code className="text-xs bg-gray-200 px-2 py-1 rounded font-mono">
                  {issue.line.substring(0, 60)}
                </code>
              </div>
              <p className="text-sm font-medium">{issue.description}</p>
              <p className="text-xs text-green-700 mt-1">
                💡 {issue.fix}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [reviewing, setReviewing] = useState(false);
  const [results, setResults] = useState<AgentResult[] | null>(null);
  const [prTitle, setPrTitle] = useState("");
  const [totalTokens, setTotalTokens] = useState<{
    input: number;
    output: number;
  } | null>(null);

  const loadStats = useCallback(async () => {
    const res = await fetch("/api/stats");
    const data = await res.json();
    setStats(data);
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const runDemo = async () => {
    setReviewing(true);
    setResults(null);
    try {
      const res = await fetch("/api/demo");
      const data = await res.json();
      setResults(data.results);
      setTotalTokens(data.totalTokens);
      setPrTitle(data.prTitle + " — " + data.repo);
      loadStats();
    } catch (e) {
      console.error(e);
    } finally {
      setReviewing(false);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b-3 border-[#1a1a1a] bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#ff6b35] border-3 border-[#1a1a1a] rounded-lg flex items-center justify-center shadow-[2px_2px_0px_#1a1a1a]">
              <span className="text-white text-xl">🤖</span>
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight">
                MiMo Code Review
              </h1>
              <p className="text-xs text-gray-400">
                Multi-Agent PR Analysis • Powered by Xiaomi MiMo V2.5
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="https://github.com/affani14/mimo-code-review"
              target="_blank"
              className="nb-btn nb-btn-teal text-sm !py-2 !px-4"
            >
              GitHub
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            {
              label: "Total Reviews",
              value: stats?.totalReviews || 0,
              icon: "📊",
            },
            {
              label: "Input Tokens",
              value: formatNum(stats?.totalTokensConsumed?.input || 0),
              icon: "📥",
            },
            {
              label: "Output Tokens",
              value: formatNum(stats?.totalTokensConsumed?.output || 0),
              icon: "📤",
            },
            {
              label: "Avg Score",
              value: stats?.avgScore || 0,
              icon: "⭐",
            },
          ].map((stat, i) => (
            <div key={i} className="nb-card p-4 text-center">
              <div className="text-2xl mb-1">{stat.icon}</div>
              <div className="text-2xl font-extrabold">{stat.value}</div>
              <div className="text-xs text-gray-500 font-medium">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Agent Architecture */}
        <div className="nb-card p-6 mb-8">
          <h2 className="text-lg font-extrabold mb-4">
            🏗️ Multi-Agent Architecture
          </h2>
          <div className="flex flex-col md:flex-row items-center justify-center gap-4">
            <div className="nb-card !shadow-[2px_2px_0px_#1a1a1a] p-4 text-center min-w-[140px] bg-blue-50">
              <div className="text-2xl mb-1">📥</div>
              <div className="font-bold text-sm">PR Webhook</div>
              <div className="text-xs text-gray-400">GitHub Event</div>
            </div>
            <div className="text-2xl font-bold text-gray-300">→</div>
            <div className="nb-card !shadow-[2px_2px_0px_#ff6b35] p-4 text-center min-w-[160px] bg-orange-50 pulse-glow border-[#ff6b35]">
              <div className="text-2xl mb-1">🤖</div>
              <div className="font-bold text-sm">MiMo V2.5 Pro</div>
              <div className="text-xs text-gray-400">Orchestrator</div>
            </div>
            <div className="text-2xl font-bold text-gray-300">→</div>
            <div className="flex flex-col gap-2">
              {[
                { icon: "🛡️", name: "Security Sentinel", color: "bg-red-50" },
                { icon: "🧠", name: "Logic Auditor", color: "bg-blue-50" },
                { icon: "✨", name: "Quality Guardian", color: "bg-green-50" },
              ].map((agent, i) => (
                <div
                  key={i}
                  className={`nb-card !shadow-[2px_2px_0px_#1a1a1a] p-3 text-center min-w-[140px] ${agent.color}`}
                >
                  <span className="mr-1">{agent.icon}</span>
                  <span className="font-bold text-xs">{agent.name}</span>
                </div>
              ))}
            </div>
            <div className="text-2xl font-bold text-gray-300">→</div>
            <div className="nb-card !shadow-[2px_2px_0px_#1a1a1a] p-4 text-center min-w-[140px] bg-purple-50">
              <div className="text-2xl mb-1">💬</div>
              <div className="font-bold text-sm">PR Comment</div>
              <div className="text-xs text-gray-400">Aggregated</div>
            </div>
          </div>
        </div>

        {/* Demo Section */}
        <div className="nb-card p-6 mb-8 bg-gradient-to-br from-orange-50 to-white">
          <h2 className="text-lg font-extrabold mb-2">
            🚀 Try Live Demo
          </h2>
          <p className="text-sm text-gray-500 mb-4">
            Click below to run a simulated multi-agent review. Three MiMo
            agents analyze a PR diff in parallel — Security, Logic, and
            Quality.
          </p>
          <button
            className={`nb-btn text-lg ${reviewing ? "opacity-60 cursor-wait" : ""}`}
            onClick={runDemo}
            disabled={reviewing}
          >
            {reviewing ? (
              <span className="flex items-center gap-2">
                <svg
                  className="animate-spin h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Agents reviewing...
              </span>
            ) : (
              "▶ Run Multi-Agent Review"
            )}
          </button>
        </div>

        {/* Review Results */}
        {results && (
          <div className="mb-8 animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold">
                📋 Review Results: {prTitle}
              </h2>
              {totalTokens && (
                <div className="nb-card !shadow-[2px_2px_0px_#1a1a1a] px-4 py-2 bg-orange-50">
                  <span className="font-bold text-sm">
                    {formatNum(totalTokens.input + totalTokens.output)} tokens
                  </span>
                </div>
              )}
            </div>
            <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-1">
              {results.map((result, i) => (
                <AgentCard key={i} result={result} />
              ))}
            </div>
          </div>
        )}

        {/* History */}
        {stats && stats.recentReviews.length > 0 && (
          <div className="nb-card p-6">
            <h2 className="text-lg font-extrabold mb-4">📜 Review History</h2>
            <div className="space-y-3">
              {stats.recentReviews.map((review) => (
                <div
                  key={review.id}
                  className="flex items-center justify-between border-2 border-gray-100 rounded-lg p-3 hover:bg-gray-50 transition"
                >
                  <div className="flex items-center gap-3">
                    <ScoreBadge score={review.avgScore} />
                    <div>
                      <div className="font-bold text-sm">{review.prTitle}</div>
                      <div className="text-xs text-gray-400">
                        {review.repo} •{" "}
                        {new Date(review.timestamp).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className="text-right text-xs text-gray-400">
                    <div className="font-bold">
                      {formatNum(
                        review.totalTokens.input + review.totalTokens.output
                      )}{" "}
                      tokens
                    </div>
                    <div>{review.agents.length} agents</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-12 text-center text-xs text-gray-400 pb-8">
          <p>
            Built with Next.js + Xiaomi MiMo V2.5 Pro •{" "}
            <a href="https://github.com/affani14/mimo-code-review" className="underline">
              GitHub
            </a>{" "}
            •{" "}
            <a href="https://platform.xiaomimimo.com" className="underline">
              MiMo API Platform
            </a>
          </p>
        </footer>
      </main>
    </div>
  );
}
