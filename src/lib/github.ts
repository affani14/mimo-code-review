export async function fetchPRDiff(
  owner: string,
  repo: string,
  prNumber: number,
  token: string
): Promise<{ diff: string; title: string; files: number }> {
  const [prRes, diffRes] = await Promise.all([
    fetch(`https://api.github.com/repos/${owner}/${repo}/pulls/${prNumber}`, {
      headers: {
        Authorization: `token ${token}`,
        Accept: "application/vnd.github.v3+json",
      },
    }),
    fetch(`https://api.github.com/repos/${owner}/${repo}/pulls/${prNumber}`, {
      headers: {
        Authorization: `token ${token}`,
        Accept: "application/vnd.github.v3.diff",
      },
    }),
  ]);

  const pr = await prRes.json();
  const diff = await diffRes.text();

  return { diff, title: pr.title, files: pr.changed_files || 0 };
}

export async function postPRComment(
  owner: string,
  repo: string,
  prNumber: number,
  body: string,
  token: string
): Promise<void> {
  await fetch(
    `https://api.github.com/repos/${owner}/${repo}/issues/${prNumber}/comments`,
    {
      method: "POST",
      headers: {
        Authorization: `token ${token}`,
        "Content-Type": "application/json",
        Accept: "application/vnd.github.v3+json",
      },
      body: JSON.stringify({ body }),
    }
  );
}

export function formatReviewComment(
  results: Array<{
    agent: string;
    role: string;
    issues: Array<{ severity: string; line: string; description: string; fix: string }>;
    summary: string;
    score: number;
    tokensUsed: { input: number; output: number };
  }>,
  totalTokens: { input: number; output: number }
): string {
  const avgScore = Math.round(
    results.reduce((sum, r) => sum + r.score, 0) / results.length
  );

  let comment = `## 🤖 MiMo Multi-Agent Code Review\n\n`;
  comment += `**Overall Score: ${avgScore}/100** | ${totalTokens.input + totalTokens.output} tokens consumed\n\n`;

  for (const result of results) {
    const icon =
      result.role === "security" ? "🛡️" : result.role === "logic" ? "🧠" : "✨";
    comment += `### ${icon} ${result.agent} (Score: ${result.score}/100)\n`;
    comment += `${result.summary}\n\n`;

    if (result.issues.length > 0) {
      comment += `| Severity | Code | Issue | Fix |\n|----------|------|-------|-----|\n`;
      for (const issue of result.issues) {
        const sevIcon =
          issue.severity === "critical"
            ? "🔴"
            : issue.severity === "high"
            ? "🟠"
            : issue.severity === "medium"
            ? "🟡"
            : "🟢";
        comment += `| ${sevIcon} ${issue.severity} | \`${issue.line.substring(0, 40)}\` | ${issue.description} | ${issue.fix} |\n`;
      }
      comment += "\n";
    }
  }

  comment += `---\n_Powered by [MiMo Multi-Agent Review](https://github.com/affani14/mimo-code-review) • Xiaomi MiMo V2.5 Pro_`;
  return comment;
}
