import type { Metadata } from "next";
import Link from "next/link";
import { PageJsonLd } from "@/components/seo/PageJsonLd";
import { canonicalUrl } from "@/lib/metadata";
import { BrandImage } from "@/components/ui/BrandImage";
import { IMAGES } from "@/config/images";
import { VenueFees } from "@/components/ui/RoleFees";

export const metadata: Metadata = {
  title: "Find a Venue",
  alternates: { canonical: canonicalUrl("/find-a-venue") },
};

const GUIDELINES = [
  "Around four or more bedrooms (or several properties bookable together)",
  "An indoor group room and outdoor space",
  "A usable kitchen or catering (hotels welcome)",
  "Willingness to host group retreats",
  "A website, photos and accurate details",
  "All required permits; public liability insurance is strongly recommended",
];

export default function FindAVenuePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <PageJsonLd path="/find-a-venue" name="Find a Venue" />
      {/* V-01 Hero */}
      <div className="relative -mx-4 -mt-12 h-64 sm:-mx-6 sm:h-80 lg:-mx-8"><BrandImage slot={{ ...IMAGES.venueHeader, alt: "A retreat venue" }} fill priority sizes="100vw" /></div>
      <section className="-mx-4 bg-[#f6f0e6] px-4 py-10 text-center sm:-mx-6 lg:-mx-8">
        <p className="text-xs font-medium uppercase tracking-wider text-sacred-gold">For retreat venue owners</p>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold text-[#104c3b] sm:text-4xl">Beautiful spaces deserve to be discovered.</h1>
        <p className="mx-auto mt-4 max-w-xl text-stone-600">Connect your venue with Retreat Leaders from around the world and become the setting for truly meaningful experiences.</p>
        <Link href="/venue-application" className="mx-auto mt-6 flex h-12 max-w-md items-center justify-center rounded-xl bg-[#104c3b] px-8 text-sm font-semibold text-white hover:bg-[#0c3a2d]">List my venue</Link>
        <p className="mt-4 text-sm text-stone-600">No booking commission. Direct relationships. Global visibility.</p>
        <p className="mt-2 text-sm"><Link href="/contact" className="text-[#104c3b] underline">Already a venue member with us? Get in touch</Link></p>
      </section>

      {/* V-02 Founding venue invitation */}
      <section className="-mx-4 bg-[#efe6d6] px-4 py-12 text-center sm:-mx-6 lg:-mx-8">
        <p className="text-xs font-medium uppercase tracking-wider text-sacred-gold">An invitation to our founding venues</p>
        <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-semibold text-[#104c3b] sm:text-3xl">Your first chapter starts here.</h2>
        <p className="mx-auto mt-3 max-w-xl text-stone-700">We are bringing together a beautiful collection of retreat spaces from around the world, and we would love your venue to be part of our journey.</p>
        <p className="mt-6 font-[family-name:var(--font-display)] text-2xl font-semibold text-[#104c3b]">Complimentary Bronze membership until 31 March 2027.</p>
        <p className="mt-1 italic text-stone-600">The sooner you join, the longer you benefit.</p>
        <ul className="mx-auto mt-5 max-w-sm space-y-1 text-sm text-stone-700">
          {["Your own professional venue listing", "Visibility to Retreat Leaders", "Direct venue enquiries", "Zero booking commission"].map((x) => <li key={x}>&#10003; {x}</li>)}
        </ul>
        <dl className="mx-auto mt-6 max-w-md rounded-xl bg-white p-5 text-left text-sm">
          {[["Membership today", "€0"], ["Complimentary period ends", "31 March 2027"], ["First annual payment", "1 April 2027"], ["Annual Bronze price", "€199 before any applicable tax"], ["Cancel by", "1 March 2027"]].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 border-b border-stone-100 py-2 last:border-0"><dt className="text-stone-600">{k}</dt><dd className="font-medium text-[#104c3b]">{v}</dd></div>
          ))}
        </dl>
        <p className="mx-auto mt-4 max-w-md text-sm text-stone-600">Own or manage several venues? Each eligible venue can benefit from the founding offer.</p>
        <Link href="/venue-application" className="mx-auto mt-6 inline-flex h-12 items-center rounded-xl bg-[#104c3b] px-8 text-sm font-semibold text-white hover:bg-[#0c3a2d]">Become a founding venue</Link>
        <p className="mt-3 text-xs text-stone-600">Eligible venues approved and activated by 31 March 2027. Card authorisation is needed at activation. <Link href="/terms/venues" className="underline">Read the Venue Terms</Link></p>
      </section>

      {/* V-03 Why join */}
      <section className="mt-14">
        <p className="text-center text-xs font-medium uppercase tracking-wider text-sacred-gold">More than just a venue listing</p>
        <h2 className="mt-2 text-center font-[family-name:var(--font-display)] text-2xl font-semibold text-[#104c3b] sm:text-3xl">Let the right people discover your space.</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-stone-600">You have created a space where people can slow down, reconnect and experience something meaningful.</p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {[
            ["Reach the right people", "Introduce your venue to Retreat Leaders around the world."],
            ["Your venue. Your relationships.", "Agree your own prices, dates and booking conditions."],
            ["Keep what you earn", "Zero commission on your venue bookings."],
            ["Showcase what makes you special", "Bring your beautiful space to life."],
            ["Grow your visibility", "Explore enhanced promotional opportunities."],
            ["Become part of something meaningful", "Join a growing international retreat community."],
          ].map(([h, d]) => (
            <div key={h}><h3 className="font-semibold text-[#104c3b]">{h}</h3><p className="mt-1 text-sm text-stone-600">{d}</p></div>
          ))}
        </div>
      </section>

      {/* V-04 Browse venues */}
      <section className="mt-14 rounded-2xl border border-sage-mist bg-warm-cream p-8 text-center">
        <h2 className="text-xl font-semibold text-celestial-navy">Looking for a venue for your retreat?</h2>
        <p className="mt-2 text-stone-700">Venues are being added now. Register your interest and we will let you know when new venues go live.</p>
        <Link href="/contact" className="mt-5 inline-flex h-11 items-center rounded-xl bg-sacred-gold px-6 text-sm font-semibold text-celestial-navy">Register your interest</Link>
        <p className="mt-3 text-sm text-stone-500">Inquiries go through our contact form. Direct contact details are never shown on venue pages.</p>
      </section>

      {/* V-04 Approval criteria */}
      <section className="mt-16">
        <h2 className="text-2xl font-semibold text-celestial-navy">Our listing guidelines</h2>

        <ul className="mt-4 list-disc space-y-2 pl-5 text-stone-700">
          {GUIDELINES.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
        <p className="mt-3 text-stone-700">Holiday homes are not accepted.</p>
        <p className="mt-3 text-stone-700">
          Process: application, review against the guidelines, decision.
        </p>
      </section>

      {/* V-05 Wording rule */}
      <section className="mt-8 rounded-xl border border-sage-mist bg-sage-mist/40 p-4 text-sm text-forest-green">
        &ldquo;Approved&rdquo; means the venue meets our listing guidelines based
        on the information provided. We have not inspected it. Details are
        provided by the venue owner.
      </section>

      <VenueFees />

      {/* V-07 Reviews — hidden Stage 2 */}
      <p className="mt-8 text-xs text-stone-400">
        Venue reviews from retreat leaders who have booked are coming soon.
      </p>
    </div>
  );
}