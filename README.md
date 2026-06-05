<div align="center">

<a href="https://github.com/thebuilderlabs/ship-with-ai">
  <img src=".github/banner.svg" alt="Ship with AI — Production-grade coding rules for AI agents" width="100%" />
</a>

<br/>

![GitHub stars](https://img.shields.io/github/stars/thebuilderlabs/ship-with-ai?style=flat-square)
![License](https://img.shields.io/github/license/thebuilderlabs/ship-with-ai?style=flat-square)
![Last commit](https://img.shields.io/github/last-commit/thebuilderlabs/ship-with-ai?style=flat-square)

3 stacks · 24 rules · Works with Cursor, Claude Code, Codex, and any agent that reads `.cursor/rules`, `CLAUDE.md`, or `AGENTS.md`.

[Quick Start](#-quick-start) · [What's Included](#-whats-included) · [Before & After](#-before--after) · [The Guide](#-the-methodology-guide)

</div>

---

AI coding tools generate code that *compiles* but isn't code you'd merge. Missing types. Wrong patterns. 500-line god-files. Security holes you'd catch in review. You fix it manually, every single time.

**Ship with AI** gives your AI agent 24 opinionated, stack-specific rules — so the first output is the code a senior developer would actually write. Typed, tested, split into real files, following real patterns.

---

## 🚀 Quick Start

**Under 2 minutes.** Clone or install, then start prompting.

### Option 1: One-line install (auto-detects your tool)

```bash
# Next.js + shadcn/ui + Tailwind v4
curl -fsSL https://raw.githubusercontent.com/thebuilderlabs/ship-with-ai/main/install.sh | bash -s -- nextjs

# Python + FastAPI
curl -fsSL https://raw.githubusercontent.com/thebuilderlabs/ship-with-ai/main/install.sh | bash -s -- python

# React Native + Expo
curl -fsSL https://raw.githubusercontent.com/thebuilderlabs/ship-with-ai/main/install.sh | bash -s -- react-native
```

The installer auto-detects whether you use Cursor, Claude Code, or Codex. Override with:

```bash
curl -fsSL https://raw.githubusercontent.com/thebuilderlabs/ship-with-ai/main/install.sh | bash -s -- nextjs claude
```

### Option 2: Copy manually

Pick your stack and tool:

| Tool | Next.js 15 | Python FastAPI | React Native Expo |
|------|-----------|---------------|-------------------|
| **Cursor** | `cp -r rules/nextjs-shadcn/.cursor .` | `cp -r rules/python-fastapi/.cursor .` | `cp -r rules/react-native/.cursor .` |
| **Claude Code** | `cp rules/nextjs-shadcn/CLAUDE.md .` | `cp rules/python-fastapi/CLAUDE.md .` | `cp rules/react-native/CLAUDE.md .` |
| **Codex / Agents** | `cp rules/nextjs-shadcn/AGENTS.md .` | `cp rules/python-fastapi/AGENTS.md .` | `cp rules/react-native/AGENTS.md .` |

That's it. Rules are active on your next prompt — no config, no extensions, no setup.

### Supported tools

| Tool | Rule format | How it loads |
|------|------------|-------------|
| **Cursor** | `.cursor/rules/*.mdc` | Auto-loaded from project root |
| **Claude Code** | `CLAUDE.md` | Read on session start |
| **OpenAI Codex** | `AGENTS.md` | Read on session start |
| **GitHub Copilot** | `AGENTS.md` | Supported via agents spec |
| **Any agent** | `AGENTS.md` | Universal markdown format |

---

## 📦 What's Included

Three complete rule sets. Each stack ships 8 rule files + `CLAUDE.md` + `AGENTS.md` (10 files total).

| Stack | Tech | Rules | Details |
|-------|------|:-----:|---------|
| [**Next.js 15**](./rules/nextjs-shadcn/) | shadcn/ui · Tailwind v4 · Drizzle ORM · Postgres | 8 | App Router, RSC, server actions, shadcn patterns, CSS-first Tailwind config |
| [**Python FastAPI**](./rules/python-fastapi/) | SQLAlchemy 2.0 · Pydantic v2 · asyncpg | 8 | Async patterns, dependency injection, Pydantic v2 validation, mapped columns |
| [**React Native Expo**](./rules/react-native/) | Expo SDK 52 · Expo Router · Reanimated | 8 | File-based routing, FlashList, Zustand + TanStack Query, platform patterns |

Every rule is opinionated, includes DO/DON'T code examples, and targets a specific framework version. No generic advice.

---

## ⚡ Before & After

Same prompt. Same model. The only difference is whether Ship with AI rules are loaded.

### Prompt: "Build me a dashboard page" (Next.js)

| | Without Rules | With Ship with AI |
|---|---|---|
| **File count** | 1 file, 371 lines | 8 files, avg 68 lines each |
| **Rendering** | `"use client"` on everything | Server Components by default |
| **Data fetching** | 4 `useEffect` + `fetch` calls | `await` in server component |
| **Type safety** | No types, no loading state | Full TypeScript, Suspense + skeleton loaders |
| **UI** | Inline styles, hand-built dropdown | Tailwind design tokens + shadcn/ui Select |
| **Error handling** | None | `error.tsx` boundary + graceful fallbacks |

### Prompt: "Create a registration endpoint" (FastAPI)

| | Without Rules | With Ship with AI |
|---|---|---|
| **Queries** | SQL injection via f-strings | Parameterized queries (SQLAlchemy ORM) |
| **Passwords** | MD5, unsalted | bcrypt, cost factor 12 |
| **Secrets** | Hardcoded SMTP credentials | Pydantic `Settings` + env variables |
| **Database** | Sync sqlite in async handler | Async SQLAlchemy + asyncpg connection pool |
| **Validation** | Manual `if` checks | Pydantic v2 schemas with field validators |
| **Structure** | Single file | Router → Service → Schema → Model layers |

> Full before/after source code: [`examples/`](./examples)

---

## 📋 Rule Categories

Each stack covers these domains with concrete, copy-paste code examples:

| Category | What It Covers |
|----------|---------------|
| **Architecture** | Project structure, routing patterns, data flow, file organization |
| **Components** | Composition patterns, naming conventions, props design, accessibility |
| **Styling** | CSS methodology, design tokens, responsive patterns, dark mode |
| **Data** | Fetching strategies, state management, caching, API layer patterns |
| **Testing** | Test structure, what to test and what not to, integration patterns |
| **Errors** | Error boundaries, logging, user-facing messages, recovery flows |
| **Security** | Auth patterns, input validation, secrets management, rate limiting |
| **Performance** | Bundle optimization, lazy loading, caching strategies, profiling |

> **Note:** Python/FastAPI uses specialized categories — **models**, **schemas**, **endpoints**, and **async** — instead of components/styling to match backend concerns.

---

## 🔍 Why This Exists

[awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules) has 40K+ stars and 257 rule files — but quality varies wildly. Most paid rule packs are thin (5–10 generic prompts) or untested against real framework versions.

Ship with AI is different:

- **Stack-specific, not generic.** Every rule targets a specific framework version and its real patterns.
- **Opinionated by design.** Rules make choices so your AI doesn't have to guess.
- **DO/DON'T code examples.** Not just descriptions — actual code the AI can pattern-match against.
- **Multi-tool.** Same rules adapted for Cursor (`.mdc`), Claude Code (`CLAUDE.md`), and Codex/agents (`AGENTS.md`).
- **Open source.** Fork it, modify it, use it commercially. MIT licensed.

---

## 📖 The Methodology Guide

The free rules handle the **what** — the specific patterns for each stack.

The guide teaches the **why** — and how to write your own rules for any stack, framework, or team.

**[Ship with AI: The Guide](https://ship-with-ai.netlify.app)** covers:

| Chapter | What You'll Learn |
|---------|-------------------|
| Project Structure | How to organize projects so AI agents produce better code from the start |
| The Rules System | Write, organize, test, and maintain custom rules for any stack |
| Workflow Patterns | 5 patterns used by the most productive AI-assisted developers |
| Common Mistakes | The 20 most common AI coding mistakes — and how to avoid each one |
| Team Workflows | Shared rule sets, AI-aware code review, CI integration |

18,000+ words of practical, code-heavy methodology. Not theory — patterns you can apply today.

**[→ Get the Guide ($49)](https://builderlabs.lemonsqueezy.com/checkout/buy/b40c2e62-8a00-40db-bd0f-dc8b6b4c8dd3)**

---

## 🤝 Contributing

Found a rule that could be better? Have a pattern that works well for your team? PRs welcome.

- Follow the existing format: frontmatter + DO/DON'T examples + code snippets
- One concern per rule file
- Test your rule against the framework version listed in the stack
- Be opinionated — *"it depends"* isn't a useful rule

See the [rules directory](./rules) for the format and existing examples.

---

## 📄 License

[MIT](LICENSE) — use these rules in any project, commercial or otherwise.

---

## ⭐ Star History

If these rules help you ship better code, **[star the repo](https://github.com/thebuilderlabs/ship-with-ai)** — it helps others find it.

<a href="https://star-history.com/#thebuilderlabs/ship-with-ai&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=thebuilderlabs/ship-with-ai&type=Date&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=thebuilderlabs/ship-with-ai&type=Date" />
    <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=thebuilderlabs/ship-with-ai&type=Date" />
  </picture>
</a>
