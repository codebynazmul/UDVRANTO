import { NextResponse } from "next/server";
import { Resend } from "resend";
import { consumeRequestLimit, trustedClientIdentifier } from "@/lib/recruitment-store";
import { readBoundedBody, RequestBodyTooLarge } from "@/lib/request-body";

/**
 * Contact form submission endpoint.
 *
 * Accepts a JSON body: { name, email, company, budget, message }
 *
 * Email delivery is handled by Resend (https://resend.com).
 *
 * ENV vars (set these in your Vercel project → Settings → Environment Variables):
 *
 *   RESEND_API_KEY="re_xxxxxxxxxxxx"        // REQUIRED — get it from resend.com/api-keys
 *   CONTACT_FROM="UDVRANTO <noreply@udvranto.com>" // optional override for the From: header
 *   CONTACT_INBOX="hello@udvranto.com"      // optional override for the To: header
 *
 * Set RESEND_API_KEY to enable delivery.
 *
 * NOTE: The "from" address must be on a domain you have verified in Resend.
 *   - For testing without verifying a domain, use "onboarding@resend.dev"
 *     (Resend's shared test sender) as CONTACT_FROM.
 *   - For production with hello@udvranto.com, add + verify the udvranto.com
 *     domain in Resend's dashboard (requires adding 3 DNS records).
 */

type ContactPayload = {
  name?: string;
  email?: string;
  company?: string;
  budget?: string;
  message?: string;
  // honeypot — bots will fill `website`, humans won't
  website?: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Lazily instantiate Resend so the route still works in dev without an API key.
let resendClient: Resend | null = null;
function getResend(): Resend | null {
  if (!process.env.RESEND_API_KEY) return null;
  if (!resendClient) resendClient = new Resend(process.env.RESEND_API_KEY);
  return resendClient;
}

export async function POST(request: Request) {
  let body: ContactPayload;
  try {
    const boundedBody = await readBoundedBody(request, 16 * 1024);
    const input = await boundedBody.json();
    if (!input || typeof input !== "object" || Array.isArray(input) ||
      ["name", "email", "company", "budget", "message", "website"].some(
        (key) => input[key] !== undefined && typeof input[key] !== "string",
      )) {
      return NextResponse.json({ ok: false, error: "Invalid contact fields." }, { status: 400 });
    }
    body = input;
  } catch (error) {
    if (error instanceof RequestBodyTooLarge) {
      return NextResponse.json({ ok: false, error: "Inquiry is too large." }, { status: 413 });
    }
    return NextResponse.json(
      { ok: false, error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  // Honeypot — silently succeed to confuse bots
  if (body.website && body.website.trim() !== "") {
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim();
  const message = (body.message ?? "").trim();

  if (!name || name.length < 2) {
    return NextResponse.json(
      { ok: false, error: "Please provide your name." },
      { status: 422 }
    );
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please provide a valid email address." },
      { status: 422 }
    );
  }
  if (!message || message.length < 10) {
    return NextResponse.json(
      { ok: false, error: "Please tell us a bit more about your project." },
      { status: 422 }
    );
  }

  const inbox = process.env.CONTACT_INBOX ?? "hello@udvranto.com";
  const fromAddress =
    process.env.CONTACT_FROM ?? "UDVRANTO <noreply@udvranto.com>";

  const payload = {
    subject: `New project inquiry from ${name}${
      body.company ? ` (${body.company})` : ""
    }`,
    text: [
      `Name: ${name}`,
      `Email: ${email}`,
      `Company: ${body.company ?? "—"}`,
      `Budget: ${body.budget ?? "—"}`,
      "",
      "Message:",
      message,
    ].join("\n"),
  };

  const resend = getResend();
  if (!resend) {
    return NextResponse.json({ ok: false, error: "Email delivery is unavailable." }, { status: 503 });
  }

  try {
    const client = trustedClientIdentifier(request);
    if (!(await consumeRequestLimit("contact", 60, 900)) ||
      (client && !(await consumeRequestLimit("contact-client", 6, 900, client)))) {
      return NextResponse.json(
        { ok: false, error: "Too many inquiries. Try again shortly." },
        { status: 429, headers: { "Retry-After": "900" } },
      );
    }
    const { error } = await resend.emails.send({
      from: fromAddress,
      to: inbox,
      replyTo: email,
      subject: payload.subject,
      text: payload.text,
    });

    if (error) {
      console.error("[contact] Resend rejected inquiry", error.name);
      return NextResponse.json({ ok: false, error: "Email delivery failed." }, { status: 502 });
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    console.error("[contact] Email provider request failed");
    return NextResponse.json({ ok: false, error: "Email delivery failed." }, { status: 502 });
  }
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    message: "Contact endpoint is live. Send a POST to submit an inquiry.",
  });
}
