import type { Metadata } from "next";
import Link from "next/link";
import { RetreatSearchBar } from "@/components/home/RetreatSearchBar";
import { NewsletterSignup } from "@/components/ui/NewsletterSignup";
import { canonicalUrl } from "@/lib/metadata";
import { SITE_CONFIG } from "@/config/site";
import { BRAND_NAME, BRAND_MOTTO, SHORT_DESCRIPTION } from "@/lib/brand";
import { BrandImage } from "@/components/ui/BrandImage";
import { IMAGES } from "@/config/images";
import { DirectoryCard } from "@/components/retreat/DirectoryCard";
import { listPublishedRetreats } from "@/lib/retreats/queries";
import { isDemoRetreatHref } from "@/lib/retreats/demo-records";
import { milestonePreviewEnabled, milestonePreviewRows } from "@/lib/retreats/milestone-preview";
import { previewStock } from "@/lib/retreats/preview-stock";
import "@/app/retreat-design.css";


export const metadata: Metadata = {
  alternates: { canonical: canonicalUrl("/") },
};

const INTENTS = [
  { label: "Rest & recharge", line: "Step away from the demands of everyday life.", href: "/retreat-listings?intent=rest+and+recharge", img: "/images/beach-wellness.jpg", alt: "Illustrative beach and ocean photo" },
  { label: "Spiritual connection", line: "Explore a deeper connection with yourself.", href: "/retreat-listings?intent=spiritual", img: "/images/meditation-retreat-type.png", alt: "Illustrative meditation photo" },
  { label: "Wellness & renewal", line: "Make time for your body, mind and soul.", href: "/retreat-listings?intent=health+and+wellbeing", img: "/images/spa-wellness.jpg", alt: "Illustrative spa and wellness photo" },
  { label: "Personal growth", line: "Discover new perspectives and possibilities.", href: "/retreat-listings?intent=personal+growth", img: "/images/yoga-retreat.jpg", alt: "Illustrative yoga photo" },
  { label: "Nature & adventure", line: "Reconnect with the natural world.", href: "/retreat-listings?intent=adventure", img: "/images/nature-retreat-type.png", alt: "Illustrative forest path photo" },
  { label: "Stillness & mindfulness", line: "Find space for presence and reflection.", href: "/retreat-listings?intent=clarity+and+focus", img: "/images/mindfulness-retreat.jpg", alt: "Illustrative mindfulness photo" },
];

const CLASSIC = [
  ["Yoga", "yoga"], ["Meditation", "meditation"], ["Breathwork", "breathwork"], ["Wellness", "wellness"], ["Nature", "nature"],
] as const;

const DESTINATIONS = [
  { name: "Portugal", stock: previewStock.madeira },
  { name: "Brazil", stock: previewStock.brazil },
  { name: "Mexico", stock: previewStock.tulum },
  { name: "Peru", stock: previewStock.peru },
];

const PROFESSIONAL = [
  { title: "For Retreat Leaders", text: "Share your passion, reach new audiences and grow your retreat business with purpose.", cta: "List my retreat", href: "/retreat-planners", img: "/images/yoga-retreat.jpg", alt: "Illustrative yoga photo" },
  { title: "For Venue Owners", text: "Your space could be the setting for someone's next meaningful retreat. Show it to retreat leaders looking for places to host.", cta: "List my venue", href: "/find-a-venue", img: "/images/sacred-valley.jpg", alt: "Illustrative landscape photo" },
  { title: "For Facilitators", text: "Share your expertise, connect with retreat leaders and discover professional opportunities.", cta: "Create my profile", href: "/find-a-facilitator", img: "/images/hero-meditation.jpg", alt: "Illustrative silhouette meditating at sunrise" },
];

const PILLARS = [
  ["Meaningful experiences", "Discover retreats with purpose."],
  ["Inspiring destinations", "Explore beautiful places around the world."],
  ["Clear information", "Dates, prices and what is included, shown plainly."],
  ["Your journey, your choice", "Find experiences aligned with your intentions."],
];

