# AGENTS.md — Next.js 15 + shadcn/ui + Tailwind v4 + Drizzle ORM

> Coding rules for Codex and generic AI agents. Follow these conventions when working in this codebase.

## Stack

- **Framework:** Next.js 15 (App Router, React 19)
- **UI:** shadcn/ui v2 + Radix UI primitives
- **Styling:** Tailwind CSS v4 (CSS-first config, no tailwind.config.js)
- **ORM:** Drizzle ORM with PostgreSQL
- **Validation:** Zod
- **Testing:** Vitest + React Testing Library + Playwright (E2E)

---

## Critical Rules

1. **Server components are the default.** Only add `"use client"` when you need hooks, events, or browser APIs. Push client boundaries to the leaves.

2. **Async request APIs.** In Next.js 15, `cookies()`, `headers()`, `params`, and `searchParams` are async. Always `await` them.

3. **No tailwind.config.js.** Tailwind v4 uses CSS-first configuration via `@theme {}` blocks in your CSS files.

4. **useActionState, not useFormState.** `useFormState` is deprecated in React 19. Use `useActionState` for server action forms.

5. **Never edit `components/ui/`.** These are shadcn/ui files managed by the CLI. Create wrapper components instead.

6. **Every server action: authenticate → validate → mutate → revalidate.** No exceptions.

7. **Use `.safeParse()`, never `.parse()` in actions.** `parse()` throws; `safeParse()` returns a result you can handle.

8. **No arbitrary Tailwind values.** Use the design scale or define tokens in `@theme`. Exception: one-off grid templates and calc expressions.

---

## Architecture

### File Structure
```
app/
├── (marketing)/       # Public pages (landing, pricing, blog)
├── (auth)/            # Auth flows (sign-in, sign-up)
├── (dashboard)/       # Authenticated app
├── api/               # Webhooks only — prefer server actions for mutations
└── layout.tsx         # Root layout: html, body, providers, fonts

components/
├── ui/                # shadcn/ui primitives — DO NOT EDIT
└── ...                # App-specific components

lib/
├── db/
│   ├── index.ts       # Drizzle client: drizzle(process.env.DATABASE_URL!, { schema })
│   ├── schema.ts      # Tables, relations, type exports
│   └── migrations/
├── actions/           # Server actions grouped by domain
├── validators/        # Zod schemas (shared client + server)
├── auth/              # Auth helpers: getCurrentUser(), requireAuth(), requireRole()
└── utils.ts           # cn() and shared utilities
```

### Route Conventions
- One `layout.tsx` per route group. Max 2 nesting levels.
- Every data-fetching segment has `loading.tsx` with `Skeleton` fallback.
- Every route group has `error.tsx` (`"use client"` required).
- Use `not-found.tsx` at route group level.

### Metadata
```tsx
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;  // Await params in Next.js 15
  const post = await getPost(slug);
  return { title: post.title, description: post.excerpt };
}
```

---

## Components

### Composition Pattern
Build features by composing small shadcn primitives (Card + Badge + Button), not mega-components with many props. Max 6-8 props per component.

### Forms
```tsx
"use client";
import { useActionState } from "react";

const [state, formAction] = useActionState(serverAction, { errors: {}, message: "" });

<form action={formAction}>
  <Input name="title" aria-invalid={!!state.errors.title} />
  {state.errors.title && <p className="text-sm text-destructive">{state.errors.title[0]}</p>}
  <SubmitButton>Save</SubmitButton>
</form>
```

### Accessibility Requirements
- Semantic HTML: `<button>`, `<a>`, `<input>` — never `<div onClick>`.
- `<Label htmlFor>` on every input. `aria-label` on every icon button.
- `aria-invalid` + `aria-describedby` for error states.
- `DialogDescription` required (use `sr-only` if visually hidden).

---

## Styling

### Tailwind v4 Config (CSS Only)
```css
@import "tailwindcss";

@theme {
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --color-brand-500: oklch(0.55 0.2 250);
}
```

