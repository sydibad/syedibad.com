import { NextResponse } from "next/server";
import { inquirySchema, type Inquiry } from "../../../lib/validation";
import { sendInquiry } from "../../../lib/mail";
import { isRateLimited } from "../../../lib/rate-limit";

export const runtime = "nodejs";

function turnstileToken(request: Request) {
  return request.headers.get("x-turnstile-token");
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json({ message: "Too many requests. Please try again shortly." }, { status: 429 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }

  const parsed = inquirySchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ message: "Please check your details and try again." }, { status: 400 });
  }

  const inquiry: Inquiry = parsed.data;
  if (inquiry.honeypot) {
    return NextResponse.json({ message: "Thanks." }, { status: 200 });
  }

  const secret = process.env.TURNSTILE_SECRET_KEY;
  const token = turnstileToken(request);
  if (secret && token) {
    try {
      const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret, response: token }),
      });
      const result = await response.json();
      if (!result?.success) {
        return NextResponse.json({ message: "Please complete the security check." }, { status: 400 });
      }
    } catch {
      return NextResponse.json({ message: "Security check unavailable. Try again." }, { status: 503 });
    }
  }

  const lines = [
    `Name: ${inquiry.name}`,
    `Email: ${inquiry.email}`,
    inquiry.channel ? `Channel / website: ${inquiry.channel}` : "",
    inquiry.service ? `Service: ${inquiry.service}` : "",
    inquiry.volume ? `Volume: ${inquiry.volume}` : "",
    "",
    inquiry.message || "(No message)",
  ]
    .filter(Boolean)
    .join("\n");

  const sent = await sendInquiry(process.env.INQUIRY_TO || "hello@syedibad.com", lines);
  if (!sent) {
    return NextResponse.json(
      { message: "Email is not configured yet. Please email hello@syedibad.com directly." },
      { status: 503 },
    );
  }
  return NextResponse.json({ message: "Thanks — I’ll reply within 24 hours." }, { status: 200 });
}
