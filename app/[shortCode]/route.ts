import { getLinkByShortCode } from "@/data";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ shortCode: string }> }
) {
  const { shortCode } = await params;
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
