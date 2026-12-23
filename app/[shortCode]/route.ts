import { getLinkByShortCode } from "@/data";
import { createRateLimiter } from "@/lib/rate-limit";

// Per-IP sliding window for the public redirect endpoint. This limits
// short-code enumeration (404 vs 302 probing) and DB hammering.
const redirectLimiter = createRateLimiter({
  limit: 60,
  windowMs: 60_000,
});

function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first;
  }
  return (
    request.headers.get("x-real-ip") ??
    request.headers.get("cf-connecting-ip") ??
    "unknown"
  );
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ shortCode: string }> }
) {
  const { shortCode } = await params;

  const { allowed, retryAfterSeconds } = redirectLimiter.check(
    getClientIp(request)
  );
  if (!allowed) {
    return new Response("Too Many Requests", {
      status: 429,
      headers: { "Retry-After": String(retryAfterSeconds) },
    });
  }

  const link = await getLinkByShortCode(shortCode);

  if (!link) {
    return new Response("Not Found", { status: 404 });
  }

  let targetUrl: URL;
  try {
    targetUrl = new URL(link.originalUrl);
  } catch {
    return new Response("Invalid redirect target", { status: 500 });
  }

  if (targetUrl.protocol !== "http:" && targetUrl.protocol !== "https:") {
    return new Response("Invalid redirect target", { status: 500 });
  }

  return Response.redirect(targetUrl, 307);
}
