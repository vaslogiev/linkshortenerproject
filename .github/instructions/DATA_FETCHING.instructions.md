---
applyTo: "app/**/*.tsx,data/**/*.ts"
---

# Data Fetching Instructions

This document defines the **only** supported way to fetch data in this application. Follow it strictly.

## Principles

1. **Server Components only.** All data fetching happens in Server Components. Client Components must never fetch data directly — they receive it as props.
2. **Helpers only.** Data is fetched through helper functions that live in the `/data` directory. Server Components call these helpers; they never touch the database themselves.
3. **Drizzle is encapsulated.** Helper functions wrap Drizzle ORM queries. Drizzle and raw SQL are used **only** inside `/data` — never in Server Components, Client Components, or anywhere else.

## Directory structure

```
data/
  index.ts        # re-exports all data helpers
  users.ts        # one module per domain/table (e.g. users, links)
```

## Rules

### Must

- Fetch data by calling an async helper from `/data` inside a Server Component:

  ```tsx
  // app/users/page.tsx
  import { getUsers } from "@/data";

  export default async function UsersPage() {
    const users = await getUsers();
    return (
      <ul>
        {users.map((user) => (
          <li key={user.id}>{user.name}</li>
        ))}
      </ul>
    );
  }
  ```

- Define helpers as async functions that wrap Drizzle queries:

  ```ts
  // data/users.ts
  import { db } from "@/db";
  import { usersTable } from "@/db/schema";

  export async function getUsers() {
    return db.select().from(usersTable);
  }

  export async function getUserById(id: number) {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id));
    return user ?? null;
  }
  ```

- Re-export every helper from `data/index.ts` so Server Components import from a single entry point:

  ```ts
  // data/index.ts
  export * from "./users";
  ```

- Name helpers with a verb describing the operation: `getUsers`, `getUserById`, `createLink`, `updateLink`, `deleteLink`.

### Must not

- ❌ Do **not** import `db` or Drizzle (`drizzle-orm`) into Server Components, Client Components, or any file outside `/data`.
- ❌ Do **not** write raw SQL anywhere in the app.
- ❌ Do **not** fetch data in Client Components (no `fetch`, no Drizzle, no direct DB access). Pass data down as props instead.
- ❌ Do **not** fetch data in Server Actions or API routes — if a mutation needs to read data first, put that logic in a `/data` helper and call it from the action/route.
- ❌ Do **not** duplicate query logic in components — if a query already exists as a helper, reuse it.

## Conventions

- Helpers are the single source of truth for how data is read and written. Keep all query logic (filters, ordering, joins, pagination) inside them.
- Keep helpers focused: one helper per operation, with a descriptive name.
- Handle "not found" inside the helper (return `null` or throw) so components stay simple.
- The Drizzle client lives in [db/index.ts](../../db/index.ts) and the schema in [db/schema.ts](../../db/schema.ts). Only `/data` files may import them.

## Enforcement

- Code review: reject any import of `@/db` or `drizzle-orm` outside the `/data` directory.
- When adding a new page or feature, check `/data` first — add a helper there before writing any query in a component.
