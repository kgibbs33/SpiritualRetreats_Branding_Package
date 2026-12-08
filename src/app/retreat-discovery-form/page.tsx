import { SeekerQuestionnaire } from "@/components/seeker/SeekerQuestionnaire";

export default function RetreatDiscoveryFormPage() {
  return (
    <div className="relative min-h-screen bg-cream">
      {/* Subtle organic background texture */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(61,95,61,0.06)_0%,_transparent_60%),radial-gradient(ellipse_at_bottom_left,_rgba(139,101,77,0.05)_0%,_transparent_60%)]"
      />

      <div className="relative mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
        {/* Introduction */}
        <div className="mb-14 grid overflow-hidden rounded-2xl border border-stone-200 bg-[#FBF7F0] md:grid-cols-2">
          <div className="p-7 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B5E1A]">A little guidance for your journey</p>
            <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight text-forest-green sm:text-5xl">Not sure where to begin?</h1>
            <p className="mt-2 font-[family-name:var(--font-display)] text-2xl italic text-forest-green">Let&apos;s find your Light Path.</p>
            <div className="mt-5 space-y-3 text-[15px] leading-relaxed text-stone-700">
              <p>Sometimes, you know you need a little space. Space to breathe. To reconnect. To find clarity. Or simply to feel more like yourself again.</p>
              <p>But knowing which retreat is right for you isn&apos;t always easy.</p>
              <p><strong>That&apos;s where we come in.</strong></p>
              <p>Tell us a little about yourself, what you&apos;re looking for and how you&apos;d like to feel. A member of our team will personally explore the possibilities and, where suitable experiences are available, share retreat recommendations thoughtfully selected for you.</p>
            </div>
            <a href="#start" className="mt-6 inline-flex h-12 items-center rounded-full bg-forest-green px-8 text-sm font-semibold text-white shadow-md transition hover:bg-forest-green/90">Find My Light Path →</a>
            <p className="mt-3 text-sm text-stone-600">About 3 minutes · Personally reviewed · Free &amp; no obligation</p>
            <a href="/retreat-listings" className="mt-2 inline-block text-sm text-forest-green underline">I&apos;d prefer to explore retreats myself →</a>
          </div>
          <div className="relative hidden min-h-[22rem] md:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/nature-retreat-type.png" alt="Illustrative forest path photo" className="absolute inset-0 h-full w-full object-cover" />
          </div>
        </div>
        <h2 className="mb-8 text-center font-[family-name:var(--font-display)] text-3xl font-semibold text-forest-green">A little guidance can make all the difference.</h2>
        <ol className="mb-8 grid gap-6 text-center sm:grid-cols-3">
          <li><p className="font-semibold text-celestial-navy">Tell us what you&apos;re looking for.</p><p className="mt-1 text-sm text-stone-600">Share your intentions and preferences. You don&apos;t need to have all the answers.</p></li>
          <li><p className="font-semibold text-celestial-navy">We&apos;ll personally explore the possibilities.</p><p className="mt-1 text-sm text-stone-600">A member of our team will thoughtfully review your answers.</p></li>
          <li><p className="font-semibold text-celestial-navy">Discover experiences that feel right for you.</p><p className="mt-1 text-sm text-stone-600">Receive personal recommendations where suitable retreats are available.</p></li>
        </ol>
        <p className="mb-14 text-center font-[family-name:var(--font-display)] text-lg italic text-forest-green">There is no pressure to book. The choice is always yours.</p>
        <div id="start" className="scroll-mt-24">
          <h2 className="mb-2 text-center font-[family-name:var(--font-display)] text-3xl font-semibold text-forest-green">Every journey begins somewhere.</h2>
          <p className="mx-auto mb-8 max-w-md text-center text-stone-600">There are no right or wrong answers. Simply choose what feels most relevant to you right now.</p>
        </div>

        <SeekerQuestionnaire />
      </div>
    </div>
  );
}
