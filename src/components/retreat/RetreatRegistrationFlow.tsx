"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ListingConsents } from "@/components/ui/ListingConsents";
import { BrandImage } from "@/components/ui/BrandImage";
import { RETREAT_CATEGORY_TILE_OPTIONS } from "@/lib/retreat-categories";
import { checkListingText } from "@/lib/listing-text-rules";

// Six main steps after the contact screen (09.2 section 8).
const STEP_TITLES = [
  "Experience categories",
  "Retreat surroundings",
  "Duration and capacity",
  "Pricing",
  "Your retreat",
  "Final details",
];

const GROUPS: { name: string; slugs: string[] }[] = [
  { name: "Movement & Mindfulness", slugs: ["yoga", "meditation", "silent", "breathwork", "somatic"] },
  { name: "Wellness & Renewal", slugs: ["wellness", "detox_renewal", "reiki", "energy_healing", "sound_healing", "chakra_balancing"] },
  { name: "Spiritual Exploration", slugs: ["spiritual_awakening", "kundalini_activation", "shamanic_healing", "plant_medicine_integration", "sacred_feminine", "sacred_masculine", "vision_quest"] },
  { name: "Personal Growth & Transformation", slugs: ["inner_child_healing", "shadow_work", "trauma_release", "manifestation", "abundance_prosperity", "life_purpose", "couples_spiritual", "alchemist_transformation"] },
  { name: "Nature & Adventure", slugs: ["nature_connection", "adventure"] },
  { name: "Creativity & Professional Development", slugs: ["creative", "leadership", "other"] },
];

const SURROUNDINGS: { value: string; label: string; img: string }[] = [
  { value: "mountains", label: "Mountains", img: "/images/sacred-valley.jpg" },
  { value: "ocean", label: "Ocean and beach", img: "/images/beach-wellness.jpg" },
  { value: "jungle", label: "Jungle and forest", img: "/images/nature-immersion.jpg" },
  { value: "desert", label: "Desert", img: "/images/hero-nature.jpg" },
  { value: "sacred", label: "Sacred site", img: "/images/meditation-nature.jpg" },
  { value: "country", label: "Countryside", img: "/images/mindfulness-retreat.jpg" },
  { value: "anywhere", label: "Other or varied", img: "" },
];

const BASES = [
  ["per_person", "Per person"],
  ["per_couple", "Per couple"],
  ["variable", "Variable package pricing"],
];
const CURRENCIES = ["EUR", "GBP", "USD", "Other"];
const ACTIVITIES = ["Water activities", "Hiking or climbing", "Horse riding", "Ceremony or plant medicine", "Fasting or detox", "Cold exposure or intense breathwork", "Other"];
const MEMBERSHIPS: [string, string][] = [
  ["bronze_monthly", "Bronze monthly, €12.22 a month (default)"],
  ["bronze_annual", "Bronze annual, €122.22 a year"],
  ["silver_monthly", "Silver, €49.99 a month"],
  ["gold_monthly", "Gold, €129.99 a month"],
];

type Errs = Record<string, string>;
const input = "block w-full rounded-xl border-2 border-stone-200 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-300 focus:border-[#104c3b] focus:outline-none";
const label = "block text-sm font-semibold text-stone-700";

