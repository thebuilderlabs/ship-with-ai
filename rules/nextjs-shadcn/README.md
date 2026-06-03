# Ship with AI — Next.js 15 Rules Pack

> Production-grade AI coding rules for Next.js 15 + shadcn/ui + Tailwind CSS v4 + Drizzle ORM. Make your AI write code the way a senior engineer would.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## Why This Exists

AI coding assistants are powerful but unopinionated. They'll use `useEffect` + `fetch` when a server component would be better. They'll create `<div onClick>` instead of `<button>`. They'll use arbitrary Tailwind values like `w-[327px]` instead of design tokens.

This rules pack gives your AI assistant the same opinions a senior full-stack engineer would have about the Next.js 15 stack. Every rule is specific, actionable, and backed by real code examples.

## Stack

| Technology | Version | Role |
|------------|---------|------|
| **Next.js** | 15.x | Framework — App Router, RSC, server actions |
| **React** | 19 | UI — `useActionState`, Suspense, streaming |
| **shadcn/ui** | v2 | Component library — Radix primitives, composable |
| **Tailwind CSS** | v4 | Styling — CSS-first config, `@theme`, design tokens |
| **Drizzle ORM** | 0.38+ | Database — PostgreSQL, typed queries, migrations |
| **Zod** | 3.x | Validation — shared schemas, server action inputs |
| **Vitest** | 3.x | Testing — component tests, action tests |
| **Playwright** | latest | E2E testing |

## Quick Start

### Cursor

Copy the `.cursor/rules/` directory into your project root:

```bash
# Clone or download this repo, then:
cp -r .cursor/ /path/to/your/project/.cursor/
```

Cursor automatically detects `.mdc` files. Each rule targets specific file globs — they activate when you're editing matching files (e.g., `components/**/*.tsx` triggers the component rules).

**Tip:** You can selectively copy individual rule files if you don't need the full set.

### Claude Code

Copy `CLAUDE.md` to your project root:

```bash
cp CLAUDE.md /path/to/your/project/
```

Claude Code reads `CLAUDE.md` automatically when working in the project. It's a single consolidated file covering all eight rule areas.

### Codex / OpenAI Agents

Copy `AGENTS.md` to your project root:

```bash
cp AGENTS.md /path/to/your/project/
```

This is a consolidated format optimized for Codex and similar agents that read a single instructions file.

### Windsurf / Other Editors

Most AI-powered editors support Cursor-style `.mdc` rules or a project-level instructions file. Use whichever format your editor supports:

- `.mdc` rules → `.cursor/rules/` (Cursor, Windsurf)
- Single markdown file → `CLAUDE.md` or `AGENTS.md`

---

## What's Included

### Rule Files

| File | Lines | Covers |
|------|-------|--------|
| [`architecture.mdc`](.cursor/rules/architecture.mdc) | ~360 | App Router structure, route groups, layouts, loading/error boundaries, server vs client components, parallel routes, async request APIs, metadata |
| [`components.mdc`](.cursor/rules/components.mdc) | ~430 | shadcn/ui usage, wrap-don't-edit, composition over configuration, forwardRef (React 19), compound components, `useActionState` forms, dialogs, data tables, accessibility |
| [`styling.mdc`](.cursor/rules/styling.mdc) | ~350 | Tailwind v4 CSS-first config, `@theme` blocks, shadcn color system, `cn()` utility, no arbitrary values, responsive (mobile-first), dark mode, spacing, animation, typography |
| [`data.mdc`](.cursor/rules/data.mdc) | ~435 | Drizzle setup, schema design (UUIDs, timestamps, relations), relational queries, query builder, pagination, Zod validation, server action pattern, caching (`cache()`, `unstable_cache`), transactions, migrations |
| [`testing.mdc`](.cursor/rules/testing.mdc) | ~410 | Vitest + Testing Library setup, what to test (and what not to), component tests, query priority, server action tests, hook tests, integration patterns, Playwright E2E, test organization |
| [`errors.mdc`](.cursor/rules/errors.mdc) | ~400 | Expected vs unexpected errors, `ActionState` pattern, `error.tsx` boundaries, `global-error.tsx`, `not-found.tsx`, toast notifications (Sonner), Sentry integration, structured logging |
| [`security.mdc`](.cursor/rules/security.mdc) | ~490 | NextAuth v5 patterns, auth helpers, middleware (whitelist approach), CSRF, defense-in-depth validation, authorization (ownership checks), rate limiting, env validation with Zod, security headers, webhook signature verification |
| [`performance.mdc`](.cursor/rules/performance.mdc) | ~440 | Server components as perf tool, dynamic imports, `next/image`, `next/font`, Suspense streaming, partial prerendering (PPR), ISR, on-demand revalidation, bundle analysis, common bloat fixes |

