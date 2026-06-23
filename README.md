# AI Coding Interview Platform

An AI-powered coding interview simulator with real code execution, voice and hybrid interview modes, peer collaboration, and personalized study plans — all running on free-tier infrastructure.

## Features

### Interview Modes
- **Coding Interview** — LeetCode-style problems with a Monaco code editor, test case execution, AI hints, and AI code review
- **Voice Interview** — Speech-to-text interview with an AI interviewer; supports Beginner/Intermediate/Advanced difficulty levels
- **Hybrid Interview** — Alternates between theory questions and coding problems in a single session; includes inline problem display, auto code-review on silence, AI-generated problems, and a session replay timeline
- **Peer Interview** — Two-player coding sessions with shared code editor and real-time sync

### Core Tools
- **AI Problem Generator** — Generates fresh LeetCode-style problems on any topic at any difficulty using Groq's Llama 70B
- **AI Code Review** — Analyzes submitted code for bugs, optimizations, complexity, and best practices
- **AI Hints** — Progressive Socratic hints tailored to the user's current code
- **AI Study Plan Generator** — Creates 4-week personalized study plans based on the user's weak topics, derived from submission history

### Platform
- **Problems Browser** — Search and filter by query, difficulty, and topic
- **Dashboard** — Submission stats and AI-generated study plans keyed to the user's weak areas
- **Personal Notes** — Per-problem notes with save/edit/delete
- **Authentication** — Email/password (bcryptjs) and OAuth (GitHub/Google), guarded by environment variables

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Database | SQLite via Prisma 7 |
| Auth | NextAuth v5 (Auth.js) |
| AI | Groq API (OpenAI-compatible SDK v6) — free tier |
| Voice | Web Speech API (SpeechRecognition + SpeechSynthesis) |
| Code Editor | Monaco Editor (via `@monaco-editor/react`) |
| Code Execution | Node.js `vm` module |
| Styling | Tailwind CSS 4 |

### AI Models

| Model | Use Case | Groq Model |
|-------|----------|-----------|
| FAST_MODEL | Chat, hints, code review | `llama-3.1-8b-instant` |
| QUALITY_MODEL | Problem generation | `llama-3.3-70b-versatile` |

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Next.js App                       │
│  ┌──────────┐  ┌──────────┐  ┌───────────────────┐  │
│  │ Problems  │  │ Interview │  │  Dashboard/Study   │  │
│  │  Browser  │  │  (3 modes) │  │  Plan / Notes     │  │
│  └──────────┘  └──────────┘  └───────────────────┘  │
│         │            │                  │             │
│  ┌──────┴────────────┴──────────────────┴──────┐     │
│  │          API Routes                         │     │
│  │  /api/ai/*  /api/code/*  /api/interview/*   │     │
│  │  /api/problems/*  /api/study-plan/*         │     │
│  │  /api/notes/*  /api/user/*  /api/peer/*     │     │
│  └────────────────┬────────────────────────────┘     │
│                   │                                  │
│  ┌────────────────┴────────────────────────────┐     │
│  │  Prisma + SQLite                            │     │
│  │  User / Problem / Submission / Note /        │     │
│  │  InterviewSession / Achievement              │     │
│  └─────────────────────────────────────────────┘     │
│                   │                                  │
│  ┌────────────────┴────────────────────────────┐     │
│  │  External Services                          │     │
│  │  Groq API (Llama models)                    │     │
│  │  GitHub OAuth / Google OAuth                │     │
│  └─────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────┘
```

### Key Design Decisions

**Speech Recognition: Non-continuous mode with auto-restart**
Chrome's `continuous: true` mode drops silently after the first utterance. The platform uses `continuous: false` and restarts recognition on the `onend` event, giving reliable multi-turn capture.

**Code Execution: Node.js `vm` module**
Each test case runs in an isolated `vm.Script` context — no container orchestration needed. Returns per-test-case pass/fail. Sandboxed to prevent infinite loops and dangerous calls.

**AI Error Resilience**
All Zod schemas use `.catch()` defaults so LLM output variations never cause 500 errors. A `safeParseJSON` utility handles code fences, unquoted keys, and control characters across multiple fallback attempts.

**Password Storage**
Passwords are stored in a dedicated `passwordHash` column rather than reusing the `image` field, avoiding collisions with OAuth provider data.

## Setup

### Prerequisites
- Node.js 20+
- npm

### Install & Run

```bash
git clone <repo-url>
cd ai-coding-platform
npm install

# Set up environment
copy .env.example .env
# Edit .env: add GROQ_API_KEY (get one free at console.groq.com)

# Initialize database
npm run db:push
npm run db:seed

# Start dev server
npm run dev -- -p 3008
```

Open `http://localhost:3008`.

> Note: After schema changes, delete `.next` cache: `rmdir /s /q ".next"` then restart.

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GROQ_API_KEY` | Yes | Groq API key for AI features |
| `AUTH_SECRET` | Yes | NextAuth secret (generate with `npx auth secret`) |
| `AUTH_GITHUB_ID` | No | GitHub OAuth App ID |
| `AUTH_GITHUB_SECRET` | No | GitHub OAuth App Secret |
| `AUTH_GOOGLE_ID` | No | Google OAuth Client ID |
| `AUTH_GOOGLE_SECRET` | No | Google OAuth Client Secret |

## API Routes

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/ai/hints` | POST | Generate progressive AI hint |
| `/api/ai/review` | POST | Full code review with scores |
| `/api/code/run` | POST | Execute code against test cases |
| `/api/interview/chat` | POST | Coding interview chat |
| `/api/interview/voice/chat` | POST | Voice interview chat |
| `/api/interview/hybrid/chat` | POST | Hybrid interview chat (includes problem gen) |
| `/api/interview/hybrid/end` | POST | End hybrid session with timeline |
| `/api/interview/start` | POST | Create interview session |
| `/api/peer/session` | POST | Create peer session |
| `/api/peer/sync` | POST | Sync peer editor state |
| `/api/problems/generate` | POST | Generate AI problem |
| `/api/study-plan/generate` | POST | Generate 4-week plan |
| `/api/notes` | GET/POST | List/create notes |
| `/api/user/stats` | GET | Submission stats per topic |
| `/api/auth/*` | — | NextAuth authentication |

## Database Schema

**User** — email, name, passwordHash, OAuth accounts, submissions, interview sessions, notes, achievements

**Problem** — title, slug, difficulty, description, examples, test cases, constraints, starter code, topics (M:N)

**Submission** — user, problem, code, language, status (ACCEPTED/WRONG_ANSWER/etc.), test results

**InterviewSession** — user, problem, difficulty, status, type (CODING/VOICE/HYBRID/PEER), timeline, player2 support

**Note, StudyMaterial, Achievement** — supplementary features

## Screenshots

_(Add a 30-second demo GIF or screenshots here showing the voice interview or AI code review)_

## License

MIT
