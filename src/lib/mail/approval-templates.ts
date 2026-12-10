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

export function listingApprovedEmail(opts: { name: string; retreatTitle: string; membershipUrl: string; founding: boolean }) {
  const subject = "Congratulations: your retreat listing is approved";
  const next = opts.founding
    ? "As one of our Founding Retreat Leaders you can activate your free Bronze Membership, free until 31 March 2027. Once it is active, your listing goes live automatically."
    : "To publish your listing, choose and activate your Membership. Once it is active, your listing goes live automatically.";
  const html = wrapBrandedEmail(`
    <p>Hello ${escapeHtml(opts.name)},</p>
    <p>Congratulations. <strong>${escapeHtml(opts.retreatTitle)}</strong> has been approved.</p>
    <p>${escapeHtml(next)}</p>
    ${primaryButtonHtml(opts.membershipUrl, opts.founding ? "Activate my Founding Membership" : "Choose my Membership")}
    <p style="margin-top:24px;">The link is secure and personal to you. Please do not forward it.</p>
    <p>Warm wishes,<br>The Light Path Retreats team</p>`);
  const text = `Hello ${opts.name},\n\nCongratulations. ${opts.retreatTitle} has been approved.\n\n${next}\n\n${opts.membershipUrl}\n\nThe link is secure and personal to you. Please do not forward it.\n\nWarm wishes,\nThe Light Path Retreats team`;
  return { subject, html, text };
}
