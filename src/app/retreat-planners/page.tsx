import type { Metadata } from "next";
import Link from "next/link";
import { PageJsonLd } from "@/components/seo/PageJsonLd";
import { PlannerFees } from "@/components/ui/RoleFees";
import { BrandImage } from "@/components/ui/BrandImage";
import { canonicalUrl } from "@/lib/metadata";

export const metadata: Metadata = {
  title: "Retreat Leaders",
  alternates: { canonical: canonicalUrl("/retreat-planners") },
};

const BENEFITS = [
  ["Reach an international audience", "Introduce your retreat to people exploring meaningful experiences around the world."],
  ["Give your retreat a dedicated home", "Showcase your programme, photographs, facilitators and accommodation."],
  ["Connect with the right guests", "Be discovered through relevant categories, destinations and preferences."],
  ["Personal retreat guidance", "Be considered for suitable guest requests through Find Your Light Path, which our team handles personally."],
  ["A clear booking journey", "Offer a clear booking experience and secure payment arrangements when enabled."],
  ["Join a professional community", "Discover venues, facilitators and opportunities for future retreats."],
];
const STEPS = [
  ["Introduce your retreat", "Share your experience, confirmed venue, dates and pricing."],
  ["Personal review", "Our team personally reviews your initial registration within three working days."],
  ["Create your professional profile", "Receive an invitation after initial approval, or log in to your existing account."],
  ["Complete your retreat listing", "Add photographs, programme details, accommodation and booking arrangements."],
  ["Prepare for publication", "After final approval and applicable verification, your retreat can join our collection."],
];