export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const ideal = sp.headline === "ideal";
  let featured: Awaited<ReturnType<typeof listPublishedRetreats>>["cards"] = [];
  try {
    const res = await listPublishedRetreats({});
    featured = res.cards.filter((r) => !isDemoRetreatHref(r.href)).slice(0, 4);
  } catch {
    featured = [];
  }
  const preview = milestonePreviewEnabled();
  const countries = new Set(preview ? milestonePreviewRows.map((r) => r.country) : []);
  const destinations = DESTINATIONS.filter((d) => countries.has(d.name));
  const sectionTitleSize = "text-[1.8rem] sm:text-[2.1rem]";
  const h2 = `font-[family-name:var(--font-display)] ${sectionTitleSize} font-semibold text-forest-green`;
  const introSize = "text-sm";
  const cta = "inline-flex h-12 items-center rounded-full bg-forest-green px-8 text-sm font-semibold text-white shadow-md transition hover:bg-forest-green/90";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${canonicalUrl("/")}#org`, name: BRAND_NAME, legalName: SITE_CONFIG.legal_name, url: canonicalUrl("/"), logo: canonicalUrl("/brand/og-share.png"), slogan: BRAND_MOTTO, email: SITE_CONFIG.support_email },
      { "@type": "WebSite", "@id": `${canonicalUrl("/")}#site`, name: BRAND_NAME, url: canonicalUrl("/"), description: SHORT_DESCRIPTION, publisher: { "@id": `${canonicalUrl("/")}#org` } },
    ],
  };

  return (
    <div className="bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {/* 1 Hero */}
      <section className="relative isolate overflow-hidden min-h-[34rem] lg:min-h-[78vh]">
        <BrandImage slot={IMAGES.homeHero} fill priority sizes="100vw" className="object-[70%_center] md:object-right" />
        <div aria-hidden className="absolute inset-0 bg-[#0b2a20]/65 sm:hidden" />
        <div aria-hidden className="hidden sm:block absolute inset-0 bg-[linear-gradient(90deg,rgba(8,32,24,0.82)_0%,rgba(8,32,24,0.6)_40%,rgba(8,32,24,0.05)_70%)]" />
        <div className="relative mx-auto flex min-h-[34rem] max-w-7xl items-center px-5 py-16 sm:px-8 lg:min-h-[80vh] lg:px-10">
          <div className="max-w-[36rem] text-left">
            <p className="font-[family-name:var(--font-display)] text-[clamp(2.3rem,5vw,4.25rem)] font-semibold leading-[1.04] tracking-tight text-white/90 min-[1100px]:whitespace-nowrap">Transformational retreats worldwide</p>
            <h1 className="mt-4 font-[family-name:var(--font-display)] text-2xl font-medium leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">
              {ideal ? "Find your ideal retreat." : "Leave the noise behind."}
            </h1>
            <p className="mt-3 font-[family-name:var(--font-display)] text-xl italic leading-tight text-[#E8B84A] sm:text-2xl lg:text-3xl">
              {ideal ? "Leave the noise behind. Return to what matters." : "Return to what matters."}
            </p>
            <p className="mt-6 max-w-xl text-[1.0625rem] leading-[1.27] text-white/90">
              Discover your ideal retreat in some of the world&apos;s most inspiring places. Reconnect with yourself, restore your balance and explore meaningful experiences that speak to your soul.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a href="#search" className="inline-flex h-12 items-center rounded-full bg-forest-green px-8 text-sm font-semibold text-white shadow-md ring-1 ring-white/30 transition hover:bg-forest-green/90">Find my retreat →</a>
              <a href={destinations.length > 0 ? "#destinations" : "/retreat-listings"} className="inline-flex h-12 items-center rounded-full border-2 border-white px-8 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-forest-green">
                Explore destinations
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2 Search */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 pb-6 sm:px-8 lg:px-10">
          <div id="search" className="relative z-10 -mt-10 scroll-mt-24 rounded-2xl border border-sage-mist bg-warm-cream p-5 shadow-xl sm:-mt-16 sm:p-7">
            <p className={`font-[family-name:var(--font-display)] ${sectionTitleSize} font-semibold text-celestial-navy`}>Your journey starts here.</p>
            <p className={`${introSize} mb-4 text-stone-600`}>Find an experience that feels right for you.</p>
            <RetreatSearchBar />
          </div>
        </div>
      </section>

      {/* 3 Explore by intention */}
      <section className="bg-warm-cream/40 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <h2 className={h2}>What is your soul calling for?</h2>
          <p className={`${introSize} mt-3 max-w-2xl text-stone-600`}>
            Sometimes we need space to breathe. Sometimes we seek clarity, connection or a new beginning. Start with how you want to feel.
          </p>
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {INTENTS.map((t) => (
              <Link key={t.label} href={t.href} className="group relative block aspect-[3/4] overflow-hidden rounded-2xl shadow-md transition hover:-translate-y-0.5 hover:shadow-xl">
                <BrandImage slot={{ src: t.img, alt: t.alt }} fill sizes="(min-width:1024px) 16vw, 45vw" className="transition-transform duration-300 group-hover:scale-105" />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-lg font-semibold leading-tight text-white">
                  {t.label}
                  <span aria-hidden className="mb-0.5 flex h-8 w-8 flex-none items-center justify-center rounded-full border border-white/70 text-sm">→</span>
                </span>
              </Link>
            ))}
          </div>
          <p className="mt-8 text-sm text-stone-600">Prefer to browse by practice?</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {CLASSIC.map(([label, v]) => (
              <Link key={v} href={`/retreat-listings?type=${v}`} className="rounded-full border border-forest-green/40 px-4 py-2 text-sm font-medium text-forest-green hover:bg-forest-green hover:text-white">
                {label}
              </Link>
            ))}
          </div>
          <p className="mt-4 text-xs text-stone-500">Photos are illustrative stock images, not specific venues.</p>
        </div>
      </section>

      {/* 4 Featured retreats */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:gap-12">
          <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B5E1A]">Featured retreats</p>
          <h2 className={`${h2} mt-2`}>Your next meaningful experience awaits.</h2>
          <p className={`${introSize} mt-3 text-stone-600`}>
            From peaceful mountain sanctuaries to sun-drenched coastal escapes, step away from the everyday and reconnect with what matters.
          </p>
          <div className="mt-6 hidden lg:block">
            <Link href="/retreat-listings" className={cta}>Explore all retreats →</Link>
          </div>
          </div>
          <div>
          {featured.length > 0 ? (
            <div className="lp lp-browse mt-8">
              <div className="lp-cards">
                {featured.map((r) => (
                  <DirectoryCard key={String(r.id)} {...r} />
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-8 rounded-2xl border border-sage-mist bg-sage-mist/30 p-6 text-stone-700">
              New retreats are being added. Tell us what you are looking for and we will point you to the right one.
            </p>
          )}
          <div className="mt-8 lg:hidden">
            <Link href="/retreat-listings" className={cta}>Explore all retreats →</Link>
          </div>
          </div>
          </div>
        </div>
      </section>

      {/* Find Your Light Path banner */}
      <section aria-labelledby="flp-title" className="bg-forest-green text-white">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-[1fr_1.4fr]">
          <div className="relative hidden min-h-[16rem] lg:block">
            <BrandImage slot={{ src: "/images/sacred-valley.jpg", alt: "Illustrative landscape photo" }} fill sizes="35vw" />
          </div>
          <div className="grid gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[1.6fr_1fr] lg:px-12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8B84A]">Not sure where to begin?</p>
              <h2 id="flp-title" className={`mt-2 font-[family-name:var(--font-display)] ${sectionTitleSize} font-medium`}>Find Your Light Path</h2>
              <p className="mt-2 font-[family-name:var(--font-display)] text-xl italic text-[#E8B84A]">Personal guidance to discover the right retreat for you.</p>
              <p className="mt-3 text-white/90">Answer a few simple questions and a member of our team will personally explore retreat experiences that may suit you.</p>
              <Link href="/retreat-discovery-form" className="mt-6 inline-flex h-12 items-center rounded-full bg-sacred-gold px-8 text-sm font-semibold text-celestial-navy shadow-md transition hover:bg-sacred-gold/90">Help me find my retreat →</Link>
            </div>
            <ul className="space-y-4 self-center border-white/25 text-sm lg:border-l lg:pl-8">
              {["About 3 minutes", "Personally reviewed", "Free and no obligation"].map((x) => (
                <li key={x} className="flex items-center gap-3"><span aria-hidden className="flex h-8 w-8 flex-none items-center justify-center rounded-full border border-[#E8B84A] text-[#E8B84A]">✓</span>{x}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 5 Destinations (only countries with a listing) */}
      {destinations.length > 0 && (
        <section id="destinations" className="scroll-mt-20 bg-warm-cream/40 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
            <h2 className={h2}>Beautiful places. Meaningful journeys.</h2>
            <p className={`${introSize} mt-3 max-w-2xl text-stone-600`}>From tropical coasts to ancient mountain landscapes, explore the places where we currently have retreat listings.</p>
            <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {destinations.map((d) => (
                <Link key={d.name} href={`/retreat-listings?destination=${encodeURIComponent(d.name)}`} className="group overflow-hidden rounded-2xl border border-sage-mist bg-white transition hover:shadow-lg">
                  <div className="relative h-40 w-full">
                    <BrandImage slot={{ src: d.stock.path, alt: d.stock.alt }} fill className="transition-transform duration-300 group-hover:scale-105" />
                  </div>
                  <span className="block p-4 text-lg font-semibold text-celestial-navy">{d.name}</span>
                </Link>
              ))}
            </div>
            <p className="mt-4 text-xs text-stone-500">Photos are illustrative stock images (Unsplash License), not the retreat venues.</p>
          </div>
        </section>
      )}

      {/* 6 Why Light Path */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
          <h2 className={h2}>More than a getaway. A journey back to yourself.</h2>
          <p className={`${introSize} mt-5 leading-relaxed text-stone-700`}>
            The most meaningful journeys are not always about how far we travel, but how deeply we reconnect with ourselves. Light Path Retreats brings together inspiring experiences, beautiful spaces and retreat leaders who share a belief in meaningful connection.</p><p className={`${introSize} mt-4 leading-relaxed text-stone-700`}>Whether you are seeking stillness, spiritual exploration, personal growth or simply a moment to breathe, we are here to help you discover a retreat that feels right for you.
          </p>
          <p className="mt-4 font-[family-name:var(--font-display)] text-xl italic text-[#8B5E1A]">Find your path. At your own pace.</p>
          <div className="mt-10 grid grid-cols-2 gap-6 text-center lg:grid-cols-4 lg:divide-x lg:divide-sage-mist">
            {PILLARS.map(([t, d], i) => (
              <div key={t} className="px-2">
                <svg aria-hidden viewBox="0 0 24 24" className="mx-auto mb-3 h-8 w-8 fill-none stroke-sacred-gold" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  {[<path key="a" d="M5 19c0-9 5-14 14-14 0 9-5 14-14 14zM5 19l7-7" />, <path key="b" d="M3 19l6-10 4 6 3-4 5 8z" />, <path key="c" d="M12 4l9 5-9 5-9-5zM3 14l9 5 9-5" />, <path key="d" d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z" />][i]}
                </svg>
                <h3 className="font-semibold text-celestial-navy">{t}</h3>
                <p className="mt-1 text-sm text-stone-600">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7 Inspiration */}
      <section className="bg-warm-cream/40 py-14 sm:py-16">
        <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
          <h2 className={h2}>Inspiration for wherever life takes you.</h2>
          <p className={`${introSize} mt-4 text-stone-700`}>
            Guides and stories to help you choose a retreat that is right for you are coming. Your journey does not have to begin with a plane ticket. Sometimes it begins with a little inspiration.
          </p>
          <Link href="/education" className="mt-6 inline-block text-sm font-semibold text-forest-green underline">Join the waitlist for the Light Path Journal</Link>
        </div>
      </section>

      {/* 8 Final invitation */}
      <section className="bg-forest-green py-16 text-center text-warm-cream sm:py-20">
        <div className="mx-auto max-w-2xl px-5 sm:px-8">
          <h2 className={`font-[family-name:var(--font-display)] ${sectionTitleSize} font-semibold`}>Perhaps it&apos;s time to make space for you.</h2>
          <p className={`${introSize} mt-3 font-[family-name:var(--font-display)] italic text-[#f0cd7a]`}>A new perspective. A deeper connection. A meaningful beginning.</p>
          <p className={`${introSize} mt-4 text-warm-cream/85`}>Whatever you are searching for, your next journey starts with a single step.</p>
          <a href="#search" className="mt-8 inline-flex h-14 items-center justify-center rounded-full bg-sacred-gold px-10 text-base font-semibold text-celestial-navy shadow-md transition hover:bg-sacred-gold/90">Find my retreat</a>
        </div>
      </section>

      {/* 9 Professionals */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.18em] text-[#8B5E1A]">Grow with Light Path</p>
          <h2 className={`${h2} mt-2 text-center`}>Together, we create meaningful experiences.</h2>
          <p className={`${introSize} mx-auto mt-3 max-w-2xl text-center text-stone-600`}>
            Are you a retreat leader, venue owner or facilitator? Join our growing retreat community and share what makes your work extraordinary.
          </p>
          <div className="mt-10 divide-y divide-sage-mist rounded-2xl border border-sage-mist">
            {PROFESSIONAL.map((p) => (
              <div key={p.title} className="flex items-center gap-5 p-5">
                <div className="relative h-24 w-24 flex-none overflow-hidden rounded-xl">
                  <BrandImage slot={{ src: p.img, alt: p.alt }} fill sizes="96px" />
                </div>
                <div>
                  <h3 className="font-semibold text-celestial-navy">{p.title}</h3>
                  <p className="mt-1 text-sm text-stone-600">{p.text}</p>
                  <Link href={p.href} className="mt-2 inline-block text-sm font-semibold text-forest-green">{p.cta} →</Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10 Newsletter */}
      <section className="border-t border-sage-mist bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-xl px-5 sm:px-8">
          <NewsletterSignup variant="light" layout="stacked" />
        </div>
      </section>
    </div>
  );
}
