---
applyTo: "**/*.ts,**/*.tsx"
---

# Authentication Instructions

> **All authentication and authorization in this app is handled exclusively by Clerk.**
> Do not implement auth any other way: no custom sessions, no hand-rolled cookies or JWT libraries, no NextAuth, no custom middleware guards, no client-side-only checks as a security boundary.

## Non-Negotiable Rules

1. **Clerk only.** Every auth decision — sign-in, sign-up, session state, user identity, permissions — goes through Clerk. Never store or trust your own session state.
2. **Use the skill.** Any time Clerk-related code is generated for this app, load and follow the `clerk-nextjs-patterns` skill (`.agents/skills/clerk-nextjs-patterns`). Its `references/` folder covers server vs client, route protection, API routes, Server Actions, and caching. This app is on `@clerk/nextjs` 7.x (Core 3): `isAuthenticated`, `sessionStatus`, `<Show>`, and `await auth.protect()` are all available.
3. **Server vs client APIs — never mix.**
   - Server Components / Route Handlers / Server Actions: `import { auth } from '@clerk/nextjs/server'` and **always `await auth()`** (forgetting the `await` yields `undefined`).
   - Client Components: `import { useAuth, useUser } from '@clerk/nextjs'` (hooks are synchronous).
4. **Protect every resource where it runs.** Call `await auth.protect()` at the top of each page, Route Handler, and Server Function. A check in a layout is an addition, never a substitute — Next.js doesn't always re-render a layout when the page under it changes.
5. **Keep `clerkMiddleware()` bare** in `proxy.ts`. It only lets Clerk read the session; it does not decide which routes need auth. Do not add route logic or `createRouteMatcher` (deprecated in `@clerk/nextjs` 7) to it. Keep the `'/(api|trpc)(.*)'` matcher entry — without it, `auth()` has no session on API routes.
6. **Cache Components.** This app sets `cacheComponents: true` in `next.config.ts`. Never call `auth()` or `currentUser()` inside `'use cache'` — read the ID outside and pass it in as an argument (arguments are part of the cache key, so each user gets their own entry). Wrap auth-dependent UI in `<Suspense>`.
7. **HTTP codes.** `401` = not signed in, `403` = signed in but lacks permission.

## Patterns

### Server Component — read auth state

```tsx
import { auth } from '@clerk/nextjs/server'
import { Suspense } from 'react'

async function Greeting() {
  const { isAuthenticated, userId } = await auth() // MUST await
  if (!isAuthenticated) return <p>Not signed in</p>
  return <p>Hello {userId}</p>
}

export default function Page() {
  return (
    <Suspense>
      <Greeting />
    </Suspense>
  )
}
```

### Protect a page

```tsx
// app/dashboard/page.tsx
import { auth } from '@clerk/nextjs/server'

export default async function Page() {
  await auth.protect()
  return <h1>Dashboard</h1>
}
```

Add `app/dashboard/loading.tsx` next to it — Cache Components requires the `<Suspense>` boundary that `loading.tsx` provides.

### Protect a Route Handler

```typescript
// app/api/links/route.ts
import { auth } from '@clerk/nextjs/server'

export async function GET() {
  const { userId } = await auth.protect()
  return Response.json({ userId })
}
```

`auth.protect()` returns `404` from a Route Handler when signed out. To return `401` instead, check `isAuthenticated` from `await auth()` and respond yourself.

### Protect a Server Action

Server Actions are public endpoints — always verify auth at the start.

```typescript
'use server'
import { auth } from '@clerk/nextjs/server'

export async function createLink(formData: FormData) {
  const { isAuthenticated, userId } = await auth()
  if (!isAuthenticated) throw new Error('Unauthorized')

  // mutation logic
}
```

### Conditional rendering

Use `<Show>` from `@clerk/nextjs`. Wrap it in `<Suspense>` when rendered in a Server Component.

```tsx
import { Show } from '@clerk/nextjs'
import { Suspense } from 'react'

export function AuthNav() {
  return (
    <Suspense>
      <Show when="signed-in" fallback={<p>Please sign in</p>}>
        <UserButton />
      </Show>
    </Suspense>
  )
}
```

### User-scoped caching

```tsx
import { auth } from '@clerk/nextjs/server'
import { cacheTag } from 'next/cache'
import { Suspense } from 'react'

async function getLinks(userId: string) {
  'use cache'
  cacheTag(`user-${userId}`)
  return db.query.links.findMany({ where: eq(links.userId, userId) })
}

async function Links() {
  const { userId } = await auth()
  if (!userId) return <p>Not signed in</p>
  return <LinksList data={await getLinks(userId)} />
}

export default function LinksPage() {
  return (
    <Suspense>
      <Links />
    </Suspense>
  )
}
```

## User Identity & Database

- The Clerk `userId` is the source of truth for identity. Store it (e.g., as a `text` column) when linking database rows to a user.
- To sync Clerk users into the database, use Clerk webhooks (see the `clerk-webhooks` skill) — never derive identity from client input.

## References

- Skill: `.agents/skills/clerk-nextjs-patterns/SKILL.md` and its `references/` folder
- Clerk Next.js docs: https://clerk.com/docs/reference/nextjs/overview