### Combined Formats

| File | Format | For |
|------|--------|-----|
| [`CLAUDE.md`](CLAUDE.md) | Markdown sections | Claude Code |
| [`AGENTS.md`](AGENTS.md) | Markdown sections | Codex, generic agents |

---

## Key Opinions

This rules pack is deliberately opinionated. These are the choices we've made:

| Decision | Why |
|----------|-----|
| **Server Components by default** | Zero client JS, direct data access, automatic streaming. `"use client"` only at leaf components. |
| **Server actions for mutations** | CSRF protection built-in, progressive enhancement, simpler data flow than API routes. |
| **`useActionState` over `useFormState`** | `useFormState` is deprecated in React 19. |
| **Zod everywhere** | Single validation library shared between client forms and server actions. `.safeParse()` never `.parse()`. |
| **Drizzle over Prisma** | SQL-like API, no runtime overhead, better type inference, smaller bundle. |
| **No arbitrary Tailwind values** | `w-[327px]` breaks design consistency. Use tokens via `@theme` or the default scale. |
| **Cursor-based pagination for feeds** | More reliable than offset for real-time data. Offset OK for admin tables. |
| **UUID primary keys** | Safe for URL exposure, no sequential enumeration, works in distributed systems. |
| **Colocated test files** | `foo.tsx` → `foo.test.tsx` in the same directory. No `__tests__/` folders. |
| **Wrap shadcn, don't edit** | `components/ui/` is CLI-managed. Custom behavior goes in wrapper components. |

If you disagree with a choice, fork and adapt. That's the point of copy-paste rules.

---

## Requirements

- **Node.js** 20+
- **Next.js** 15.x
- **React** 19
- **Tailwind CSS** v4
- **Drizzle ORM** 0.38+
- **TypeScript** 5.5+

---

## Customization

### Adding Your Own Rules

For Cursor, create additional `.mdc` files in `.cursor/rules/`:

```
---
description: "My custom rule for analytics events"
globs: "lib/analytics/**/*.ts"
alwaysApply: false
---

# Analytics Events
[Your rules here]
```

### Removing Rules You Don't Need

Each rule file is independent. Delete any `.mdc` file you don't want. For `CLAUDE.md` / `AGENTS.md`, remove the corresponding section.

### Adapting to Your Auth Provider

The security rules use NextAuth v5 as the example. If you use Clerk, Lucia, or another provider:

1. Replace the auth setup in `security.mdc` / `CLAUDE.md` / `AGENTS.md`
2. Keep the same patterns: `getCurrentUser()`, `requireAuth()`, `requireRole()` helpers
3. Keep the middleware approach: whitelist public routes, protect by default

---

## How It's Built

Every rule follows this structure:

1. **State the principle** — what and why
2. **Show the ✅ DO** — real, copy-pasteable code
3. **Show the ❌ DON'T** — the common mistake the AI would make without the rule
4. **List concrete rules** — specific, testable guidelines

No filler, no "it depends", no hand-waving. If a rule can't be expressed as specific guidance with a code example, it doesn't belong here.

---

## Contributing

Found an inaccuracy? Have a better pattern? PRs welcome.

**Guidelines:**
- One rule per topic. Don't combine unrelated guidance.
- Every rule needs a DO/DON'T code example.
- Be technically accurate — test your code snippets.
- Be opinionated — "prefer X because Y" is better than "you can use X or Y".

---

## License

MIT — use it however you want.
