import { escapeHtml, primaryButtonHtml, wrapBrandedEmail } from "@/lib/mail/transactional-templates";

/**
 * DRAFT wording for the two approval emails (Gordana, 1 Dec 2026).
 * NOT wired to any send. Gordana reviews the wording before anything is switched on.
 */

export function registrationApprovedEmail(opts: { name: string; retreatTitle: string; accountUrl: string }) {
  const subject = "Welcome to Light Path Retreats: your registration is approved";
  const html = wrapBrandedEmail(`
    <p>Hello ${escapeHtml(opts.name)},</p>
    <p>Thank you for registering <strong>${escapeHtml(opts.retreatTitle)}</strong>. We have read your registration personally, and we are delighted to welcome you.</p>
    <p>The next step is to create your professional account and prepare your detailed retreat listing. Everything up to this point is free.</p>
    ${primaryButtonHtml(opts.accountUrl, "Create my professional account")}
    <p style="margin-top:24px;">When your listing is complete, you will submit it to us for a final personal review. We will be in touch as soon as we have looked at it.</p>
    <p>Warm wishes,<br>The Light Path Retreats team</p>`);
  const text = `Hello ${opts.name},\n\nThank you for registering ${opts.retreatTitle}. We have read your registration personally, and we are delighted to welcome you.\n\nThe next step is to create your professional account and prepare your detailed retreat listing. Everything up to this point is free.\n\n${opts.accountUrl}\n\nWhen your listing is complete, you will submit it to us for a final personal review.\n\nWarm wishes,\nThe Light Path Retreats team`;
  return { subject, html, text };
}

/** Set to true only when Silver and Gold can really be bought. Gordana's E04 says "where available" and "Do not offer unavailable paid promotional services". */
export const SILVER_GOLD_AVAILABLE = false;

/**
 * E03 (ordinary) and E04 (Founding Offer) from Gordana's Master Email Template, wording kept as written.
 * The individual promotional code of E04 is not built yet: pass `code` only when single-use codes exist.
 * DRY RUN: nothing sends this.
 */
export function listingApprovedEmail(opts: { name: string; retreatTitle: string; membershipUrl: string; founding: boolean; code?: string; silverGold?: boolean }) {
  const subject = "Your retreat is approved \u2014 let's help it shine";
  const e = escapeHtml;
  const silverGold = opts.silverGold ?? SILVER_GOLD_AVAILABLE;
  const label = (t: string) => `<p style="margin:22px 0 6px;font-size:12px;letter-spacing:.12em;color:#b08d57;font-weight:600;">${e(t)}</p>`;
  const opening = `<p>Hello ${e(opts.name)},</p>
    <p>We're delighted to let you know that <strong>${e(opts.retreatTitle)}</strong> has received final approval from Light Path Retreats.</p>
    <p>Thank you for the care and dedication you have put into creating this experience.</p>
    <p>Your retreat is ready for its next chapter.</p>`;
  const closing = `<p>Once your membership has been successfully activated and the applicable publication requirements have been completed, your retreat will be ready to go live.</p>`;
  const sgLine = silverGold ? `<p>If you'd prefer to give your retreat additional visibility, you're also welcome to choose one of our enhanced Silver or Gold memberships.</p><p>Silver and Gold monthly memberships can be cancelled at any time with 30 days' notice. No annual commitment.</p>` : "";
  const codeLine = opts.code ? `<p>Your individual Founding Offer promotional code is:</p><p style="font-size:18px;letter-spacing:.08em;"><strong>${e(opts.code)}</strong></p>` : "";
  const body = opts.founding
    ? `${label("YOUR NEXT CHAPTER")}${opening}
    ${label("WELCOME TO OUR FOUNDING RETREAT COMMUNITY")}
    <p>As one of our eligible Founding Retreat Leaders, you're invited to enjoy complimentary Bronze membership throughout 2027.</p>
    ${codeLine}
    <p>Simply follow the link below to choose and activate your membership. Your Founding Offer will be applied automatically.</p>
    ${sgLine}
    ${primaryButtonHtml(opts.membershipUrl, "Choose My Membership")}
    ${closing}
    <p>We're delighted that you're part of our beginning.</p>
    <p>Together, let's create something meaningful.</p>
    <p>With warmth,<br>The Light Path Retreats Team</p>`
    : `${label("YOUR NEXT CHAPTER")}${opening}
    <p>You can now choose the membership that best supports your journey and the level of visibility you'd like your retreat to receive.</p>
    ${primaryButtonHtml(opts.membershipUrl, "Choose My Membership")}
    ${closing}
    <p>We're looking forward to helping the right people discover the experience you've created.</p>
    <p>Together, let's create something meaningful.</p>
    <p>With warmth,<br>The Light Path Retreats Team</p>`;
  const html = wrapBrandedEmail(body);
  const text = body.replace(/<a [^>]*href="([^"]+)"[^>]*>([^<]*)<\/a>/g, "$2: $1").replace(/<\/p>/g, "\n\n").replace(/<br>/g, "\n").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/\n{3,}/g, "\n\n").trim();
  return { subject, html, text };
}
