"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconMoon, IconHeart, IconSprout, IconCrystal, IconBolt, IconHandshake,
  IconCompass, IconSparkles, IconSpa, IconLotus, IconSpiral,
} from "@/components/ui/icons/retreat-icons";

type Opt = { v: string; label: string; desc?: string; icon?: React.ReactElement };
const ic = "h-6 w-6";

const INTENTIONS: Opt[] = [
  { v: "rest_recharge", label: "Rest & Recharge", desc: "Time to slow down, breathe and restore my energy.", icon: <IconMoon className={ic} /> },
  { v: "healing_emotional", label: "Healing & Emotional Wellbeing", desc: "Space for reflection, emotional wellbeing and personal healing.", icon: <IconHeart className={ic} /> },
  { v: "personal_growth", label: "Personal Growth", desc: "An opportunity to learn, grow and discover more about myself.", icon: <IconSprout className={ic} /> },
  { v: "clarity_direction", label: "Clarity & Direction", desc: "Space to reflect on where I am and what comes next.", icon: <IconCrystal className={ic} /> },
  { v: "leadership_renewal", label: "Leadership & Professional Renewal", desc: "Time away from responsibilities to regain perspective and inspiration.", icon: <IconBolt className={ic} /> },
  { v: "connection_belonging", label: "Connection & Belonging", desc: "Meaningful connections with myself or others.", icon: <IconHandshake className={ic} /> },
  { v: "nature_adventure", label: "Nature & Adventure", desc: "Time outdoors, exploring and reconnecting with the natural world.", icon: <IconCompass className={ic} /> },
  { v: "spiritual_connection", label: "Spiritual Connection", desc: "Space to deepen my spiritual practice or explore new perspectives.", icon: <IconSparkles className={ic} /> },
  { v: "health_wellbeing", label: "Health & Wellbeing", desc: "An opportunity to nurture my body, mind and everyday wellbeing.", icon: <IconSpa className={ic} /> },
  { v: "stillness_mindfulness", label: "Stillness & Mindfulness", desc: "More presence, inner quiet and space away from distractions.", icon: <IconLotus className={ic} /> },
  { v: "not_sure", label: "I'm not quite sure yet", desc: "I feel drawn towards a retreat, but I'm still discovering what I need.", icon: <IconSpiral className={ic} /> },
];
const EXPERIENCE: Opt[] = [
  { v: "gentle_restorative", label: "Gentle & Restorative", desc: "A slower pace, plenty of space and time to rest." },
  { v: "balanced_nourishing", label: "Balanced & Nourishing", desc: "A thoughtful combination of activities, relaxation and personal time." },
  { v: "immersive_exploratory", label: "Immersive & Exploratory", desc: "A more structured experience with opportunities for learning and personal exploration." },
  { v: "active_adventurous", label: "Active & Adventurous", desc: "An energising experience involving movement, nature or physical activity." },
  { v: "deep_reflective", label: "Deep & Reflective", desc: "A more intensive experience focused on personal or spiritual exploration." },
  { v: "open_to_guidance", label: "I'm open to guidance", desc: "I'd appreciate help understanding what might suit me." },
];
const COMPANIONS: Opt[] = [
  { v: "alone", label: "On my own" }, { v: "partner", label: "With my partner" },
  { v: "friend_family", label: "With a friend or family member" }, { v: "small_group", label: "With a small group" },
  { v: "not_sure", label: "I'm not sure yet" },
];
const ATMOSPHERE: Opt[] = [
  { v: "quiet_personal", label: "Quiet & Personal", desc: "Plenty of privacy and time for myself." },
  { v: "small_intimate", label: "Small & Intimate", desc: "A smaller group with opportunities for meaningful connection." },
  { v: "social_community", label: "Social & Community-Oriented", desc: "Shared experiences and connecting with others." },
  { v: "balance", label: "A Balance of Both", desc: "Time together, with space for independence." },
  { v: "open", label: "I'm open to different experiences" },
];
const SURROUNDINGS: Opt[] = [
  { v: "mountains", label: "Mountains", desc: "Fresh air, expansive views and a sense of perspective." },
  { v: "ocean_beach", label: "Ocean & Beach", desc: "The rhythm of the waves and the openness of the sea." },
  { v: "forest_jungle", label: "Forest & Jungle", desc: "Immersion in greenery and the natural world." },
  { v: "desert_open", label: "Desert & Open Landscapes", desc: "Stillness, simplicity and wide-open spaces." },
  { v: "sacred_places", label: "Sacred & Spiritual Places", desc: "Places with cultural, historical or spiritual significance." },
  { v: "countryside", label: "Countryside & Rural Escapes", desc: "Peaceful surroundings and a slower rhythm of life." },
  { v: "anywhere", label: "I'm open to anywhere", desc: "The experience matters more to me than the surroundings." },
];
const DURATIONS: Opt[] = [
  { v: "2-3", label: "2–3 days", desc: "A short pause." }, { v: "4-5", label: "4–5 days", desc: "A little more breathing space." },
  { v: "6-9", label: "6–9 days", desc: "A meaningful time away." }, { v: "10-15", label: "10–15 days", desc: "A deeper retreat experience." },
  { v: "16-29", label: "16–29 days", desc: "An extended period of discovery." }, { v: "30+", label: "30 days or longer", desc: "A longer personal journey." },
  { v: "flexible", label: "I'm flexible", desc: "The right experience matters most." },
];
const PRACTICES: Opt[] = [
  "Yoga", "Meditation & Mindfulness", "Breathwork", "Somatic & Body-Based Practices", "Sound & Music-Based Practices",
  "Nature Immersion", "Creative Arts & Expression", "Nutrition & Holistic Wellbeing", "Fasting & Detox Retreats",
  "Personal Development & Coaching", "Spiritual Practices & Ceremonies", "Plant Medicine Retreats",
  "Movement & Outdoor Activities", "I'm open to guidance", "I don't have any particular preferences",
].map((l) => ({ v: l.toLowerCase().replace(/[^a-z]+/g, "_").replace(/^_|_$/g, ""), label: l }));
const BANDS = [
  { v: "under_1000", label: (c: string) => `Under ${c} 1,000` }, { v: "1000_2499", label: (c: string) => `${c} 1,000–2,499` },
  { v: "2500_4999", label: (c: string) => `${c} 2,500–4,999` }, { v: "5000_plus", label: (c: string) => `${c} 5,000 or more` },
  { v: "flexible", label: () => "I'm flexible for the right experience" }, { v: "prefer_not", label: () => "I'd prefer not to specify a budget yet" },
];
const WINDOWS: Opt[] = [
  { v: "3_months", label: "Within the next three months" }, { v: "6_months", label: "Within the next six months" },
  { v: "12_months", label: "Within the next twelve months" }, { v: "flexible", label: "I'm flexible" }, { v: "exploring", label: "I'm still exploring" },
];
const PRACTICAL: Opt[] = [
  "Private accommodation", "Shared accommodation", "Particular dietary preferences", "Accessibility considerations",
  "Retreats suitable for beginners", "Retreats in a particular language", "Travel arrangements or transfer preferences", "Other practical considerations",
].map((l) => ({ v: l.toLowerCase().replace(/[^a-z]+/g, "_").replace(/^_|_$/g, ""), label: l }));

