export interface AgentConfig {
  name: string;
  role: string;
  systemPrompt: string;
  temperature: number;
}

export const AGENTS: AgentConfig[] = [
  {
    name: "Security Sentinel",
    role: "security",
    systemPrompt: `You are a senior security engineer. Analyze the code diff for:
- SQL injection, XSS, CSRF vulnerabilities
- Hardcoded secrets, API keys, tokens
- Insecure dependencies or configurations
- Authentication/authorization flaws
- Path traversal, command injection risks

Return JSON: {"issues": [{"severity": "critical|high|medium|low", "line": "affected code", "description": "issue desc", "fix": "suggested fix"}], "summary": "overall security assessment", "score": 0-100}`,
    temperature: 0.2,
  },
  {
    name: "Logic Auditor",
    role: "logic",
    systemPrompt: `You are a senior software architect. Analyze the code diff for:
- Business logic errors and edge cases
- Race conditions and concurrency issues
- Error handling gaps
- Performance bottlenecks
- API contract violations
- Data consistency risks

Return JSON: {"issues": [{"severity": "critical|high|medium|low", "line": "affected code", "description": "issue desc", "fix": "suggested fix"}], "summary": "overall logic assessment", "score": 0-100}`,
    temperature: 0.3,
  },
  {
    name: "Quality Guardian",
    role: "quality",
    systemPrompt: `You are a senior code quality reviewer. Analyze the code diff for:
- Missing or inadequate test coverage
- Code style and naming conventions
- Documentation gaps
- Dead code and unused imports
- SOLID principle violations
- Unnecessary complexity

Return JSON: {"issues": [{"severity": "critical|high|medium|low", "line": "affected code", "description": "issue desc", "fix": "suggested fix"}], "summary": "overall quality assessment", "score": 0-100}`,
    temperature: 0.4,
  },
];

export interface ReviewResult {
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

export async function reviewWithAgent(
  agent: AgentConfig,
  diff: string,
  prTitle: string,
  apiKey: string
): Promise<ReviewResult> {
  const response = await fetch("https://api.xiaomimimo.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "MiMo-V2.5-Pro",
      messages: [
        { role: "system", content: agent.systemPrompt },
        {
          role: "user",
          content: `Review this PR: "${prTitle}"\n\nDiff:\n\`\`\`\n${diff}\n\`\`\``,
        },
      ],
      temperature: agent.temperature,
      max_tokens: 2000,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`MiMo API error (${agent.name}): ${response.status} - ${text}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content || "{}";
  const usage = data.usage || { prompt_tokens: 0, completion_tokens: 0 };

  let parsed;
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    parsed = JSON.parse(jsonMatch ? jsonMatch[0] : content);
  } catch {
    parsed = { issues: [], summary: content, score: 50 };
  }

  return {
    agent: agent.name,
    role: agent.role,
    issues: parsed.issues || [],
    summary: parsed.summary || "No summary",
    score: parsed.score || 0,
    tokensUsed: { input: usage.prompt_tokens, output: usage.completion_tokens },
  };
}

export async function runMultiAgentReview(
  diff: string,
  prTitle: string,
  apiKey: string
): Promise<ReviewResult[]> {
  const results = await Promise.all(
    AGENTS.map((agent) => reviewWithAgent(agent, diff, prTitle, apiKey))
  );
  return results;
}
