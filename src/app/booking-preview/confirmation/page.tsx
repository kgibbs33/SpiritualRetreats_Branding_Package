"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { money, fmtDateTime } from "@/lib/booking/pricing";
import { DEMO_RETREAT as R } from "@/lib/booking/demo";

type Saved = { free?: boolean; bookedOn?: string; f: { firstName: string; lastName: string; email?: string; guests: number }; plan: { payTodayMinor: number; balanceMinor: number; mode: string; windowClosesAt: string | null; cancellationWindow: boolean } };

export default function Confirmation() {
  const [s, setS] = useState<Saved | null | undefined>(undefined);
  const [mail, setMail] = useState("");
  const [sent, setSent] = useState<string>("");
  useEffect(() => { const v = sessionStorage.getItem("lp-booking-test"); const o: Saved | null = v ? JSON.parse(v) : null; setS(o);
    if (o) fetch(`/api/booking-preview/email?type=guest&mode=${o.plan.mode === "full" ? "full" : "retainer"}&guests=${o.f.guests}&name=${encodeURIComponent(o.f.firstName)}${o.free ? "&free=1" : ""}`).then((r) => r.text()).then((h) => setMail(h.replace("https://lightpathretreats.com/brand/", "/brand/")));
    if (o && o.f.email && !sessionStorage.getItem("lp-booking-test-sent")) {
      sessionStorage.setItem("lp-booking-test-sent", "1");
      fetch("/api/booking-preview/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: o.f.email, firstName: o.f.firstName, guests: o.f.guests, free: o.free !== false }) })
        .then((r) => r.json()).then((j) => setSent(j.sent ? "sent" : j.reason || "failed")).catch(() => setSent("failed"));
    }; }, []);
  const c = R.currency;
  const step = "bg-white border border-beige rounded-2xl p-4 text-sm";
  return (
    <main className="min-h-[70vh] bg-cream">
      <div className="bg-amber-50 border-b border-amber-200 text-amber-900 text-sm text-center py-2 px-4">TEST MODE: made-up retreat. Payments use a Stripe test card, so no real money is taken and no real booking is created.</div>
      <div className="max-w-2xl mx-auto px-4 py-12">
        {s === undefined ? null : s === null ? (
          <div>
            <h1 className="font-serif text-3xl text-forest mb-3">Nothing to show yet</h1>
            <p className="mb-4">If payment or booking confirmation is pending, we show an accurate pending status instead of a confirmation.</p>
            <Link className="underline" href="/booking-preview">Start a test booking</Link>
          </div>
        ) : (
          <>
            <p className="text-xs tracking-widest text-gold font-semibold mb-2">BOOKING CONFIRMED</p>
            <h1 className="font-serif text-3xl text-forest mb-3">You're one step closer to something meaningful.</h1>
            <p className="mb-6">Thank you for booking your retreat with Light Path Retreats. Your place is confirmed. We hope this experience brings you the space, connection and inspiration you are looking for.</p>
            <div className="bg-white border border-beige rounded-2xl p-5 text-sm mb-6">
              <p className="font-serif text-lg text-forest mb-2">Your booking</p>
              <dl className="grid grid-cols-[170px_1fr] gap-y-1">
                <dt>Booking reference</dt><dd>LPR-TEST-0001</dd>
                <dt>Retreat</dt><dd>{R.name}</dd>
                <dt>Destination</dt><dd>{R.location}</dd>
                <dt>Dates</dt><dd>{R.dates}</dd>
                <dt>Guest</dt><dd>{s.f.firstName} {s.f.lastName} ({s.f.guests})</dd>
                <dt>Amount paid</dt><dd>{money(s.plan.payTodayMinor, c)} (test payment, no real money)</dd>
                {s.plan.balanceMinor > 0 && (<><dt>Remaining balance</dt><dd>{money(s.plan.balanceMinor, c)}, {R.balanceSchedule}</dd></>)}
                {s.plan.windowClosesAt && !s.free && (<><dt>Cancellation window closes</dt><dd>{fmtDateTime(new Date(s.plan.windowClosesAt))}</dd></>)}
                <dt>Retreat organiser</dt><dd>{R.leaderName}, {R.leaderContact}</dd>
              </dl>
            </div>
            <h2 className="font-serif text-xl text-forest mb-3">What happens next?</h2>
            <div className="grid gap-3 mb-8">
              <div className={step}><strong>1. Check your inbox.</strong> Your booking confirmation and payment details will be sent to your email address.</div>
              <div className={step}><strong>2. Get ready for your retreat.</strong> Your retreat organiser will provide the information you need to prepare for your experience.</div>
              <div className={step}><strong>3. Make space for your journey.</strong> Take a moment to look forward to the experience ahead. Your next chapter is beginning.</div>
            </div>
            <h2 className="font-serif text-xl text-forest mb-2">The confirmation email your guest receives</h2>
            <p className="text-sm text-muted mb-3">{sent === "sent" ? `A real test email was just sent to ${s.f.email}. Check your inbox (and spam).` : sent === "address_limit" ? "A test email was already sent to this address in the last hour, so none was sent again." : sent === "rate_limit" ? "Too many test emails right now, so none was sent. This is how the email looks." : sent === "no_sender" ? "No email was sent: the website has no email sender set up yet. This is how it looks." : "No email was sent (email sending is off for this demo). This is how it looks."}</p>
            <iframe title="Confirmation email preview" className="w-full h-[900px] bg-white border border-beige rounded-2xl mb-3" srcDoc={mail} />
            <p className="text-sm mb-8"><a className="underline" href={`/api/booking-preview/email?type=leader&guests=${s.f.guests}${s.free ? "&free=1" : ""}`} target="_blank">See the notification the retreat leader gets</a></p>
            <Link href="/" className="inline-block bg-forest text-cream py-3 px-6 rounded-xl text-sm font-medium">Return to homepage</Link>
            <p className="text-xs text-muted mt-4">The "View my booking" button appears only once a booking management page exists.</p>
            <p className="text-xs text-muted mt-2">Email previews (not sent): <a className="underline" href="/api/booking-preview/email?type=guest&mode=retainer" target="_blank">guest, retainer</a> · <a className="underline" href="/api/booking-preview/email?type=guest&mode=full" target="_blank">guest, full payment</a> · <a className="underline" href="/api/booking-preview/email?type=leader" target="_blank">leader notification</a></p>
          </>
        )}
      </div>
    </main>
  );
}