const TOTAL = 8;
const field = "block w-full rounded-xl border-2 border-beige bg-white px-4 py-3.5 text-stone-900 focus:border-forest focus:outline-none";

function Cards({ opts, sel, onPick, cols = "sm:grid-cols-2" }: { opts: Opt[]; sel: string[]; onPick: (v: string) => void; cols?: string }) {
  return (
    <div role="group" className={`grid gap-3 ${cols}`}>
      {opts.map((o) => {
        const on = sel.includes(o.v);
        return (
          <button key={o.v} type="button" aria-pressed={on} onClick={() => onPick(o.v)}
            className={`relative flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest ${on ? "border-forest bg-forest/5" : "border-beige bg-white hover:border-forest/40"}`}>
            {o.icon && <span aria-hidden className={`mt-0.5 shrink-0 ${on ? "text-forest" : "text-warm-brown"}`}>{o.icon}</span>}
            <span>
              <span className="block text-sm font-semibold text-stone-900">{o.label}</span>
              {o.desc && <span className="mt-0.5 block text-xs leading-snug text-stone-500">{o.desc}</span>}
            </span>
            {on && <span aria-hidden className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-forest text-[10px] text-white">✓</span>}
          </button>
        );
      })}
    </div>
  );
}

function Head({ eyebrow, heading, copy, hint }: { eyebrow: string; heading: string; copy?: string[]; hint?: string }) {
  return (
    <div className="mb-6">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B5E1A]">{eyebrow}</p>
      <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold text-forest-green sm:text-3xl">{heading}</h2>
      {copy?.map((c) => <p key={c} className="mt-2 text-sm text-stone-600">{c}</p>)}
      {hint && <p className="mt-3 text-sm font-medium text-stone-700">{hint}</p>}
    </div>
  );
}

