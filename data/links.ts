import { eq } from "drizzle-orm";
import { linksTable } from "@/db/schema";

export async function getLinkByShortCode(shortCode: string) {
  const { db } = await import("@/db");
  const [link] = await db
    .select({ originalUrl: linksTable.originalUrl })
    .from(linksTable)
    .where(eq(linksTable.shortCode, shortCode))
    .limit(1);

  return link ?? null;
}