### Rules
- Use `cn()` for conditional classes. Consumer `className` goes last.
- Use semantic tokens: `bg-background`, `text-foreground`, `text-muted-foreground`, `border-border`.
- Mobile-first responsive: base styles for mobile, add `sm:`/`md:`/`lg:` for larger.
- Use `gap` on containers, not margins on children.
- Use `dvh` not `vh` for mobile viewport.
- Dark mode is automatic via semantic tokens. Use explicit `dark:` only for intentional overrides.

---

## Data Layer

### Drizzle Schema
```ts
export const posts = pgTable("posts", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  authorId: uuid("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [index("posts_author_id_idx").on(table.authorId)]);

export type Post = typeof posts.$inferSelect;
```

### Queries
- Use `db.query.*` (relational) for reads with relations. Use `db.select()` for aggregates.
- Always set `limit`. Use cursor pagination for feeds, offset for admin tables.
- Cast counts: `count(*)::int`.

### Server Actions
```ts
"use server";
export async function createPost(prevState: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireAuth();
  const parsed = schema.safeParse({ title: formData.get("title") });
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors, message: "" };
  await db.insert(posts).values({ ...parsed.data, authorId: user.id });
  revalidatePath("/posts");
  redirect("/posts");
}
```

### Caching
- `cache()` (React): per-request dedup.
- `unstable_cache`: cross-request with `tags` for `revalidateTag()`.
- ISR: `export const revalidate = 60` at page level.

---

## Error Handling

### Pattern
- Expected errors (validation, not-found): return `ActionState` with field errors or message.
- Unexpected errors: throw → error boundary catches → log to Sentry.
- Use `notFound()` for missing resources (sets 404 status).

### ActionState
```ts
type ActionState = { errors: Record<string, string[]>; message: string };
// Success: { errors: {}, message: "" }
// Validation fail: { errors: { title: ["Required"] }, message: "" }
// Server error: { errors: {}, message: "Something went wrong." }
```

### Toasts (Sonner)
- Form validation → inline errors. Successful mutation → `toast.success()`. Server error → `toast.error()`.
- `<Toaster />` in root layout only.

---

## Security

### Authentication
- `lib/auth/` exports `getCurrentUser()`, `requireAuth()`, `requireRole()`.
- Check auth at top of every server action and protected page.
- Middleware: whitelist public routes, redirect unauthenticated users with `callbackUrl`.

### Authorization
- EVERY mutation on a specific resource MUST verify ownership or role.
- Never rely on UI hiding for security.

### Validation
- Validate `searchParams`/`params` with Zod before use.
- `z.coerce.number()` for numeric params. `z.enum()` for filter/sort.
- Validate env vars at startup: `lib/env.ts` with Zod schema.
- Only `NEXT_PUBLIC_*` is client-exposed.

### Rate Limiting
Rate limit: sign-in, password reset, email sends. Use Redis (`@upstash/ratelimit`) for serverless.

### Webhooks
Always verify signatures. Read body as `text()`, not `json()`.

---

## Performance

### Key Patterns
- Server components = zero client JS. Keep `"use client"` on the leaves.
- `dynamic()` with `ssr: false` for heavy components (editors, charts) >50KB.
- `next/image` always. `priority` on LCP image only. `sizes` with `fill`.
- `next/font/google` for fonts. Max 2 families. `display: "swap"`.
- `<Suspense>` boundaries for independent loading sections with `Skeleton` fallbacks.
- Target <200KB first-load JS. Avoid: moment.js, full lodash, full icon sets.

### ISR & Caching
- `revalidate = 60` for time-based ISR.
- `revalidateTag()` / `revalidatePath()` for on-demand revalidation.
- `generateStaticParams` for high-traffic pages.

---

## Testing

### Stack
- **Unit/Integration:** Vitest + React Testing Library
- **E2E:** Playwright

### What to Test
✅ Server actions, hooks, form components, utilities, validators.
❌ shadcn primitives, static pages, CSS, implementation details.

### Conventions
- Colocate tests: `foo.tsx` → `foo.test.tsx`. Playwright in `e2e/`.
- Prefer `getByRole` queries. Use `userEvent` not `fireEvent`.
- Mock `next/navigation`, `next/headers` globally in `vitest.setup.ts`.
- Server action tests: `// @vitest-environment node`.
