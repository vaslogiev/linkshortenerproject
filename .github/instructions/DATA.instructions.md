---
applyTo: "app/actions/**/*.ts,data/**/*.ts,components/**/*.tsx"
---

# Data Mutation Instructions

> **All data mutations in this app are performed exclusively through Server Actions.**
> No direct database access from components, no mutation Route Handlers, no raw SQL anywhere in app code.

## Non-Negotiable Rules

1. **Server Actions only.** Every create, update, and delete goes through a Server Action (a function marked `'use server'`). Never mutate data from a Server Component, Client Component, or Route Handler.
2. **Strictly typed arguments.** Server Action arguments are explicit TypeScript types — never `FormData`. Callers pass plain objects and values, not raw form data.
3. **Called from Client Components.** Server Actions are invoked from Client Components — via a form `action`, `useActionState`, or an event handler wrapped in `startTransition`.
4. **Actions delegate to `/data` helpers.** A Server Action never touches the database itself. It checks auth, validates input with Zod, calls a helper function from the `data/` directory, then revalidates the affected routes.
5. **`/data` helpers wrap Drizzle.** All database access lives in helper functions in `data/` that wrap Drizzle ORM queries. Helpers never run raw SQL, and nothing outside `data/` imports Drizzle or the db instance.
6. **Zod validation.** Every argument passed to a Server Action is validated with a Zod schema before it is used. Never trust raw input — actions are public endpoints.
7. **Auth first.** Call `await auth()` at the top of every Server Action (see [AUTH.instructions.md](./AUTH.instructions.md)). Rendering a form only for signed-in users is not a security boundary.

## Directory Layout

```
data/                  # db helper functions — the ONLY place Drizzle is used
  users.ts
  links.ts
app/
  actions/             # Server Actions ('use server')
  ...
components/            # Client Components that call the actions
```

## Server Actions (`app/actions/`)

Every Server Action file:

- Starts with the `'use server'` directive.
- Exports async functions with **explicit, strictly typed arguments** (a Zod-inferred type or an interface). Never `FormData`.
- Calls `await auth()` first and throws `Unauthorized` when not signed in.
- Validates its arguments with a Zod schema (`parse` or `safeParse`) before doing anything else.
- Delegates all database work to a helper from `data/` — it never imports `db` or Drizzle.
- Calls `revalidatePath` / `revalidateTag` after a successful mutation so the UI reflects the change.
- Returns serializable values shaped for the UI, never raw database rows.

```typescript
// app/actions/users.ts
"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createUser, deleteUser } from "@/data/users";

const createUserSchema = z.object({
  name: z.string().min(1).max(255),
  age: z.number().int().positive(),
  email: z.string().email().max(255),
});

export async function createUserAction(input: z.infer<typeof createUserSchema>) {
  const { isAuthenticated } = await auth();
  if (!isAuthenticated) throw new Error("Unauthorized");

  const parsed = createUserSchema.parse(input); // throws on invalid input
  await createUser(parsed);

  revalidatePath("/users");
}

export async function deleteUserAction(userId: number) {
  const { isAuthenticated } = await auth();
  if (!isAuthenticated) throw new Error("Unauthorized");

  await deleteUser(userId);

  revalidatePath("/users");
}
```

## Data Helpers (`data/`)

- One file per domain (`data/users.ts`, `data/links.ts`, ...).
- Each function wraps a single Drizzle query (`insert`, `update`, `delete`, `select`).
- Arguments and return values are typed; return the row(s) the action needs.
- No raw SQL, no `sql` template tags, no direct `db.execute` calls.
- No auth or validation logic here — helpers are pure data access. Auth and validation live in the Server Action.

```typescript
// data/users.ts
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { usersTable } from "@/db/schema";

export async function createUser(input: {
  name: string;
  age: number;
  email: string;
}) {
  const [user] = await db.insert(usersTable).values(input).returning();
  return user;
}

export async function deleteUser(id: number) {
  await db.delete(usersTable).where(eq(usersTable.id, id));
}
```

## Client Components

Client Components are the only place Server Actions are invoked. Call them with a typed object — never pass `FormData` to the action.

```tsx
// components/CreateUserForm.tsx
"use client";

import { useState, useTransition } from "react";
import { createUserAction } from "@/app/actions/users";

export function CreateUserForm() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      try {
        await createUserAction({
          name: String(formData.get("name")),
          age: Number(formData.get("age")),
          email: String(formData.get("email")),
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="name" required />
      <input name="age" type="number" required />
      <input name="email" type="email" required />
      <button type="submit" disabled={isPending}>
        {isPending ? "Saving..." : "Create user"}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
```

## What Not To Do

- ❌ `export async function createUser(formData: FormData)` — no `FormData` arguments.
- ❌ Calling `db.insert(...)` from a component, page, or Route Handler.
- ❌ Running raw SQL (`db.execute(sql\`...\`)`) anywhere.
- ❌ Mutating data from a Server Component or a `GET`/`POST` Route Handler.
- ❌ Using action arguments without Zod validation.
- ❌ Returning full database rows from an action — shape the response for the UI.

## References

- [AUTH.instructions.md](./AUTH.instructions.md) — auth rules for Server Actions (`await auth()` first)
- Next.js docs: [Server Actions and Mutations](https://nextjs.org/docs/app/guides/server-actions)
- Drizzle docs: [Insert / Update / Delete](https://orm.drizzle.team/docs/insert)
