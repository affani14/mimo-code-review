<div align="center">

# 🤖 MiMo Code Review

### Multi-Agent AI-Powered Pull Request Analysis

**3 parallel AI agents • Xiaomi MiMo V2.5 Pro • Real-time dashboard**

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)](https://typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.0-38bdf8?style=flat-square&logo=tailwindcss)](https://tailwindcss.com)
[![MiMo](https://img.shields.io/badge/Xiaomi%20MiMo-V2.5%20Pro-ff6b35?style=flat-square)](https://platform.xiaomimimo.com)

<br/>

[🚀 Live Demo](https://mimo-code-review.vercel.app) • [📖 API Docs](#-api-reference) • [🤝 Contributing](#-contributing)

</div>

---

## 🎯 What is this?

MiMo Code Review is an **AI-powered code review system** that uses **3 specialized agents running in parallel** on Xiaomi MiMo V2.5 Pro to analyze every Pull Request for:

| Agent | Focus | What it catches |
|-------|-------|-----------------|
| 🛡️ **Security Sentinel** | Vulnerabilities | SQL injection, XSS, hardcoded secrets, auth flaws, path traversal |
| 🧠 **Logic Auditor** | Business Logic | Race conditions, error handling gaps, performance bottlenecks, edge cases |
| ✨ **Quality Guardian** | Code Quality | Missing tests, dead code, SOLID violations, documentation gaps |

Each agent returns **structured JSON** with severity-ranked issues, suggested fixes, and a quality score. Results are aggregated into a single PR comment.

## 🏗️ Architecture

```
GitHub PR Event
      │
      ▼
┌─────────────┐
│  Webhook     │  ← POST /api/review
│  Handler     │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────────┐
│           MiMo V2.5 Pro                 │
│          (Orchestrator)                  │
└────┬──────────┬──────────┬──────────────┘
     │          │          │
     ▼          ▼          ▼
┌─────────┐ ┌─────────┐ ┌─────────┐
│Security │ │ Logic   │ │Quality  │    ← Parallel execution
│Sentinel │ │Auditor  │ │Guardian │
└────┬────┘ └────┬────┘ └────┬────┘
     │          │          │
     └──────────┼──────────┘
                │
                ▼
        ┌──────────────┐
        │  Aggregator   │
        │  + PR Comment │
        └──────────────┘
```

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/affani14/mimo-code-review.git
cd mimo-code-review
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env.local
```

```env
MIMO_API_KEY=your_xiaomi_mimo_api_key
GITHUB_TOKEN=your_github_pat (optional, for PR comments)
```

Get your MiMo API key at [platform.xiaomimimo.com](https://platform.xiaomimimo.com)

### 3. Run

```bash
# Development
npm run dev

# Production
npm run build
npm start
```

### 4. Deploy to Vercel

```bash
npx vercel --prod
```

Or click the button:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/affani14/mimo-code-review)

## 📡 API Reference

### `POST /api/review`

Run multi-agent review on a code diff.

```json
{
  "diff": "git diff content...",
  "prTitle": "feat: add user authentication",
  "repo": "owner/repo",
  "apiKey": "optional-override"
}
```

**Response:**
```json
{
  "results": [
    {
      "agent": "Security Sentinel",
      "role": "security",
      "issues": [
        {
          "severity": "high",
          "line": "const SECRET = 'hardcoded'",
          "description": "Hardcoded secret key in source code",
          "fix": "Move to environment variable"
        }
      ],
      "summary": "Found 2 security issues...",
      "score": 45,
      "tokensUsed": { "input": 2847, "output": 423 }
    }
  ],
  "totalTokens": { "input": 7735, "output": 1168 },
  "avgScore": 62
}
```

### `GET /api/demo`

Run a demo review with simulated PR data. Good for testing.

### `GET /api/stats`

Get review statistics and history.

## 🪝 GitHub Webhook Setup

1. Go to your repo → Settings → Webhooks → Add webhook
2. Payload URL: `https://your-domain.com/api/review`
3. Content type: `application/json`
4. Events: `Pull requests`
5. Add webhook

## 🛠️ Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS (Neo-brutalism design)
- **AI Model:** Xiaomi MiMo V2.5 Pro
- **API:** OpenAI-compatible chat completions
- **Deployment:** Vercel / Railway / any Node.js host

## 📊 Why MiMo?

| Feature | MiMo V2.5 Pro | GPT-4o | Claude Sonnet |
|---------|--------------|--------|---------------|
| Reasoning quality | ★★★★★ | ★★★★★ | ★★★★★ |
| Cost per 1M tokens | 💰 Low | 💰💰💰 High | 💰💰 Medium |
| Speed | ⚡ Fast | ⚡ Fast | ⚡ Fast |
| Structured output | ✅ | ✅ | ✅ |
| Multi-agent viable | ✅ | 💸 Expensive | 💸 Moderate |

MiMo's competitive pricing makes high-volume multi-agent workflows **economically viable** — critical when running 3 agents per PR across hundreds of reviews.

## 📁 Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── review/route.ts    # POST - main review endpoint
│   │   ├── demo/route.ts      # GET - demo review
│   │   └── stats/route.ts     # GET - statistics
│   ├── globals.css            # Neo-brutalism styles
│   ├── layout.tsx             # Root layout
│   └── page.tsx               # Dashboard UI
└── lib/
    ├── mimo.ts                # MiMo API client + agent configs
    ├── github.ts              # GitHub API helpers
    └── store.ts               # In-memory stats store
```

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch (`git checkout -b feat/amazing`)
3. Commit your changes (`git commit -m 'feat: add amazing'`)
4. Push to the branch (`git push origin feat/amazing`)
5. Open a Pull Request

## 📄 License

MIT License — see [LICENSE](./LICENSE)

---

<div align="center">

**Built with ❤️ using Xiaomi MiMo V2.5 Pro**

[![Xiaomi MiMo](https://img.shields.io/badge/Powered%20by-Xiaomi%20MiMo-ff6b35?style=for-the-badge)](https://platform.xiaomimimo.com)

</div>
