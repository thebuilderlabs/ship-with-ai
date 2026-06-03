# Ship with AI

> Production-grade AI coding rules for professional developers. Stop getting generic AI output — get code that matches your stack's best practices.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## What This Is

Three battle-tested rule sets that make AI coding agents (Cursor, Claude Code, GitHub Copilot, Codex) produce dramatically better code for specific stacks. Every rule is opinionated, actionable, and includes DO/DON'T examples.

**This is not another prompt pack.** These are structured, stack-specific rules that teach your AI agent the patterns senior developers actually use.

## Stacks

### 📦 [Next.js 15 + shadcn/ui + Tailwind v4 + Drizzle](./rules/nextjs-shadcn/)
App Router, React Server Components, server actions, shadcn/ui patterns, Tailwind v4 CSS-first config, Drizzle ORM with Postgres.

### 🐍 [Python + FastAPI + SQLAlchemy 2.0 + Pydantic v2](./rules/python-fastapi/)
Async patterns, dependency injection, Pydantic v2 validation, SQLAlchemy 2.0 mapped columns, pytest + httpx testing.

### 📱 [React Native + Expo SDK 52 + Expo Router](./rules/react-native/)
File-based routing, Reanimated animations, FlashList performance, Zustand + TanStack Query, platform-specific patterns.

## Quick Start

### One-liner install

```bash
# Next.js + shadcn
curl -fsSL https://raw.githubusercontent.com/TODO/ship-with-ai/main/install.sh | bash -s -- nextjs

# Python + FastAPI
curl -fsSL https://raw.githubusercontent.com/TODO/ship-with-ai/main/install.sh | bash -s -- python

# React Native + Expo
curl -fsSL https://raw.githubusercontent.com/TODO/ship-with-ai/main/install.sh | bash -s -- react-native
```

Auto-detects your tool (Cursor, Claude Code, Codex). Override with `bash -s -- nextjs claude`.

### Manual install

**Cursor:** `cp -r rules/nextjs-shadcn/.cursor .`
**Claude Code:** `cp rules/nextjs-shadcn/CLAUDE.md .`
**Codex:** `cp rules/nextjs-shadcn/AGENTS.md .`

## What's Inside Each Stack

| File | Purpose |
|------|---------|
| `architecture.mdc` | Project structure, routing, data flow patterns |
| `components.mdc` | Component patterns, composition, naming, accessibility |
| `styling.mdc` | CSS approach, design tokens, responsive patterns |
| `data.mdc` | Data fetching, state management, API patterns |
| `testing.mdc` | Test patterns, what to test, integration tests |
| `errors.mdc` | Error handling, boundaries, logging, recovery |
| `security.mdc` | Auth, validation, secrets, rate limiting |
| `performance.mdc` | Optimization, caching, bundle size, profiling |

Plus `CLAUDE.md` and `AGENTS.md` cross-tool adaptations, and a stack-specific `README.md` with detailed usage instructions.

## See the Difference

Same prompt, same model. Left: without rules. Right: with Ship with AI rules.

### "Build me a dashboard page"

| Without Rules | With Rules |
|---|---|
| 1 file, 371 lines | 8 files, avg 68 lines |
| `"use client"` on everything | Server Component by default |
| 4 `useEffect` + `fetch` | `await` in server component |
| No types, no loading state | Full TypeScript, Suspense + skeletons |
| Inline styles + hand-built dropdown | Tailwind tokens + shadcn Select |

### "Create a registration endpoint"

| Without Rules | With Rules |
|---|---|
| SQL injection via f-strings | Parameterized queries (SQLAlchemy) |
| MD5 passwords, unsalted | bcrypt, cost factor 12 |
| Hardcoded SMTP credentials | Environment variables |
| Sync sqlite in async handler | Async SQLAlchemy + asyncpg |

Full before/after code is in [`examples/`](./examples).

## Why This Exists

[awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules) has 40K+ stars and 257 rules — but quality varies wildly. Most paid rule packs are thin (5-10 generic rules) or untested.

Ship with AI is **opinionated by design**. Every rule is stack-specific, includes DO/DON'T code examples, and is organized to avoid conflicts. If you disagree with a choice, fork it.

## The Methodology Guide

Want to go deeper? **[Ship with AI: The Guide](https://gumroad.com/l/ship-with-ai)** teaches you:

- How to structure projects so AI agents produce better code
- The rules system: write, organize, test, and maintain rules across tools
- 5 workflow patterns used by the most productive AI-assisted developers
- The 20 most common mistakes (and how to avoid them)
- Team workflows: shared rules, code review, CI integration

**18,000+ words of practical, code-heavy methodology.** Not theory — patterns you can apply today.

[→ Get the Guide ($49)](https://gumroad.com/l/ship-with-ai)

## Contributing

Found a bug in a rule? Have a pattern that works better? PRs welcome.

- Follow the existing format (frontmatter, DO/DON'T examples, code snippets)
- One concern per rule file
- Test your rule against the actual framework version listed
- Be opinionated — "it depends" isn't a rule

## License

MIT — use these rules in any project, commercial or otherwise.

## Star History

If these rules help you ship better code, star the repo. It helps others find it.
