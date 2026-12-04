import { escapeHtml, primaryButtonHtml, wrapBrandedEmail } from "@/lib/mail/transactional-templates";
import { money, fmtDateTime, type Currency, type PaymentPlan } from "@/lib/booking/pricing";

/**
 * Booking emails C01, C02 and C03 from Gordana's Master Email Template v1.0 (4 Dec 2026).
 * Wording follows her document. DRY RUN ONLY: nothing here sends mail.
 */
export type BookingEmailData = {
  reference: string;
  firstName: string;
  retreat: string;
  location: string;
  dates: string;
  duration: string;
  guests: number;
  leaderName: string;
  leaderContact: string;
  currency: Currency;
  plan: PaymentPlan;
  balanceSchedule: string;
  termsUrl: string;
  helpUrl: string;
  guestName: string;
  guestEmail: string;
};

const e = escapeHtml;
const sectionTitle = (t: string) => `<p style="margin:22px 0 6px;font-size:12px;letter-spacing:.12em;color:#b08d57;font-weight:600;">${e(t)}</p>`;
const row = (k: string, v: string) => `<tr><td style="padding:3px 12px 3px 0;color:#5b6b60;">${e(k)}</td><td style="padding:3px 0;">${e(v)}</td></tr>`;

export function guestConfirmationEmail(d: BookingEmailData) {
  const c = d.currency;
  const full = d.plan.mode === "full";
  const subject = "Your retreat is confirmed: your next chapter begins";
  const isFree = d.plan.totalMinor === 0;
  const window = isFree
    ? "This demo retreat is free, so nothing was charged and there is nothing to refund."
    : d.plan.windowClosesAt
    ? `You can cancel for a partial refund until ${fmtDateTime(d.plan.windowClosesAt)}. After that time your payment is not refundable under the booking terms.`
    : "The whole amount is non-refundable from the moment you book.";
  const html = wrapBrandedEmail(`
    ${sectionTitle("YOUR NEXT CHAPTER BEGINS")}
    <h2 style="margin:0 0 12px;font-weight:400;">Your retreat is confirmed.</h2>
    <p>Hello ${e(d.firstName)},</p>
    <p>You've made time for yourself, and that's something worth celebrating. We're delighted to confirm your booking for <strong>${e(d.retreat)}</strong>. Something beautiful awaits, and we're so pleased to be part of your journey.</p>
    ${sectionTitle("YOUR BOOKING DETAILS")}
    <table style="font-size:14px;border-collapse:collapse;">
      ${row("Booking reference", d.reference)}${row("Retreat", d.retreat)}${row("Location", d.location)}${row("Dates", d.dates)}${row("Duration", d.duration)}${row("Participants", String(d.guests))}${row("Retreat Leader", d.leaderName)}
    </table>
    ${sectionTitle("YOUR PAYMENT CONFIRMATION")}
    <table style="font-size:14px;border-collapse:collapse;">
      ${row("Total retreat price", money(d.plan.totalMinor, c))}
      ${full ? row("Payment received", money(d.plan.payTodayMinor, c)) + row("Remaining retreat balance", money(0, c)) + row("Payment status", isFree ? "Free demo, nothing charged." : "Paid in full.") : row("40% booking payment received", money(d.plan.payTodayMinor, c)) + row("Remaining balance", money(d.plan.balanceMinor, c))}
    </table>
    ${isFree ? "<p>This demo retreat is free, so no payment was needed.</p>" : full ? "<p>Your retreat booking has been paid in full.</p>" : "<p>Your booking payment forms part of your total retreat price.</p>"}
    <p>${e(window)}</p>
    ${primaryButtonHtml(d.termsUrl, "View Booking & Cancellation Terms")}
    ${full ? "" : `${sectionTitle("YOUR REMAINING BALANCE")}<p>Your remaining balance will be collected directly by your Retreat Leader according to the following payment arrangements: ${e(d.balanceSchedule)}</p><p>Your Retreat Leader will provide the necessary payment instructions.</p>`}
    ${sectionTitle("WHAT HAPPENS NEXT?")}
    <p>Your Retreat Leader will be notified of your booking and will be your point of contact for retreat-specific arrangements and preparation. You can now begin looking forward to your experience.</p>
    ${sectionTitle("TRAVEL WITH PEACE OF MIND")}
    <p>Appropriate travel insurance is mandatory for all Guests booking through Light Path Retreats. If you haven't already arranged your insurance, we recommend doing so as soon as possible. Please ensure your policy covers your destination and the activities included in your retreat.</p>
    <p>If you have questions about your retreat, preparation${full ? "" : " or remaining balance payments"}, please contact your Retreat Leader: ${e(d.leaderContact)}</p>
    <p>For questions about your booking or payment, our Light Path Retreats team is here to help.</p>
    ${primaryButtonHtml(d.helpUrl, "Get Booking Assistance")}
    <p style="margin-top:24px;">Sometimes, the most meaningful step is simply deciding to make time for yourself. You've taken that step. We wish you a beautiful journey ahead.</p>
    <p>With warmth,<br>The Light Path Retreats Team</p>`);
  return { subject, html };
}

export function leaderBookingEmail(d: BookingEmailData) {
  const c = d.currency;
  const subject = `New confirmed booking: ${d.retreat}`;
  const balance = d.plan.balanceMinor > 0;
  const html = wrapBrandedEmail(`
    ${sectionTitle("A NEW GUEST IS JOINING YOUR RETREAT")}
    <p>Hello ${e(d.leaderName)},</p>
    <p>We're delighted to let you know that a new booking has been confirmed for your retreat through Light Path Retreats.</p>
    ${sectionTitle("BOOKING DETAILS")}
    <table style="font-size:14px;border-collapse:collapse;">
      ${row("Booking reference", d.reference)}${row("Retreat", d.retreat)}${row("Dates", d.dates)}${row("Participants", String(d.guests))}
    </table>
    ${sectionTitle("LEAD GUEST DETAILS")}
    <table style="font-size:14px;border-collapse:collapse;">${row("Name", d.guestName)}${row("Email", d.guestEmail)}</table>
    ${sectionTitle("PAYMENT INFORMATION")}
    <table style="font-size:14px;border-collapse:collapse;">
      ${row("Total retreat price", money(d.plan.totalMinor, c))}${row("Guest booking payment received", money(d.plan.payTodayMinor, c))}${row("Remaining balance to collect", money(d.plan.balanceMinor, c))}
    </table>
    ${balance ? `<p>Payment schedule: ${e(d.balanceSchedule)}</p>` : ""}
    <p>The Guest's booking payment has been successfully verified.${balance ? " The remaining balance is to be collected directly by you, in accordance with the agreed payment arrangements." : ""}</p>
    <p>Please provide your Guest with any retreat-specific information they need to prepare for their experience${balance ? ", together with the applicable remaining balance payment instructions" : ""}.</p>
    ${primaryButtonHtml(d.helpUrl, "View Booking Details")}
    <p>If you have any questions about this booking, please contact the Light Path Retreats team.</p>
    <p>Thank you for being part of our growing retreat community. Together, we create meaningful experiences.</p>
    <p>With warmth,<br>The Light Path Retreats Team</p>`);
  return { subject, html };
}
