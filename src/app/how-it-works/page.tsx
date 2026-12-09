import type { Metadata } from "next";
import Link from "next/link";
import { PageJsonLd } from "@/components/seo/PageJsonLd";
import { SITE_CONFIG } from "@/config/site";
import { canonicalUrl } from "@/lib/metadata";

export const metadata: Metadata = {
  title: "How It Works",
  alternates: { canonical: canonicalUrl("/how-it-works") },
};

export default function HowItWorksPage() {
  const w = SITE_CONFIG.pricing.cancellation_window_hours;
    const dep = SITE_CONFIG.pricing.guest_minimum_deposit_pct;
  const adminFee = SITE_CONFIG.pricing.guest_cancellation_admin_fee_eur;
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <PageJsonLd path="/how-it-works" name="How it works" />
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-celestial-navy sm:text-4xl">
        How it works
      </h1>
      <p className="mt-4 text-lg text-stone-600">
        Explore submitted retreats and learn how booking is planned to work. Checkout and payments are not live on this preview.
      </p>

      <section className="mt-12 space-y-8">
        <div>
          <h2 className="text-xl font-semibold text-celestial-navy">1. Search</h2>
          <p className="mt-2 leading-relaxed text-stone-700">
            Browse retreats by destination, date, type and budget. Every listing
            describes what is included, the dates available and the price.
            Details are provided by the retreat leader.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-celestial-navy">2. Book your place</h2>
          <p className="mt-2 leading-relaxed text-stone-700">
            Request a place on the retreat that fits. Our team confirms
            availability with the retreat leader before anything is finalised.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-celestial-navy">3. Booking and payment</h2>
          <p className="mt-2 leading-relaxed text-stone-700">
            The planned payment rule is a {dep}% retainer when instalments are available, and guests can always choose to pay in full. The full ticket price is due when booking two calendar months or less before the start, when the ticket is 300 or less in the booking currency, or when the retreat leader offers full payment only. Guest payments go to the retreat leader’s own Stripe account.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-celestial-navy">
            4. {w}-hour cancellation window
          </h2>
          <p className="mt-2 leading-relaxed text-stone-700">
            For bookings made more than two calendar months ahead, the planned {w}-hour cancellation window gives a refund less EUR {adminFee} and the actual card processing costs. After the window the booking payment is non-refundable under the standard policy. Bookings made two calendar months or less before the start are non-refundable from booking. A retreat leader may offer a more generous policy at their own cost.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-celestial-navy">5. What happens next</h2>
          <p className="mt-2 leading-relaxed text-stone-700">
            The retreat leader is responsible for delivering the retreat, confirming practical details and collecting any balance. A retreat leader cancellation requires a full guest refund within 14 days under the Retreat Leader Terms.
          </p>
        </div>
      </section>

      <p className="mt-10 text-sm text-stone-500">
        No payments are being taken on this website yet. Booking and checkout
        are coming soon.
      </p>

      <div className="mt-10">
        <Link
          href="/#search"
          className="inline-flex h-12 items-center rounded-xl bg-sacred-gold px-6 text-sm font-semibold text-celestial-navy"
        >
          Find your retreat
        </Link>
      </div>
    </div>
  );
}