function Field({ id, title, hint, error, children }: { id: string; title: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1" data-field={id}>
      <label htmlFor={id} className={label}>{title}</label>
      {hint && <p className="text-xs text-stone-500">{hint}</p>}
      {children}
      {error && <p id={`${id}-err`} className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5">
      <legend className="px-2 text-sm font-semibold uppercase tracking-wide text-[#104c3b]">{title}</legend>
      {children}
    </fieldset>
  );
}

export function RetreatRegistrationFlow() {
  const router = useRouter();
  const honeypot = useRef<HTMLInputElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0); // 0 = qualification + contact, 1..6 = main steps
  const [errors, setErrors] = useState<Errs>({});
  const [submitting, setSubmitting] = useState(false);

  // contact
  const [qualified, setQualified] = useState(false);
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [intro, setIntro] = useState("");
  // 1 categories
  const [categories, setCategories] = useState<string[]>([]);
  const [categoryOther, setCategoryOther] = useState("");
  const [open, setOpen] = useState<string[]>([GROUPS[0].name]);
  // 2 surroundings
  const [surroundings, setSurroundings] = useState<string[]>([]);
  // 3 duration, capacity
  const [days, setDays] = useState("");
  const [nights, setNights] = useState("");
  const [variations, setVariations] = useState("");
  const [capacity, setCapacity] = useState("");
  // 4 pricing
  const [currency, setCurrency] = useState("");
  const [otherCurrency, setOtherCurrency] = useState("");
  const [price, setPrice] = useState("");
  const [basis, setBasis] = useState("");
  // 5 retreat
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [venueType, setVenueType] = useState("");
  const [venueOwnership, setVenueOwnership] = useState("");
  const [venueName, setVenueName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [leaderName, setLeaderName] = useState("");
  const [facilitators, setFacilitators] = useState("");
  // 6 final
  const [insurance, setInsurance] = useState("");
  const [activities, setActivities] = useState<string[]>([]);
  const [activityNotes, setActivityNotes] = useState("");
  const [membership, setMembership] = useState("bronze_monthly");
  const [startConfirm, setStartConfirm] = useState(false);
  const [terms, setTerms] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => { topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }, [step]);

  const toggle = (list: string[], set: (v: string[]) => void, v: string) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  function focusFirst(e: Errs) {
    const first = Object.keys(e).find((k) => k !== "form");
    if (!first) return;
    setTimeout(() => {
      const el = document.getElementById(first) ?? document.querySelector(`[data-field="${first}"]`);
      (el as HTMLElement | null)?.scrollIntoView({ behavior: "smooth", block: "center" });
      (el as HTMLElement | null)?.focus?.();
    }, 30);
  }

  const textCheck = (v: string) => (v.trim() && checkListingText(v) ? "Please remove any website, email address, phone number or social handle from this field." : "");

  function validate(s: number): Errs {
    const e: Errs = {};
    if (s === 0) {
      if (!qualified) e.qualified = "Please confirm your venue arrangements, dates, programme and pricing are in place.";
      if (!contactName.trim()) e.contactName = "Please tell us your first name.";
      if (!/^\S+@\S+\.\S+$/.test(email.trim())) e.email = "Please enter a valid email address.";
      const t = textCheck(intro); if (t) e.intro = t;
    }
    if (s === 1 && categories.length === 0) e.categories = "Choose at least one category.";
    if (s === 1 && categories.includes("other") && !categoryOther.trim()) e.categoryOther = "Please describe the other category.";
    if (s === 2 && surroundings.length === 0) e.surroundings = "Choose at least one surrounding.";
    if (s === 3) {
      if (!(Number(days) > 0)) e.days = "Enter the number of days.";
      if (nights === "" || Number(nights) < 0) e.nights = "Enter the number of nights.";
      if (!(Number(capacity) > 0)) e.capacity = "Enter the maximum number of guests.";
    }
    if (s === 4) {
      if (!currency) e.currency = "Choose the currency you sell in.";
      if (currency === "Other" && !otherCurrency.trim()) e.otherCurrency = "Enter the currency code, for example CHF.";
      if (basis !== "variable" && !(Number(price) > 0)) e.price = "Enter the full retreat price.";
      if (!basis) e.basis = "Choose the pricing basis.";
    }
    if (s === 5) {
      if (!title.trim()) e.title = "Enter the retreat name.";
      else { const t = textCheck(title); if (t) e.title = t; }
      if (!location.trim()) e.location = "Enter the confirmed location.";
      else { const t = textCheck(location); if (t) e.location = t; }
      if (!venueType) e.venueType = "Choose the venue type.";
      if (!venueOwnership) e.venueOwnership = "Choose who owns or manages the venue.";
      if (!startDate) e.startDate = "Enter the start date.";
      if (!endDate) e.endDate = "Enter the end date.";
      if (startDate && endDate && endDate < startDate) e.endDate = "The end date must be after the start date.";
      if (!leaderName.trim()) e.leaderName = "Enter the Retreat Leader's name.";
      const t = textCheck(facilitators); if (t) e.facilitators = t;
    }
    if (s === 6) {
      if (!insurance) e.insurance = "Choose your insurance status.";
      if (activities.length && !activityNotes.trim()) e.activityNotes = "Add a short note about these activities.";
      else { const t = textCheck(activityNotes); if (t) e.activityNotes = t; }
      if (!terms) e.terms = "Please agree to the Retreat Leader Terms and read the Privacy Policy.";
      if (new Date() >= new Date("2027-03-01T00:00:00Z") && !startConfirm) e.startConfirm = "Please confirm your paid Membership starts on 1 April 2027.";
    }
    return e;
  }

  function next() {
    const e = validate(step);
    setErrors(e);
    if (Object.keys(e).length) { focusFirst(e); return; }
    setStep((s) => Math.min(s + 1, 6));
  }
  function back() { setErrors({}); setStep((s) => Math.max(s - 1, 0)); }

  async function submit() {
    if (submitting) return;
    const e = validate(6);
    setErrors(e);
    if (Object.keys(e).length) { focusFirst(e); return; }
    setSubmitting(true);
    const d = Number(days);
    const duration = variations.trim() ? "flexible" : d <= 3 ? "weekend" : d <= 7 ? "week" : d <= 14 ? "twoweeks" : "month";
    const cur = currency === "Other" ? otherCurrency.trim().toUpperCase() : currency;
    const basisLabel = BASES.find((b) => b[0] === basis)?.[1].toLowerCase() ?? basis;
    const payload = {
      termsAccepted: terms, marketingOptIn: marketing, membershipChoice: membership, startConfirmed: startConfirm,
      contactName: contactName.trim(), email: email.trim(),
      company: (honeypot.current?.value || "").trim(),
      retreatTitle: title.trim(),
      location: location.trim() || null,
      startDate: startDate || null, endDate: endDate || null,
      description: intro.trim() || null,
      capacity: Number(capacity) || null,
      priceRange: basis === "variable" ? `${cur} variable package pricing` : `${cur} ${price} ${basisLabel}`,
      facilitatorNotes: facilitators.trim() || null,
      ownerType: null,
      category: categories,
      categoryOther: categories.includes("other") ? categoryOther.trim() || null : null,
      environment: surroundings.length === 1 ? surroundings[0] : "anywhere",
      duration,
      registration: {
        flow: "six-step-v1", surroundings, days: d, nights: Number(nights), durationVariations: variations.trim() || null,
        currency: cur, price: basis === "variable" ? null : Number(price), pricingBasis: basis,
        venueType, venueOwnership, venueName: venueName.trim() || null, leaderName: leaderName.trim(),
        insurance, specialistActivities: activities, specialistActivityNotes: activityNotes.trim() || null,
      },
    };
    try {
      const res = await fetch("/api/retreat-submission", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const map: Record<string, string> = { retreatTitle: "title", location: "location", description: "intro", facilitatorNotes: "facilitators", contactName: "contactName", email: "email" };
        const f = json.field ? map[json.field] : undefined;
        const ne: Errs = f ? { [f]: json.error || "Please check this field.", form: "Please check the highlighted field and try again. Nothing you entered has been lost." } : { form: json.error || "Submission failed. Please try again. Nothing you entered has been lost." };
        if (f) { const back = f === "contactName" || f === "email" || f === "intro" ? 0 : 5; setStep(back); }
        setErrors(ne); setSubmitting(false); focusFirst(ne);
        return;
      }
      router.push("/thank-you?source=retreat-intake");
    } catch {
      setErrors({ form: "We could not reach the server. Please check your connection and try again. Nothing you entered has been lost." });
      setSubmitting(false);
    }
  }

  const errList = Object.entries(errors).filter(([k]) => k !== "form");

  return (
    <div ref={topRef} className="scroll-mt-24">
      <input ref={honeypot} name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {step > 0 && (
        <div className="mb-8">
          <div className="mb-2 flex items-center justify-between text-xs font-medium text-stone-500">
            <span>Step {step} of 6: {STEP_TITLES[step - 1]}</span>
            <span>{Math.round((step / 6) * 100)}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-200">
            <div className="h-full rounded-full bg-[#104c3b] transition-[width] duration-500" style={{ width: `${(step / 6) * 100}%` }} />
          </div>
        </div>
      )}

      {errors.form && <div role="alert" className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{errors.form}</div>}

      {step === 0 && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#c9a24a]/50 bg-[#fdf6ef] p-5 text-sm leading-6 text-stone-700">
            <p className="font-semibold text-[#104c3b]">Before you register</p>
            <p className="mt-1">This registration is for Retreat Leaders who already have confirmed venue arrangements, dates, a programme and pricing. If you only host space and do not run retreats, please <Link href="/find-a-venue" className="underline">apply as a venue</Link> instead.</p>
            <label className="mt-3 flex items-start gap-3" data-field="qualified" id="qualified" tabIndex={-1}>
              <input type="checkbox" checked={qualified} onChange={(e) => setQualified(e.target.checked)} className="mt-1 h-4 w-4" />
              <span>My venue arrangements, dates, programme and pricing are confirmed.</span>
            </label>
            {errors.qualified && <p className="mt-1 text-sm text-red-600">{errors.qualified}</p>}
          </div>
          <Field id="contactName" title="Your first name" error={errors.contactName}>
            <input id="contactName" name="contactName" autoComplete="given-name" value={contactName} onChange={(e) => setContactName(e.target.value)} aria-invalid={!!errors.contactName} className={input} />
          </Field>
          <Field id="email" title="Email address" hint="We use this for your listing updates." error={errors.email}>
            <input id="email" name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} className={input} />
          </Field>
          <Field id="intro" title="Tell us about your retreat (optional)" hint="A few words are fine. You can add details later. No photographs, card details or full itinerary needed now." error={errors.intro}>
            <textarea id="intro" name="description" rows={4} value={intro} onChange={(e) => setIntro(e.target.value)} className={input} />
          </Field>
          <button type="button" onClick={next} className="w-full rounded-xl bg-[#104c3b] px-6 py-4 font-semibold text-white hover:bg-[#0c3a2d]">Start registration &rarr;</button>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#104c3b]">What kind of retreat is it?</h2>
          <p className="text-stone-600">Choose every category that fits, across any group. <strong>{categories.length} selected.</strong></p>
          {GROUPS.map((g) => {
            const isOpen = open.includes(g.name);
            const n = g.slugs.filter((s) => categories.includes(s)).length;
            return (
              <div key={g.name} className="rounded-2xl border border-stone-200 bg-white">
                <button type="button" aria-expanded={isOpen} onClick={() => toggle(open, setOpen, g.name)} className="flex w-full items-center justify-between px-5 py-4 text-left font-semibold text-[#104c3b]">
                  <span>{g.name}{n > 0 && <span className="ml-2 rounded-full bg-[#104c3b] px-2 py-0.5 text-xs text-white">{n}</span>}</span>
                  <span aria-hidden>{isOpen ? "−" : "+"}</span>
                </button>
                <div className={isOpen ? "grid gap-2 px-5 pb-5 sm:grid-cols-2" : "hidden"}>
                  {g.slugs.map((slug) => {
                    const o = RETREAT_CATEGORY_TILE_OPTIONS.find((t) => t.value === slug);
                    const lbl = o ? o.label.replace(/ Retreat$/, "") : slug;
                    const on = categories.includes(slug);
                    return (
                      <button key={slug} type="button" aria-pressed={on} onClick={() => toggle(categories, setCategories, slug)}
                        className={`rounded-xl border-2 px-4 py-3 text-left text-sm transition ${on ? "border-[#104c3b] bg-[#104c3b]/5" : "border-stone-200 hover:border-[#104c3b]/40"}`}>
                        <span className="font-medium">{on ? "✓ " : ""}{lbl}</span>{o?.sub && <span className="block text-xs text-stone-500">{o.sub}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
          {categories.includes("other") && (
            <Field id="categoryOther" title="Describe the other category" error={errors.categoryOther}>
              <input id="categoryOther" value={categoryOther} onChange={(e) => setCategoryOther(e.target.value)} className={input} />
            </Field>
          )}
          {errors.categories && <p className="text-sm text-red-600" id="categories" tabIndex={-1}>{errors.categories}</p>}
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#104c3b]">What are the surroundings like?</h2>
          <p className="text-stone-600">Choose all that apply. Photos are illustrative.</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {SURROUNDINGS.map((s) => {
              const on = surroundings.includes(s.value);
              return (
                <button key={s.value} type="button" aria-pressed={on} onClick={() => toggle(surroundings, setSurroundings, s.value)}
                  className={`relative overflow-hidden rounded-2xl border-4 text-left transition ${on ? "border-[#104c3b]" : "border-transparent"}`}>
                  <div className="relative h-32 bg-stone-100"><BrandImage slot={{ src: s.img, alt: s.label }} fill sizes="200px" /></div>
                  <span className="block bg-white px-3 py-2 text-sm font-medium">{s.label}</span>
                  {on && <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#104c3b] text-white" aria-hidden>✓</span>}
                </button>
              );
            })}
          </div>
          {errors.surroundings && <p className="text-sm text-red-600" id="surroundings" tabIndex={-1}>{errors.surroundings}</p>}
        </div>
      )}

      {step === 3 && (
        <div className="space-y-5">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#104c3b]">How long, and how many guests?</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field id="days" title="Days" error={errors.days}><input id="days" type="number" min={1} inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value)} className={input} /></Field>
            <Field id="nights" title="Nights" error={errors.nights}><input id="nights" type="number" min={0} inputMode="numeric" value={nights} onChange={(e) => setNights(e.target.value)} className={input} /></Field>
          </div>
          <Field id="variations" title="Other confirmed lengths (optional)" hint="For example, a shorter option of 5 days.">
            <input id="variations" value={variations} onChange={(e) => setVariations(e.target.value)} className={input} />
          </Field>
          <Field id="capacity" title="Maximum number of guests" hint="Room types and occupancy come later, when you create your listing." error={errors.capacity}>
            <input id="capacity" type="number" min={1} inputMode="numeric" value={capacity} onChange={(e) => setCapacity(e.target.value)} className={input} />
          </Field>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-5">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#104c3b]">What does your retreat cost?</h2>
          <Field id="currency" title="Currency you sell in" error={errors.currency}>
            <select id="currency" value={currency} onChange={(e) => setCurrency(e.target.value)} className={input}>
              <option value="">Choose a currency</option>
              {CURRENCIES.map((c) => <option key={c} value={c}>{c === "Other" ? "Other currency" : c}</option>)}
            </select>
          </Field>
          {currency === "Other" && (
            <Field id="otherCurrency" title="Currency code" hint="We check whether we can take payments in it before booking opens." error={errors.otherCurrency}>
              <input id="otherCurrency" maxLength={5} value={otherCurrency} onChange={(e) => setOtherCurrency(e.target.value)} className={input} />
            </Field>
          )}
          <Field id="basis" title="Pricing basis" error={errors.basis}>
            <select id="basis" value={basis} onChange={(e) => setBasis(e.target.value)} className={input}>
              <option value="">Choose a basis</option>
              {BASES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </Field>
          {basis !== "variable" && (
            <Field id="price" title="Full retreat price" error={errors.price}>
              <input id="price" type="number" min={0} inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} className={input} />
            </Field>
          )}
          {basis === "variable" && <p className="text-sm text-stone-600">We will ask for your package prices when you create your listing.</p>}
        </div>
      )}

      {step === 5 && (
        <div className="space-y-5">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#104c3b]">Your retreat</h2>
          <Section title="Retreat name and location">
            <Field id="title" title="Retreat name" error={errors.title}><input id="title" value={title} onChange={(e) => setTitle(e.target.value)} className={input} /></Field>
            <Field id="location" title="Confirmed location" hint="Town and country is enough." error={errors.location}><input id="location" value={location} onChange={(e) => setLocation(e.target.value)} className={input} /></Field>
          </Section>
          <Section title="Venue type and ownership">
            <Field id="venueType" title="Venue type" error={errors.venueType}>
              <select id="venueType" value={venueType} onChange={(e) => setVenueType(e.target.value)} className={input}>
                <option value="">Choose</option>
                {["Retreat centre", "Hotel or resort", "Villa or private house", "Eco lodge or farm", "Other"].map((v) => <option key={v}>{v}</option>)}
              </select>
            </Field>
            <Field id="venueOwnership" title="Ownership" error={errors.venueOwnership}>
              <select id="venueOwnership" value={venueOwnership} onChange={(e) => setVenueOwnership(e.target.value)} className={input}>
                <option value="">Choose</option>
                <option value="own">I own or manage the venue</option>
                <option value="hired">I hire a venue for my retreat</option>
              </select>
            </Field>
            {venueOwnership === "hired" && (
              <Field id="venueName" title="Venue name (optional)"><input id="venueName" value={venueName} onChange={(e) => setVenueName(e.target.value)} className={input} /></Field>
            )}
          </Section>
          <Section title="Confirmed dates">
            <div className="grid grid-cols-2 gap-4">
              <Field id="startDate" title="Start date" error={errors.startDate}><input id="startDate" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={input} /></Field>
              <Field id="endDate" title="End date" error={errors.endDate}><input id="endDate" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={input} /></Field>
            </div>
          </Section>
          <Section title="Retreat Leader and facilitators">
            <Field id="leaderName" title="Retreat Leader name" error={errors.leaderName}><input id="leaderName" value={leaderName} onChange={(e) => setLeaderName(e.target.value)} className={input} /></Field>
            <Field id="facilitators" title="Other facilitators (optional)" hint="Names and a line about their background. No links or contact details." error={errors.facilitators}>
              <textarea id="facilitators" rows={3} value={facilitators} onChange={(e) => setFacilitators(e.target.value)} className={input} />
            </Field>
          </Section>
        </div>
      )}

      {step === 6 && (
        <div className="space-y-5">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#104c3b]">Final details</h2>
          <Section title="Insurance declaration">
            <Field id="insurance" title="Your insurance" error={errors.insurance}>
              <select id="insurance" value={insurance} onChange={(e) => setInsurance(e.target.value)} className={input}>
                <option value="">Choose</option>
                <option value="have">I have public liability insurance for my retreats</option>
                <option value="arrange">I will arrange it before my listing goes live</option>
              </select>
            </Field>
          </Section>
          <Section title="Specialist activities">
            <p className="text-sm text-stone-600">Tick any that your retreat includes.</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {ACTIVITIES.map((a) => (
                <label key={a} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={activities.includes(a)} onChange={() => toggle(activities, setActivities, a)} className="h-4 w-4" />{a}</label>
              ))}
            </div>
            {activities.length > 0 && (
              <Field id="activityNotes" title="Tell us a little more" hint="Safety arrangements, guides or experience." error={errors.activityNotes}>
                <textarea id="activityNotes" rows={3} value={activityNotes} onChange={(e) => setActivityNotes(e.target.value)} className={input} />
              </Field>
            )}
          </Section>
          <Section title="Membership interest">
            <p className="text-sm text-stone-600">Bronze is free until 31 March 2027 for every eligible listing approved and activated by then. Choose what you would like from 1 April 2027. You can change or cancel until 1 March 2027 and pay nothing. We take no payment now.</p>
            {MEMBERSHIPS.map(([v, l]) => (
              <label key={v} className="flex items-center gap-2 text-sm"><input type="radio" name="membership" checked={membership === v} onChange={() => setMembership(v)} className="h-4 w-4" />{l}</label>
            ))}
            {new Date() >= new Date("2027-03-01T00:00:00Z") && (
              <label className="flex items-start gap-2 text-sm" id="startConfirm" tabIndex={-1}><input type="checkbox" checked={startConfirm} onChange={(e) => setStartConfirm(e.target.checked)} className="mt-1 h-4 w-4" />I confirm my selected paid Membership starts on 1 April 2027.</label>
            )}
            {errors.startConfirm && <p className="text-sm text-red-600">{errors.startConfirm}</p>}
          </Section>
          <div id="terms" tabIndex={-1}>
            <ListingConsents role="planner" accepted={terms} onAccepted={setTerms} marketing={marketing} onMarketing={setMarketing} />
            {errors.terms && <p className="mt-2 text-sm text-red-600">{errors.terms}</p>}
          </div>
          <p className="text-xs text-stone-500">You do not need to upload photographs or documents now.</p>
        </div>
      )}

      {step > 0 && (
        <div className="mt-8 space-y-3">
          {errList.length > 0 && (
            <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              Please fix {errList.length === 1 ? "this item" : `these ${errList.length} items`} to continue:
              <ul className="mt-1 list-disc pl-5">{errList.map(([k, v]) => <li key={k}>{v}</li>)}</ul>
            </div>
          )}
          <div className="flex gap-3">
            <button type="button" onClick={back} disabled={submitting} className="rounded-xl border-2 border-stone-200 px-6 py-3 font-semibold text-stone-700 hover:bg-stone-50">&larr; Back</button>
            {step < 6 ? (
              <button type="button" onClick={next} className="flex-1 rounded-xl bg-[#104c3b] px-6 py-3 font-semibold text-white hover:bg-[#0c3a2d]">Continue &rarr;</button>
            ) : (
              <button type="button" onClick={submit} disabled={submitting} aria-busy={submitting} className="flex-1 rounded-xl bg-[#104c3b] px-6 py-3 font-semibold text-white hover:bg-[#0c3a2d] disabled:opacity-70">
                {submitting ? "Submitting your registration, please wait..." : "Submit my registration"}
              </button>
            )}
          </div>
          {submitting && <p role="status" className="text-sm text-stone-600">We are securely recording your registration. Please do not close this page.</p>}
        </div>
      )}
    </div>
  );
}
