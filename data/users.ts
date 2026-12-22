import { db } from "@/db";
import { usersTable } from "@/db/schema";

export async function upsertUser(input: {
  id: string;
  email: string;
  name: string | null;
}): Promise<void> {
  await db
    .insert(usersTable)
    .values(input)
    .onConflictDoUpdate({
      target: usersTable.id,
      set: {
        email: input.email,
        name: input.name,
        updatedAt: new Date(),
      },
    });
}