export default function RetreatPlannersPage() {
  return (
    <div className="bg-white">
      <PageJsonLd path="/retreat-planners" name="Retreat Leaders" />
      {/* Hero */}
      <section className="bg-[#fdf6ef]">
        <div className="mx-auto grid max-w-6xl md:grid-cols-2">
          <div className="px-6 py-14 sm:px-10 lg:py-20">
            <p className="text-xs font-medium uppercase tracking-wider text-sacred-gold">Together, we create meaningful experiences</p>
            <h1 className="mt-4 font-[family-name:var(--font-display)] text-4xl font-semibold text-[#104c3b] sm:text-5xl">Bring your retreat to the world.</h1>
            <p className="mt-4 text-lg font-medium text-[#104c3b]">You create the experience. Let&apos;s help the right people discover it.</p>
            <p className="mt-4 max-w-md text-stone-600">Whether you are creating your first retreat or have been guiding transformative experiences for years, Light Path Retreats offers a dedicated space to share your work, reach new audiences and become part of a growing international retreat community.</p>
            <Link href="/retreat-intake-form" className="mt-8 inline-flex h-12 items-center rounded-xl bg-[#104c3b] px-8 text-sm font-semibold text-white shadow-md hover:bg-[#0c3a2d]">Register my first retreat &rarr;</Link>
            <p className="mt-4 text-sm"><Link href="/leader" className="text-[#104c3b] underline">Already a Retreat Leader with us? Log in &rarr;</Link></p>
            <p className="mt-6 text-sm text-stone-500">Personally reviewed &middot; International marketplace &middot; Professional community</p>
          </div>
          <div className="relative min-h-[320px] md:min-h-full">
            <BrandImage slot={{ src: "/images/yoga-retreat.jpg", alt: "A retreat leader guiding a seaside yoga session" }} fill priority sizes="(min-width:768px) 50vw, 100vw" />
          </div>
        </div>
      </section>

      {/* Founding invitation */}
      <section className="bg-[#104c3b] px-6 py-14 text-center text-white">
        <p className="text-xs font-medium uppercase tracking-wider text-sacred-gold">A special invitation</p>
        <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold sm:text-4xl">Become one of our founding Retreat Leaders.</h2>
        <p className="mx-auto mt-3 max-w-xl text-white/85">We are building something meaningful, and we would love you to be part of it from the beginning.</p>
        <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-sacred-gold/60 p-6">
          <p className="font-[family-name:var(--font-display)] text-2xl font-semibold sm:text-3xl">Complimentary Bronze membership</p>
          <p className="mt-2 text-white/85">For every approved listing until 31 March 2027.</p>
        </div>
        <Link href="/retreat-intake-form" className="mt-8 inline-flex h-12 items-center rounded-xl bg-sacred-gold px-8 text-sm font-semibold text-celestial-navy shadow-md hover:bg-sacred-gold/90">Become a founding Retreat Leader &rarr;</Link>
        <p className="mt-4 text-sm text-white/75">Standard booking commission applies. Subject to the Retreat Leader Terms.</p>
      </section>

      {/* Benefits */}
      <section className="bg-[#fdf6ef] px-6 py-16">
        <div className="mx-auto max-w-5xl">
          <p className="text-center text-xs font-medium uppercase tracking-wider text-sacred-gold">More than a listing</p>
          <h2 className="mt-2 text-center font-[family-name:var(--font-display)] text-3xl font-semibold text-[#104c3b]">Your retreat deserves to be discovered.</h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-stone-600">Creating a meaningful retreat takes vision, dedication and care. Finding the right guests should not take all your energy.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {BENEFITS.map(([t, d]) => (
              <div key={t} className="rounded-xl border border-stone-200 bg-white p-5">
                <h3 className="font-semibold text-[#104c3b]">{t}</h3>
                <p className="mt-2 text-sm text-stone-600">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-[#eef1e8] px-6 py-16">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center font-[family-name:var(--font-display)] text-3xl font-semibold text-[#104c3b]">Let&apos;s bring your retreat to life.</h2>
          <ol className="mt-10 space-y-6">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="flex gap-4">
                <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-[#104c3b] font-semibold text-white">{i + 1}</span>
                <div><h3 className="font-semibold text-[#104c3b]">{t}</h3><p className="text-sm text-stone-600">{d}</p></div>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-sm text-stone-600">Your retreat can go live after approval, required insurance checks and Stripe connection. Booking is not enabled yet.</p>
          <div className="mt-6 text-center"><Link href="/retreat-intake-form" className="inline-flex h-12 items-center rounded-xl bg-[#104c3b] px-8 text-sm font-semibold text-white hover:bg-[#0c3a2d]">Let&apos;s get started &rarr;</Link></div>
        </div>
      </section>

      {/* Membership and commercial information */}
      <div className="mx-auto max-w-5xl px-6">
        <PlannerFees />
        <section className="mt-6 rounded-2xl border border-sacred-gold/50 bg-white p-6">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#104c3b]">Flexible membership.</h2>
          <p className="mt-2 text-sm leading-6 text-stone-700">Cancel at any time with 30 days&apos; notice. Silver and Gold return to Bronze at the end of the notice period if the retreat remains available for booking. Choosing a membership when you register does not trigger any payment.</p>
        </section>
      </div>

      {/* Who it's for */}
      <section className="mx-auto mt-16 max-w-5xl px-6">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[#104c3b]">Who it&apos;s for</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            ["First-time Retreat Leaders", "Guidance to get your first retreat listed."],
            ["Experienced leaders", "A bigger audience and easier bookings."],
            ["Teachers and organisations", "One place for retreats, venues and facilitators."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-2xl border border-sage-mist bg-white p-5"><h3 className="font-semibold text-[#104c3b]">{t}</h3><p className="mt-2 text-sm text-stone-600">{d}</p></div>
          ))}
        </div>
        <p className="mt-4 text-sm text-stone-500">You need confirmed venue arrangements, dates, programme and pricing to register. Venue-only businesses can apply separately as a venue.</p>
      </section>

      {/* Professional services */}
      <section className="mx-auto mt-16 max-w-5xl px-6">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[#104c3b]">Professional services</h2>
        <p className="mt-2 text-stone-600">Find the people and places that help your retreat happen.</p>
        <div className="mt-5 flex flex-wrap gap-4 text-sm">
          <Link href="/find-a-venue" className="text-link">Find a venue</Link>
          <Link href="/find-a-facilitator" className="text-link">Find a facilitator</Link>
          <Link href="/education" className="text-link">Education</Link>
        </div>
      </section>

      {/* Final invitation */}
      <section className="mt-16 bg-[#104c3b] px-6 py-14 text-center text-white">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold">Ready to introduce your retreat?</h2>
        <p className="mx-auto mt-3 max-w-lg text-white/85">Tell us about your retreat. Our team will personally review it within three working days.</p>
        <Link href="/retreat-intake-form" className="mt-6 inline-flex h-12 items-center rounded-xl bg-sacred-gold px-8 text-sm font-semibold text-celestial-navy hover:bg-sacred-gold/90">Register my first retreat &rarr;</Link>
        <p className="mt-4 text-sm"><Link href="/leader" className="underline">Log in to my Retreat Leader account</Link></p>
      </section>
    </div>
  );
}
