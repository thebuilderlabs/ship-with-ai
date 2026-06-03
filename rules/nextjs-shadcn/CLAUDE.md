# CLAUDE.md — Next.js 15 + shadcn/ui + Tailwind v4 + Drizzle ORM

> AI coding rules for Claude Code. Opinionated best practices for the modern Next.js stack.

---

## Architecture — App Router

### Server Components Are the Default
Every component in `app/` is a React Server Component unless marked `"use client"`. Push client directives to the leaves.

```tsx
// ✅ Server component fetches data directly
export default async function DashboardPage() {
  const revenue = await db.query.revenue.findMany();
  return <DashboardChart data={revenue} />;
}

// ❌ Don't make the whole page a client component for one hook
"use client";
export default function DashboardPage() {
  const [data, setData] = useState([]);
  useEffect(() => { fetch("/api/revenue")... }, []);
}
```

**Rule:** If a component needs `useState`, `useEffect`, event handlers, or browser APIs — extract the interactive part into a `"use client"` child and keep the parent as a server component.

### Route Groups
```
app/
├── (marketing)/       # Public — landing, pricing, blog
├── (auth)/            # Auth flows — centered card layout
├── (dashboard)/       # Authenticated app — sidebar layout
├── api/               # Only for webhooks and external integrations
└── layout.tsx         # Root: html, body, providers, fonts
```
- One layout per route group. Max 2 levels of nested layouts.
- Use route groups for shared layouts, not access control. Use middleware for auth.
- Prefer server actions over API routes for mutations.

### Async Request APIs (Next.js 15 Breaking Change)
`cookies()`, `headers()`, `params`, and `searchParams` are async in Next.js 15.

```tsx
// ✅ Always await
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { id } = await params;
  const { q } = await searchParams;
  const cookieStore = await cookies();
}
```

### Loading and Error Boundaries
- Every route segment that fetches data needs `loading.tsx` (use shadcn `Skeleton`).
- Every route group needs `error.tsx` (must be `"use client"`).
- `error.tsx` shows `error.digest` for support reference, never raw error messages.
- Add `not-found.tsx` at route group level.

### Metadata
```tsx
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await db.query.posts.findFirst({ where: ... });
  if (!post) return {};
  return { title: post.title, description: post.excerpt };
}
```
- Use `metadata.title.template` in layouts: `{ default: "App", template: "%s | App" }`.
- Set `metadataBase` in root layout.

---

## Components — shadcn/ui Patterns

### Core Principle: Wrap, Don't Edit
shadcn components live in `components/ui/`. Never edit them directly — they get overwritten on update. Create wrappers:

```tsx
// components/submit-button.tsx
"use client";
import { Button, type ButtonProps } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useFormStatus } from "react-dom";

export function SubmitButton({ children, ...props }: ButtonProps) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} {...props}>
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
      {children}
    </Button>
  );
}
```

### Composition Over Configuration
Build by composing small primitives. If a component has >6-8 props, break it into composed pieces.

### Forms with useActionState (React 19)
```tsx
"use client";
import { useActionState } from "react";

export function CreatePostForm() {
  const [state, formAction] = useActionState(createPost, { errors: {}, message: "" });
  return (
    <form action={formAction} className="space-y-4">
      <Label htmlFor="title">Title</Label>
      <Input id="title" name="title" aria-invalid={!!state.errors.title} />
      {state.errors.title && <p className="text-sm text-destructive">{state.errors.title[0]}</p>}
      <SubmitButton>Create</SubmitButton>
    </form>
  );
}
```

- Use `useActionState` not `useFormState` (deprecated).
- `useFormStatus` only works inside a child of `<form>`, not the same component.

### Accessibility
- Use semantic HTML (`<button>`, `<a>`, `<input>`), never `<div onClick>`.
- Every form input has `<Label>` with `htmlFor`. Every icon button has `aria-label`.
- Use `aria-invalid` + `aria-describedby` for error states.
- Always include `DialogDescription` (use `className="sr-only"` if visually hidden).

---

## Styling — Tailwind CSS v4

### CSS-First Config (No tailwind.config.js)
```css
@import "tailwindcss";

@theme {
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --color-brand-500: oklch(0.55 0.2 250);
  --animate-slide-in: slide-in 0.2s ease-out;
}
```

### shadcn Color System
Use `@theme inline` for tokens that reference CSS variables. Define light/dark values in `:root`/`.dark`.

### cn() Utility
```tsx
// ✅ cn() for conditional classes — consumer className goes last
<div className={cn("rounded-md border p-4", isActive && "border-primary", className)} />

// ❌ String interpolation (doesn't resolve conflicts)
<div className={`rounded-md border ${isActive ? "border-primary" : ""}`} />
```

### No Arbitrary Values
```tsx
// ❌ <div className="w-[327px] text-[13px] bg-[#1a1a2e]" />
// ✅ <div className="w-80 text-sm bg-background" />
```
If you need a custom value, define it in `@theme`. If you use the same arbitrary value twice, it MUST become a token.

