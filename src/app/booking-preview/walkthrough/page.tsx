import Link from "next/link";
import { notFound } from "next/navigation";

export const metadata = { title: "Booking walkthrough (test preview)", robots: "noindex, nofollow" };
export const dynamic = "force-dynamic";
export default function Page() {
  if (process.env.BOOKING_PREVIEW_ENABLED === "false") notFound();
  const box = "bg-white border border-beige rounded-2xl p-5 text-sm";
  return (
    <main className="min-h-[70vh] bg-cream">
      <div className="bg-amber-50 border-b border-amber-200 text-amber-900 text-sm text-center py-2 px-4">TEST MODE: made-up retreat, no payment, no real email, nothing saved.</div>
      <div className="max-w-2xl mx-auto px-4 py-12">
        <p className="text-xs tracking-widest text-gold font-semibold mb-2">WALKTHROUGH FOR GORDANA</p>
        <h1 className="font-serif text-3xl text-forest mb-3">How a guest books a retreat</h1>
        <p className="mb-6">This is a private demo of the booking process using a free, made-up retreat. Use any name and a made-up email. You can try the paid version and the late-booking rules with the test controls on the booking page.</p>
        <div className="grid gap-3 mb-8">
          <div className={box}><strong>1. Your details.</strong> The guest enters name, email, phone and number of guests.</div>
          <div className={box}><strong>2. Review and payment.</strong> The guest sees the retainer or full-payment rule, the cancellation window, the three confirmations and the pay button. In the demo nothing is charged.</div>
          <div className={box}><strong>3. Thank-you page.</strong> Shows the booking reference, retreat details, what happens next, and the confirmation email below it.</div>
          <div className={box}><strong>4. Confirmation email.</strong> Your wording from the Master Email Template (C01 to C03). The demo shows it on the page and does not send it. The retreat leader gets the C02 notification.</div>
        </div>
        <Link href="/booking-preview" className="inline-block bg-forest text-cream py-3 px-6 rounded-xl text-sm font-medium">Start the demo booking</Link>
        <p className="text-xs text-muted mt-6">Shortcuts: <a className="underline" href="/api/booking-preview/email?type=guest&free=1" target="_blank">guest email (free)</a> · <a className="underline" href="/api/booking-preview/email?type=guest&mode=retainer" target="_blank">guest email (paid, retainer)</a> · <a className="underline" href="/api/booking-preview/email?type=leader" target="_blank">leader email</a></p>
      </div>
    </main>
  );
}
