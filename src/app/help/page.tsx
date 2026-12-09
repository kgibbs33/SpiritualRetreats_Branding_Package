import type { Metadata } from "next";
import Link from "next/link";
import { HELP_FAQ } from "@/content/help-faq";
import { canonicalUrl } from "@/lib/metadata";

// Questions whose answers depend on open business decisions show a neutral line only.
// The internal notes in the content file are never rendered.
export const metadata: Metadata = {
  title: "Help for retreat leaders",
  description: "Answers to common questions about listing your retreat on Light Path Retreats.",
  alternates: { canonical: "/help" },
};

export default function HelpPage() {

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "WebPage", name: "Help for retreat leaders", url: canonicalUrl("/help"), description: "Answers to common questions about listing your retreat on Light Path Retreats." }).replace(/</g, "\\u003c") }} />
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-celestial-navy sm:text-4xl">
        Help for retreat leaders
      </h1>
      <p className="mt-4 text-lg text-stone-600">
        Answers to common questions about listing your retreat on Light Path.
      </p>

      <nav aria-label="Help topics" className="mt-8 flex flex-wrap gap-2 text-sm">
        {HELP_FAQ.map((g) => (
          <a key={g.id} href={`#${g.id}`} className="rounded-full border border-stone-300 px-3 py-1 text-stone-700 hover:bg-stone-50">
            {g.title}
          </a>
        ))}
      </nav>

      {HELP_FAQ.map((g) => (
        <section key={g.id} id={g.id} className="mt-12 scroll-mt-24">
          <h2 className="text-2xl font-semibold text-celestial-navy">{g.title}</h2>
          <div className="mt-4 divide-y divide-stone-200 rounded-xl border border-stone-200">
            {g.items.map((it) => (
              <details key={it.q} className="group p-4">
                <summary className="cursor-pointer list-none font-medium text-celestial-navy">
                  {it.q}
                </summary>
                <div className="mt-3 space-y-2 leading-relaxed text-stone-700">
                  {it.a.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </section>
      ))}

      <p className="mt-12 text-stone-700">
        Still stuck? <Link href="/contact" className="underline">Contact us</Link>.
      </p>
    </div>
  );
}
