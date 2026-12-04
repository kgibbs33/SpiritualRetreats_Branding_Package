"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { planPayment, money, fmtDateTime } from "@/lib/booking/pricing";
import { DEMO_RETREAT as R } from "@/lib/booking/demo";

const input = "w-full px-3 py-2.5 rounded-lg border border-beige bg-white text-sm";

export function BookingFlow() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [f, setF] = useState({ firstName: "", lastName: "", email: "", phone: "", guests: 1 });
  const [err, setErr] = useState("");
  const [terms, setTerms] = useState(false);
  const [insurance, setInsurance] = useState(false);
  const [adult, setAdult] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [bookedOn, setBookedOn] = useState("2026-12-04");
  const [fullOnly, setFullOnly] = useState(false);
  const [free, setFree] = useState(true);

  const plan = useMemo(
    () => planPayment({ totalMinor: free ? 0 : R.pricePerPersonMinor * f.guests, start: R.start, booked: new Date(bookedOn + "T12:00:00Z"), fullPaymentOnly: fullOnly }),
    [f.guests, bookedOn, fullOnly, free]
  );
  const c = R.currency;

  function next(e: React.FormEvent) {
    e.preventDefault();
    if (!f.firstName.trim() || !f.lastName.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email) || !/^\+\d[\d\s-]{6,}$/.test(f.phone.trim()))
      return setErr("Please add your name, a valid email and a phone number with the international dialling code (for example +44).");
    setErr(""); setStep(2);
  }

  function pay() {
    if (!terms || !insurance || !adult) return setErr("Please tick the three confirmations to continue.");
    // TEST MODE: nothing is charged and nothing is stored. The confirmation page reads this from the browser only.
    sessionStorage.removeItem("lp-booking-test-sent"); sessionStorage.setItem("lp-booking-test", JSON.stringify({ f, plan: { ...plan, windowClosesAt: plan.windowClosesAt?.toISOString() ?? null }, bookedOn, free }));
    router.push("/booking-preview/confirmation");
  }

  return (
    <main className="min-h-[70vh] bg-cream">
      <div className="bg-amber-50 border-b border-amber-200 text-amber-900 text-sm text-center py-2 px-4">
        TEST MODE: this is a preview with a made-up retreat. No payment is taken and no booking is created.
      </div>
      <div className="max-w-5xl mx-auto px-4 py-10 grid gap-8 md:grid-cols-[1fr_320px]">
        <section>
          <p className="text-xs tracking-widest text-gold font-semibold mb-2">STEP {step} OF 3 · {step === 1 ? "YOUR DETAILS" : "REVIEW & PAYMENT"}</p>
          <h1 className="font-serif text-3xl text-forest mb-2">{step === 1 ? "Your next chapter begins here." : "Secure your place."}</h1>
          <p className="text-muted mb-6">
            {step === 1 ? "You're one step closer to making time for yourself. Review your retreat details and complete your booking information below." : "Review your booking and payment details before completing your reservation."}
          </p>
          {err && <p role="alert" className="mb-4 text-sm text-red-700">{err}</p>}

          {step === 1 && (
            <form onSubmit={next} className="grid gap-3 sm:grid-cols-2">
              <input className={input} placeholder="First name" value={f.firstName} onChange={(e) => setF({ ...f, firstName: e.target.value })} />
              <input className={input} placeholder="Last name" value={f.lastName} onChange={(e) => setF({ ...f, lastName: e.target.value })} />
              <input className={input} type="email" placeholder="Email address" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
              <input className={input} placeholder="Telephone with dialling code, e.g. +44 7700 900000" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
              <label className="sm:col-span-2 text-sm">Number of guests
                <select className={input + " mt-1"} value={f.guests} onChange={(e) => setF({ ...f, guests: Number(e.target.value) })}>
                  {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <p className="sm:col-span-2 text-xs text-muted">We only ask for what we need to process your booking.</p>
              <button className="sm:col-span-2 bg-forest text-cream py-3 rounded-xl text-sm font-medium">Continue to review & payment</button>
            </form>
          )}

          {step === 2 && (
            <div className="grid gap-5">
              <div className="bg-white border border-beige rounded-2xl p-5 text-sm">
                {free ? (
                  <p className="font-medium text-forest">This demo retreat is free, so no payment is needed. On a paid retreat this box explains the 40% retainer or full-payment rule.</p>
                ) : plan.mode === "retainer" ? (
                  <>
                    <p className="font-medium text-forest mb-1">Secure your place with a 40% retainer.</p>
                    <p>Your retainer becomes non-refundable after the applicable 72-hour cancellation window. The remaining balance is payable directly to your retreat organiser in accordance with your booking terms.</p>
                  </>
                ) : (
                  <>
                    <p className="font-medium text-forest mb-1">Full payment is required for this booking.</p>
                    {!plan.cancellationWindow && <p className="font-medium">The whole amount is non-refundable from the moment you book.</p>}
                  </>
                )}
                <p className="mt-3">{R.balanceSchedule && plan.mode === "retainer" ? R.balanceSchedule : ""}</p>
              </div>
              <div className="bg-white border border-beige rounded-2xl p-5 text-sm">
                <p className="font-medium text-forest mb-1">Book with clarity.</p>
                {free ? (
                  <p>Nothing is charged for this demo, so there is nothing to refund. On a paid retreat this box shows the 72-hour cancellation window.</p>
                ) : plan.cancellationWindow && plan.windowClosesAt ? (
                  <p>You can cancel until {fmtDateTime(plan.windowClosesAt)}. Within this window you get back what you paid, less a {money(3000, c)} cancellation fee and the actual payment-processing fee. After it closes there is no refund.</p>
                ) : (
                  <p>Because this booking is made close to the start date, there is no cancellation window.</p>
                )}
                <p className="mt-2"><Link className="underline" href="/terms/guests" target="_blank">Read the Guest Terms, including the payment and cancellation policy</Link></p>
              </div>
              <label className="flex gap-2 text-sm"><input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
                <span>I confirm that I have read and understood, and agree to, the applicable <Link className="underline" href="/terms/guests" target="_blank">Booking Terms & Conditions</Link>, including the payment and cancellation policy, and the <Link className="underline" href="/privacy" target="_blank">Privacy Policy</Link>.</span></label>
              <label className="flex gap-2 text-sm"><input type="checkbox" checked={insurance} onChange={(e) => setInsurance(e.target.checked)} /><span>I confirm that I will arrange appropriate travel insurance for this retreat.</span></label>
              <label className="flex gap-2 text-sm"><input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} /><span>I confirm that I am 18 or over.</span></label>
              <label className="flex gap-2 text-sm"><input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} /><span>I'd love to receive updates about new retreats, inspiring destinations and upcoming experiences from Light Path Retreats. (Optional)</span></label>
              <p className="text-xs text-muted">When you complete this test booking, one clearly labelled TEST confirmation email is sent to {f.email || "the address you entered"}. Nothing is charged or booked.</p>
              <p className="text-xs text-muted">Payment will be processed securely through Stripe. In this test preview no payment is taken.</p>
              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="px-5 py-3 rounded-xl border border-beige text-sm">Back</button>
                <button onClick={pay} className="flex-1 bg-forest text-cream py-3 rounded-xl text-sm font-medium">{free ? "Complete my free test booking" : `Pay ${money(plan.payTodayMinor, c)} & book my retreat`}</button>
              </div>
            </div>
          )}
        </section>

        <aside className="bg-white border border-beige rounded-2xl p-5 text-sm h-fit">
          <p className="text-xs tracking-widest text-gold font-semibold mb-2">YOUR BOOKING</p>
          <p className="font-serif text-lg text-forest">{R.name}</p>
          <p className="text-muted">{R.location}</p>
          <dl className="mt-3 grid grid-cols-[1fr_auto] gap-y-1">
            <dt>Dates</dt><dd className="text-right">{R.dates}</dd>
            <dt>Guests</dt><dd className="text-right">{f.guests}</dd>
            <dt>Total retreat price</dt><dd className="text-right">{money(plan.totalMinor, c)}</dd>
            <dt className="font-semibold">Payable today</dt><dd className="text-right font-semibold">{money(plan.payTodayMinor, c)}</dd>
            <dt>Remaining balance</dt><dd className="text-right">{money(plan.balanceMinor, c)}</dd>
          </dl>
          <div className="mt-5 pt-4 border-t border-beige text-xs text-muted">
            <p className="font-medium mb-1">Test controls (not part of the real page)</p>
            <label className="flex gap-2 mb-2"><input type="checkbox" checked={free} onChange={(e) => setFree(e.target.checked)} /> Free demo retreat (untick to see a €2,490 paid example)</label>
            <label className="block mb-1">Pretend today is
              <select className={input + " mt-1"} value={bookedOn} onChange={(e) => setBookedOn(e.target.value)}>
                <option value="2026-12-04">4 Dec 2026 (more than 6 weeks before)</option>
                <option value="2027-01-20">20 Jan 2027 (under 6 weeks before)</option>
              </select>
            </label>
            <label className="flex gap-2"><input type="checkbox" checked={fullOnly} onChange={(e) => setFullOnly(e.target.checked)} /> Leader ticked "full payment only"</label>
          </div>
        </aside>
      </div>
    </main>
  );
}
