"use server";

import { randomBytes } from "node:crypto";
import { auth, currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  createLink,
  deleteLinkForUser,
  isShortCodeInUse,
  updateLinkForUser,
  upsertUser,
} from "@/data";
import { createRateLimiter } from "@/lib/rate-limit";

// Per-user sliding window for link mutations. Prevents authenticated
// users from spamming link creation to exhaust the short-code space
// or drive up database load.
const linkMutationLimiter = createRateLimiter({
  limit: 30,
  windowMs: 60_000,
});

const urlSchema = z
  .string()
  .trim()
  .url()
  .refine(
    (value) => {
      try {
        return ["http:", "https:"].includes(new URL(value).protocol);
      } catch {
        return false;
      }
    },
    { message: "Enter a valid http or https URL." }
  );

const shortCodeSchema = z
  .string()
  .trim()
  .min(1, "Enter a short code.")
  .max(12, "Short codes must be 12 characters or fewer.")
  .regex(/^[A-Za-z0-9_-]+$/, "Use only letters, numbers, hyphens, and underscores.");

const linkIdSchema = z
  .string()
  .regex(/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i, "Invalid link ID.");

const createLinkSchema = z.object({
  originalUrl: urlSchema,
  shortCode: z.union([z.literal(""), shortCodeSchema]).optional(),
});

const updateLinkSchema = z.object({
  id: linkIdSchema,
  originalUrl: urlSchema,
  shortCode: shortCodeSchema,
});

const deleteLinkSchema = z.object({
  id: linkIdSchema,
});

type ActionResult = { error: string | null };

function isUniqueConstraintViolation(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  if ("code" in error && error.code === "23505") return true;
  return "cause" in error && isUniqueConstraintViolation(error.cause);
}

export async function createLinkAction(input: {
  originalUrl: string;
  shortCode?: string;
}): Promise<ActionResult> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const { allowed } = linkMutationLimiter.check(userId);
  if (!allowed) {
    return {
      error: "You're creating links too quickly. Please wait a minute and try again.",
    };
  }

  const parsed = createLinkSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid link details." };
  }

  if (
    parsed.data.shortCode &&
    (await isShortCodeInUse(parsed.data.shortCode))
  ) {
    return { error: "That short code is already in use. Choose another one." };
  }

  const clerkUser = await currentUser();
  const email = clerkUser?.primaryEmailAddress?.emailAddress;
  if (!email) {
    return { error: "Your account needs a primary email address to create links." };
  }

  await upsertUser({
    id: userId,
    email,
    name: clerkUser.fullName ?? clerkUser.username ?? null,
  });

  try {
    await createLink({
      userId,
      originalUrl: parsed.data.originalUrl,
      shortCode: parsed.data.shortCode || randomBytes(6).toString("base64url"),
    });
  } catch (error) {
    if (isUniqueConstraintViolation(error)) {
      return { error: "That short code is already in use. Choose another one." };
    }
    throw error;
  }

  revalidatePath("/dashboard");
  return { error: null };
}

export async function updateLinkAction(input: {
  id: string;
  originalUrl: string;
  shortCode: string;
}): Promise<ActionResult> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const { allowed } = linkMutationLimiter.check(userId);
  if (!allowed) {
    return {
      error: "You're making changes too quickly. Please wait a minute and try again.",
    };
  }

  const parsed = updateLinkSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid link details." };
  }

  if (
    await isShortCodeInUse(parsed.data.shortCode, parsed.data.id)
  ) {
    return { error: "That short code is already in use. Choose another one." };
  }

  let link;
  try {
    link = await updateLinkForUser({ ...parsed.data, userId });
  } catch (error) {
    if (isUniqueConstraintViolation(error)) {
      return { error: "That short code is already in use. Choose another one." };
    }
    throw error;
  }
  if (!link) return { error: "This link no longer exists or cannot be edited." };

  revalidatePath("/dashboard");
  return { error: null };
}

export async function deleteLinkAction(input: {
  id: string;
}): Promise<ActionResult> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const { allowed } = linkMutationLimiter.check(userId);
  if (!allowed) {
    return {
      error: "You're making changes too quickly. Please wait a minute and try again.",
    };
  }

  const parsed = deleteLinkSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid link." };
  }

  const deleted = await deleteLinkForUser(parsed.data.id, userId);
  if (!deleted) return { error: "This link no longer exists or cannot be deleted." };

  revalidatePath("/dashboard");
  return { error: null };
}