export function SeekerQuestionnaire() {
  const router = useRouter();
  const honeypot = useRef<HTMLInputElement>(null);
  const [key] = useState(() => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `seeker-${Date.now()}-${Math.random()}`));
  const [step, setStep] = useState(1); // 1..8 questions, 9 contact
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [intentions, setIntentions] = useState<string[]>([]);
  const [experience, setExperience] = useState<string[]>([]);
  const [companions, setCompanions] = useState<string[]>([]);
  const [atmosphere, setAtmosphere] = useState<string[]>([]);
  const [surroundings, setSurroundings] = useState<string[]>([]);
  const [durations, setDurations] = useState<string[]>([]);
  const [practices, setPractices] = useState<string[]>([]);
  const [currency, setCurrency] = useState<"EUR" | "GBP" | "USD">("EUR");
  const [budget, setBudget] = useState<string[]>([]);
  const [win, setWin] = useState<string[]>([]);
  const [dates, setDates] = useState("");
  const [dest, setDest] = useState("");
  const [openDest, setOpenDest] = useState(false);
  const [practical, setPractical] = useState<string[]>([]);
  const [reflection, setReflection] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);

  const toggle = (set: React.Dispatch<React.SetStateAction<string[]>>, max?: number) => (v: string) =>
    set((c) => (c.includes(v) ? c.filter((x) => x !== v) : max && c.length >= max ? c : [...c, v]));
  const single = (set: React.Dispatch<React.SetStateAction<string[]>>) => (v: string) => set([v]);

  function next() {
    const need: Record<number, boolean> = { 1: !intentions.length, 2: !experience.length, 3: !companions.length || !atmosphere.length, 4: !surroundings.length, 5: !durations.length, 6: !practices.length, 7: !budget.length };
    if (need[step]) { setErr(step === 3 ? "Please choose a companion option and a group atmosphere." : "Please choose at least one option to continue."); return; }
    setErr(""); setStep((s) => s + 1); window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function back() { setErr(""); setStep((s) => Math.max(1, s - 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }

  async function submit() {
    if (busy) return;
    if (!name.trim()) { setErr("Please tell us your first name."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setErr("Please enter a valid email address."); return; }
    setBusy(true); setErr("");
    const band = BANDS.find((b) => b.v === budget[0]);
    try {
      const res = await fetch("/api/seeker-discovery", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: name.trim(), email: email.trim(), phoneWhatsapp: null,
          travelDates: dates.trim() || win[0] || null, travelDatesFlexible: win[0] === "flexible",
          destinationRegion: openDest && !dest.trim() ? "Open to different destinations" : dest.trim() || null,
          budgetRange: band ? `${currency}: ${band.label(currency)}` : null,
          purpose: intentions.join(", "),
          answers: {
            version: 2, intentions, experience: experience[0], companions: companions[0], atmosphere, surroundings, durations, practices,
            currency, budget: budget[0], travelWindow: win[0] ?? null, preferredDates: dates.trim() || null,
            destinations: dest.trim() || null, openToDestinations: openDest, practical, reflection: reflection.trim() || null,
          },
          reflectionGreatRetreat: reflection.trim() || null,
          marketingConsent: consent, idempotencyKey: key, company: (honeypot.current?.value || "").trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) { setErr(json.error || "Something interrupted your submission."); setBusy(false); return; }
      try { sessionStorage.setItem("lp_first_name", name.trim()); } catch {}
      router.push("/thank-you?source=discovery");
    } catch { setErr("Something interrupted your submission."); setBusy(false); }
  }

  const nav = (skip?: boolean) => (
    <div className="mt-8 flex items-center justify-between gap-3">
      {step > 1 ? <button type="button" onClick={back} className="text-sm font-medium text-stone-600 hover:text-forest">← Back</button> : <span />}
      <div className="flex items-center gap-4">
        {skip && <button type="button" onClick={next} className="text-sm font-medium text-stone-600 underline">Skip this question →</button>}
        <button type="button" onClick={next} className="rounded-full bg-forest px-8 py-3 text-sm font-semibold text-white hover:bg-[#345834]">Continue →</button>
      </div>
    </div>
  );

  return (
    <div>
      <input ref={honeypot} type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 opacity-0" />
      {step <= TOTAL && (
        <div className="mb-8" role="progressbar" aria-valuemin={1} aria-valuemax={TOTAL} aria-valuenow={step} aria-valuetext={`Question ${step} of ${TOTAL}`}>
          <p className="mb-2 text-xs font-medium text-stone-500">Question {step} of {TOTAL}</p>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-200"><div className="h-full rounded-full bg-warm-brown transition-[width] duration-500" style={{ width: `${(step / TOTAL) * 100}%` }} /></div>
        </div>
      )}

      {step === 1 && (<div><Head eyebrow="Let's begin with you" heading="What is drawing you towards a retreat?" copy={["Perhaps there's something you'd like to reconnect with, something you'd like to explore, or simply something you need a little space from."]} hint="Choose up to three that feel most relevant to you." />
        <Cards opts={INTENTIONS} sel={intentions} onPick={toggle(setIntentions, 3)} />{nav()}</div>)}
      {step === 2 && (<div><Head eyebrow="Imagine your time away" heading="What kind of retreat experience feels right for you?" copy={["Some retreats offer gentle rest and reflection. Others invite deeper exploration, learning or personal challenge.", "What feels most appropriate for you at this moment?"]} hint="Choose the option that feels closest to what you're looking for." />
        <Cards opts={EXPERIENCE} sel={experience} onPick={single(setExperience)} />{nav()}</div>)}
      {step === 3 && (<div><Head eyebrow="Your time, your way" heading="How would you like to experience your retreat?" copy={["Some of us enjoy meaningful connections with others. Some prefer privacy and quiet. Many appreciate a little of both."]} />
        <p className="mb-2 text-sm font-semibold text-stone-800">Who are you planning to travel with? <span className="font-normal text-stone-500">Choose one.</span></p>
        <Cards opts={COMPANIONS} sel={companions} onPick={single(setCompanions)} cols="sm:grid-cols-3" />
        <p className="mb-2 mt-8 text-sm font-semibold text-stone-800">What kind of atmosphere would you prefer? <span className="font-normal text-stone-500">Choose up to two.</span></p>
        <Cards opts={ATMOSPHERE} sel={atmosphere} onPick={toggle(setAtmosphere, 2)} />{nav()}</div>)}
      {step === 4 && (<div><Head eyebrow="A place to feel at home" heading="Where do you feel most drawn to?" copy={["The surroundings of a retreat can be an important part of the experience.", "Imagine somewhere you would love to wake up, breathe deeply and spend a little time away from everyday life."]} hint="Choose any surroundings that appeal to you." />
        <Cards opts={SURROUNDINGS} sel={surroundings} onPick={toggle(setSurroundings)} /><p className="mt-3 text-xs text-stone-500">These describe types of surroundings only, not specific retreat venues.</p>{nav()}</div>)}
      {step === 5 && (<div><Head eyebrow="Make space for yourself" heading="How much time would you like to set aside?" copy={["A few meaningful days can make a difference. Sometimes, a little longer is exactly what we need.", "What would work best for you?"]} hint="Choose any durations that could work for you." />
        <Cards opts={DURATIONS} sel={durations} onPick={toggle(setDurations)} cols="sm:grid-cols-3" />{nav()}</div>)}
      {step === 6 && (<div><Head eyebrow="Explore what resonates" heading="Are there any practices or experiences you're particularly drawn to?" copy={["You don't need previous experience to be curious about something new.", "Choose what interests you, or leave the possibilities open."]} hint="Choose as many as you like." />
        <Cards opts={PRACTICES} sel={practices} onPick={toggle(setPractices)} cols="sm:grid-cols-3" />
        <p className="mt-3 text-xs text-stone-500">You don't need to know exactly which practices are right for you. We'll take your interests into consideration when exploring the available retreats. Choosing a practice shows interest only. Please do not include medical history here.</p>{nav()}</div>)}
      {step === 7 && (<div><Head eyebrow="Finding the right balance" heading="What budget would you feel comfortable with?" copy={["Meaningful experiences come in many forms and at different price points.", "Knowing your approximate budget helps us explore options that are more realistic for you."]} hint="Choose your approximate retreat budget per person." />
        <div className="mb-4 flex gap-2" role="group" aria-label="Currency">{(["EUR", "GBP", "USD"] as const).map((c) => (
          <button key={c} type="button" aria-pressed={currency === c} onClick={() => setCurrency(c)} className={`rounded-full border-2 px-5 py-2 text-sm font-semibold ${currency === c ? "border-forest bg-forest text-white" : "border-beige bg-white text-stone-700"}`}>{c}</button>))}</div>
        <Cards opts={BANDS.map((b) => ({ v: b.v, label: b.label(currency) }))} sel={budget} onPick={single(setBudget)} />
        <p className="mt-3 text-xs text-stone-500">Please think about the total retreat package price per person, rather than the initial booking payment. Flights and separately arranged travel are not included. These are preference bands, not price guarantees.</p>{nav()}</div>)}
      {step === 8 && (<div><Head eyebrow="Let's make it a little more personal" heading="Is there anything else you'd like us to know?" copy={["Every journey is different.", "If there are particular dates, destinations or preferences that would make a retreat more suitable for you, we'd love to know."]} hint="Everything on this page is optional." />
        <p className="mb-2 text-sm font-semibold text-stone-800">When are you thinking of going?</p>
        <Cards opts={WINDOWS} sel={win} onPick={single(setWin)} cols="sm:grid-cols-3" />
        <input value={dates} onChange={(e) => setDates(e.target.value)} placeholder="Preferred date or date range (optional)" aria-label="Preferred date or date range" className={`${field} mt-3`} maxLength={300} />
        <p className="mb-2 mt-8 text-sm font-semibold text-stone-800">Is there anywhere in particular you'd love to go?</p>
        <input value={dest} onChange={(e) => setDest(e.target.value)} placeholder="Anywhere you're dreaming of?" aria-label="Preferred destinations" className={field} maxLength={500} />
        <label className="mt-3 flex items-center gap-2 text-sm text-stone-700"><input type="checkbox" checked={openDest} onChange={(e) => setOpenDest(e.target.checked)} /> I'm open to different destinations</label>
        <p className="mb-2 mt-8 text-sm font-semibold text-stone-800">Are there any practical preferences we should keep in mind?</p>
        <Cards opts={PRACTICAL} sel={practical} onPick={toggle(setPractical)} cols="sm:grid-cols-2" />
        <p className="mb-2 mt-8 text-sm font-semibold text-stone-800">What would make this retreat feel particularly meaningful for you?</p>
        <textarea value={reflection} onChange={(e) => setReflection(e.target.value)} rows={4} maxLength={3000} aria-label="Personal reflection" placeholder="Perhaps there's something you're hoping to experience, a feeling you'd like to reconnect with, or a particular preference we haven't covered." className={field} />
        <p className="mt-2 text-xs text-stone-500">Share only what you feel comfortable sharing. Please avoid including sensitive medical or personal information.</p>{nav(true)}</div>)}

      {step === 9 && (
        <div>
          <Head eyebrow="Your Light Path is taking shape" heading="Let's stay in touch." copy={["Thank you for sharing a little about what you're looking for.", "We'd love to personally explore the possibilities and share any suitable retreat recommendations with you.", "Let us know where we can reach you."]} />
          <div className="space-y-4">
            <div><label htmlFor="lp-name" className="mb-1 block text-sm font-semibold text-stone-700">First name</label>
              <input id="lp-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" placeholder="Your first name" className={field} maxLength={120} /></div>
            <div><label htmlFor="lp-email" className="mb-1 block text-sm font-semibold text-stone-700">Email address</label>
              <input id="lp-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="Your email address" className={field} /></div>
            <label className="flex items-start gap-3 text-sm text-stone-700"><input type="checkbox" className="mt-1" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <span>I'd also love to hear about new retreats, beautiful destinations and meaningful experiences from Light Path Retreats.<span className="block text-xs text-stone-500">You can unsubscribe from these updates at any time.</span></span></label>
            <p className="text-xs text-stone-500">We'll use your information to review your preferences and respond to your retreat guidance request. Your information will be handled in accordance with our <Link href="/privacy" className="underline">Privacy Policy</Link>.</p>
            {err && <p role="alert" className="text-sm text-red-600">{err}</p>}
            <button type="button" onClick={submit} disabled={busy} className="w-full rounded-full bg-forest px-8 py-4 text-base font-semibold text-white hover:bg-[#345834] disabled:opacity-60">{busy ? "We're bringing your answers together…" : "Find My Light Path →"}</button>
            <p className="text-center text-xs text-stone-500">Personally reviewed · Free &amp; no obligation</p>
            <button type="button" onClick={back} className="block text-sm font-medium text-stone-600 hover:text-forest">← Back to my answers</button>
          </div>
        </div>
      )}
      {step <= TOTAL && err && <p role="alert" className="mt-4 text-sm text-red-600">{err}</p>}
    </div>
  );
}
