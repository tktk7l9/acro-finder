"use server";

import { headers } from "next/headers";
import { Resend } from "resend";
import { type ContactFormState, validateContactField } from "@/lib/contact-state";

function readField(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

// In-memory fixed-window rate limit. On serverless it is per-instance, but it
// still blocks rapid repeats (spam / Resend quota waste) to a single instance.
const RATE_LIMIT = { perIp: 3, global: 20, windowMs: 10 * 60_000 };

// Upper bound on one call to the Resend API. The SDK's fetch has no timeout of its
// own, so a stalled connection would keep the Server Action (and the user's
// "送信中…") hanging until the Worker gives up. An aborted request surfaces as the
// SDK's `error` result and is reported as "server" like any other failure.
const RESEND_TIMEOUT_MS = 15_000;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function takeRateSlot(key: string, limit: number): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    // Drop expired buckets, or every address that ever wrote stays in memory.
    for (const [k, b] of rateBuckets) if (b.resetAt <= now) rateBuckets.delete(k);
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_LIMIT.windowMs });
    return true;
  }
  if (bucket.count >= limit) return false;
  bucket.count += 1;
  return true;
}

async function isRateLimited(): Promise<boolean> {
  const h = await headers();
  // cf-connecting-ip is set by Cloudflare and cannot be forged by the client. The first
  // x-forwarded-for entry is whatever the client sent (Cloudflare appends to it), so it
  // only serves as a fallback for local dev; trusting it first let a bot rotate the
  // header to dodge the per-IP limit.
  const ip =
    h.get("cf-connecting-ip")?.trim() ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "unknown";
  // Per IP first: a blocked sender's retries must not use up everyone's shared slots.
  if (!takeRateSlot(`contact:ip:${ip}`, RATE_LIMIT.perIp)) return true;
  return !takeRateSlot("contact:global", RATE_LIMIT.global);
}

export async function submitContactForm(
  _prevState: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  // Honeypot — silently succeed for bots.
  const honeypot = formData.get("website");
  if (typeof honeypot === "string" && honeypot.length > 0) {
    return { status: "success", fieldErrors: {}, formError: null };
  }

  const name = readField(formData, "name");
  const email = readField(formData, "email");
  const subject = readField(formData, "subject");
  const message = readField(formData, "message");

  const fieldErrors: ContactFormState["fieldErrors"] = {};
  if (!validateContactField("name", name)) fieldErrors.name = true;
  if (!validateContactField("email", email)) fieldErrors.email = true;
  if (!validateContactField("subject", subject)) fieldErrors.subject = true;
  if (!validateContactField("message", message)) fieldErrors.message = true;

  if (Object.keys(fieldErrors).length > 0) {
    return { status: "error", fieldErrors, formError: null };
  }

  // After validation, so that typos never lock a visitor out.
  if (await isRateLimited()) {
    return { status: "error", fieldErrors: {}, formError: "rate" };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.RESEND_TO_EMAIL;
  if (!apiKey || !to) {
    return { status: "error", fieldErrors: {}, formError: "config" };
  }
  // `||`, not `??`: a secret that is set but blank must fall back too, or Resend
  // is asked to send from "" and every submission fails with a server error.
  const from = process.env.RESEND_FROM_EMAIL || "ACRO/FINDER <onboarding@resend.dev>";

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send(
      {
        from,
        to,
        replyTo: email,
        subject: `[ACRO/FINDER 掲載] ${subject}`,
        text: [
          `お名前: ${name}`,
          `メール: ${email}`,
          `ご用件: ${subject}`,
          "",
          "メッセージ:",
          message,
        ].join("\n"),
      },
      { signal: AbortSignal.timeout(RESEND_TIMEOUT_MS) },
    );

    if (error) {
      console.error("[owners contact] Resend error:", error);
      return { status: "error", fieldErrors: {}, formError: "server" };
    }

    return { status: "success", fieldErrors: {}, formError: null };
  } catch (err) {
    console.error("[owners contact] unexpected error:", err);
    return { status: "error", fieldErrors: {}, formError: "server" };
  }
}
