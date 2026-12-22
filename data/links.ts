import { and, desc, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { linksTable } from "@/db/schema";

export type LinkRecord = {
  id: string;
  originalUrl: string;
  shortCode: string;
  clickCount: number;
  createdAt: Date;
};

const linkColumns = {
  id: linksTable.id,
  originalUrl: linksTable.originalUrl,
  shortCode: linksTable.shortCode,
  clickCount: linksTable.clickCount,
  createdAt: linksTable.createdAt,
};

export async function getLinksForUser(userId: string): Promise<LinkRecord[]> {
  return db
    .select(linkColumns)
    .from(linksTable)
    .where(eq(linksTable.userId, userId))
    .orderBy(desc(linksTable.createdAt));
}

export async function isShortCodeInUse(
  shortCode: string,
  exceptId?: string
): Promise<boolean> {
  const condition = exceptId
    ? and(
        eq(linksTable.shortCode, shortCode),
        ne(linksTable.id, exceptId)
      )
    : eq(linksTable.shortCode, shortCode);
  const [link] = await db
    .select({ id: linksTable.id })
    .from(linksTable)
    .where(condition)
    .limit(1);

  return link !== undefined;
}

export async function createLink(input: {
  userId: string;
  originalUrl: string;
  shortCode: string;
}): Promise<LinkRecord> {
  const [link] = await db
    .insert(linksTable)
    .values(input)
    .returning(linkColumns);

  return link;
}

export async function updateLinkForUser(input: {
  id: string;
  userId: string;
  originalUrl: string;
  shortCode: string;
}): Promise<LinkRecord | null> {
  const [link] = await db
    .update(linksTable)
    .set({
      originalUrl: input.originalUrl,
      shortCode: input.shortCode,
      updatedAt: new Date(),
    })
    .where(and(eq(linksTable.id, input.id), eq(linksTable.userId, input.userId)))
    .returning(linkColumns);

  return link ?? null;
}

export async function deleteLinkForUser(
  id: string,
  userId: string
): Promise<boolean> {
  const [deletedLink] = await db
    .delete(linksTable)
    .where(and(eq(linksTable.id, id), eq(linksTable.userId, userId)))
    .returning({ id: linksTable.id });

  return deletedLink !== undefined;
}

export async function getLinkByShortCode(shortCode: string) {
  const [link] = await db
    .select({ originalUrl: linksTable.originalUrl })
    .from(linksTable)
    .where(eq(linksTable.shortCode, shortCode))
    .limit(1);

  return link ?? null;
}