### Responsive Design
- Mobile-first. Add breakpoint modifiers for larger screens.
- Use `gap` on flex/grid, not margins on children.
- Use `dvh` not `vh` for mobile viewport height.
- Test at 320px minimum.

### Dark Mode
Use semantic tokens (`bg-background`, `text-foreground`, `text-muted-foreground`). They handle dark mode automatically. Use explicit `dark:` only for intentional design choices.

---

## Data — Server Actions, Drizzle, Caching

### Drizzle Setup
```ts
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schema";
export const db = drizzle(process.env.DATABASE_URL!, { schema });
```
Pass `{ schema }` for the relational query API. For serverless: use `drizzle-orm/neon-http` or `drizzle-orm/vercel-postgres`.

### Schema
- UUID primary keys, `createdAt`/`updatedAt` with timezone, indexes on foreign keys.
- Export `$inferSelect` and `$inferInsert` types.
- Define `relations()` separately for `db.query.*` support.

### Server Actions Pattern
Every action follows: **authenticate → validate → mutate → revalidate**.

```ts
"use server";
export async function createPost(prevState: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const parsed = createPostSchema.safeParse({ title: formData.get("title") });
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors, message: "" };

  await db.insert(posts).values({ ...parsed.data, authorId: user.id });
  revalidatePath("/posts");
  redirect("/posts");
}
```

- Use `.safeParse()`, never `.parse()`.
- `redirect()` throws — call after `try/catch`.
- Check authorization: the user owns the resource or has the right role.

### Caching
- `cache()` from React: deduplicates within a single render.
- `unstable_cache`: cross-request caching with tags for on-demand revalidation.
- Always set `tags` on `unstable_cache` so you can `revalidateTag()` after mutations.

### Pagination
- Cursor-based for feeds, offset for admin tables.
- Always set `limit`. Never fetch unbounded result sets.

---

## Testing — Vitest + Testing Library

### What to Test
✅ Server actions, custom hooks, form logic, utilities, data access.
❌ shadcn primitives, static pages, implementation details, CSS.

### Component Tests
```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

it("renders form fields", () => {
  render(<CreatePostForm />);
  expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /create/i })).toBeInTheDocument();
});
```
- Prefer `getByRole` > `getByLabelText` > `getByText` > `getByTestId`.
- Use `userEvent` over `fireEvent`.
- Use `findBy*` for async, `queryBy*` for asserting absence.

### Server Action Tests
```ts
// @vitest-environment node
// Mock db, auth, cache. Test: unauthenticated, invalid input, success, DB errors.
```

### E2E
Use Playwright for full flows. Separate `e2e/` directory, test database, run against built app.

---

## Errors

### Expected vs Unexpected
- Expected (validation, not-found): return structured error state, don't throw.
- Unexpected (DB failure, null pointer): throw, let boundary catch, log to Sentry.

### ActionState Pattern
```ts
type ActionState = { errors: Record<string, string[]>; message: string };
```
- `.safeParse()` for validation. Map DB constraint errors to friendly messages.
- Success = `{ errors: {}, message: "" }`.
- PostgreSQL: `23505` = unique, `23503` = foreign key.

### Toast Notifications (Sonner)
- Form validation → inline errors. Successful mutation → toast. Non-field error → toast.
- `<Toaster />` in root layout only.

---

## Security

### Auth
- Centralized `lib/auth/` with `getCurrentUser()`, `requireAuth()`, `requireRole()`.
- Auth check at TOP of every server action and protected page.

### Middleware
- Whitelist public routes, protect everything else.
- Save `callbackUrl` for post-login redirect.
- Keep middleware lightweight — Edge Runtime only.

### Input Validation
- Validate `searchParams` and `params` with Zod before use.
- `z.coerce.number()` for numeric params. `z.enum()` for filter/sort.
- Never interpolate user input into SQL.

### Authorization
Every mutation that targets a resource MUST verify the user owns it or has the right role. Never rely on hiding UI elements.

### Secrets
Validate all env vars with Zod at startup (`lib/env.ts`). Only `NEXT_PUBLIC_*` is client-exposed.

### Rate Limiting
Rate limit sign-in, password reset, email sends. Use Redis for serverless.

---

## Performance

### Dynamic Imports
```tsx
const Editor = dynamic(() => import("@/components/editor"), {
  loading: () => <Skeleton className="h-64" />,
  ssr: false,
});
```
Use for components >50KB not needed above the fold.

### Images
- Always `next/image`. `priority` on LCP image only. `sizes` with `fill`.
- Configure `remotePatterns` for external domains.

### Fonts
- `next/font/google` only. Max 2 families. `display: "swap"`. Define once in root layout.

### Streaming
Wrap independently loading sections in `<Suspense>` with `Skeleton` fallbacks. Don't fetch everything at page level serially.

### ISR
- `revalidate = 60` for time-based. `revalidateTag()` for on-demand.
- `generateStaticParams` for high-traffic pages at build time.

### Bundle
Target <200KB first-load JS. Run `@next/bundle-analyzer` before releases. Avoid moment.js, full lodash, full icon sets.
