import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getClientIp } from "@/lib/rate-limit";
import { demoEmailData } from "@/lib/booking/demo";
import { guestConfirmationEmail } from "@/lib/booking/emails";
import { getBrandedConfirmationFromOrNull, resolveMailProvider, sendTransactionalEmail } from "@/lib/mail/send-email";
import { CONTACT_EMAIL } from "@/lib/constants";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PER_EMAIL_PER_HOUR = 1;
const PER_IP_PER_HOUR = 3;
const GLOBAL_PER_HOUR = 40;
const HOUR = 3600_000;
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const reply = (d: unknown, status = 200) => NextResponse.json(d, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

/**
 * Sends ONE clearly labelled TEST confirmation email to the address entered in the public demo form.
 * Off unless DEMO_EMAIL_ENABLED=true. No leader email, no Stripe, no booking is created.
 * Limits (hashed, stored in demo_email_log): 1 per address per hour, 3 per IP per hour, 40 in total per hour.
 */
export async function POST(request: Request) {
  if (process.env.BOOKING_PREVIEW_ENABLED === "false") return reply({ error: "Not found" }, 404);
  if (process.env.DEMO_EMAIL_ENABLED !== "true") return reply({ sent: false, reason: "disabled" });
  const body = await request.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();
  const firstName = String(body?.firstName ?? "").trim().slice(0, 40);
  const guests = Math.min(4, Math.max(1, Number(body?.guests) || 1));
  const free = body?.free !== false;
  if (body?.website) return reply({ sent: false, reason: "invalid" }, 400); // honeypot
  if (!/^[^@\s]{1,64}@[^@\s]{1,190}\.[^@\s]{2,}$/.test(email) || email.length > 254 || /[\r\n,;<>"]/.test(email)) return reply({ sent: false, reason: "invalid_email" }, 400);

  // No working sender configured: say so instead of pretending, and do not use up a rate-limit slot.
  if (resolveMailProvider() === "none" || !getBrandedConfirmationFromOrNull()) return reply({ sent: false, reason: "no_sender" });

  const admin = createAdminClient();
  const since = new Date(Date.now() - HOUR).toISOString();
  const eh = sha("e:" + email);
  const ih = sha("i:" + getClientIp(request));
  const { data: rows, error: qErr } = await admin.from("demo_email_log").select("email_hash, ip_hash").gte("created_at", since).limit(500);
  if (qErr) return reply({ sent: false, reason: "unavailable" }, 503);
  const recent = rows ?? [];
  if (recent.filter((r) => r.email_hash === eh).length >= PER_EMAIL_PER_HOUR) return reply({ sent: false, reason: "address_limit" }, 429);
  if (recent.filter((r) => r.ip_hash === ih).length >= PER_IP_PER_HOUR || recent.length >= GLOBAL_PER_HOUR) return reply({ sent: false, reason: "rate_limit" }, 429);
  // Claim the slot before sending, so a double click cannot send twice.
  const { error: iErr } = await admin.from("demo_email_log").insert({ email_hash: eh, ip_hash: ih });
  if (iErr) return reply({ sent: false, reason: "unavailable" }, 503);

  const data = demoEmailData({ guests, booked: new Date(), firstName: firstName || undefined, free, guestEmail: email });
  const mail = guestConfirmationEmail(data);
  const banner = `<div style="background:#fff7e0;border:1px solid #e6cf8a;color:#7a5a00;padding:10px 14px;margin:0 0 14px;font:14px/1.4 Arial,sans-serif;">TEST EMAIL: you received this because you tried the Light Path Retreats booking demo. The retreat is made up, no payment was taken and nothing was booked.</div>`;
  const html = mail.html.replace(/<body[^>]*>/i, (m) => m + banner);
  const text = "TEST EMAIL: you received this because you tried the Light Path Retreats booking demo. The retreat is made up, no payment was taken and nothing was booked.\n\n" + (mail.html.replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<\/(p|tr|h\d|div)>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\n{3,}/g, "\n\n").trim());
  try {
    await sendTransactionalEmail({
      to: email,
      from: getBrandedConfirmationFromOrNull() ?? undefined,
      replyTo: CONTACT_EMAIL,
      subject: "[TEST] " + mail.subject,
      text,
      html,
    });
  } catch {
    return reply({ sent: false, reason: "send_failed" }, 502);
  }
  return reply({ sent: true });
}
