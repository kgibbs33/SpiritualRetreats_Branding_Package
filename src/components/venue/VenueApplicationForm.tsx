"use client";
import { ListingConsents } from "@/components/ui/ListingConsents";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const fieldClass =
  "block w-full rounded-xl border-2 border-sage-mist bg-white px-4 py-3 text-celestial-navy placeholder:text-stone-300 focus:border-river-teal focus:outline-none focus-visible:ring-2 focus-visible:ring-river-teal/30 transition-colors";

const labelClass = "block text-sm font-semibold text-stone-700";

const ErrCtx = createContext<Record<string, string>>({});

function Field({
  id,
  label,
  required,
  children,
  error,
}: {
  id: string;
  label: string;
  required?: boolean;
  children: React.ReactNode;
  error?: string;
}) {
  const errs = useContext(ErrCtx);
  error = error ?? errs[id];
  return (
    <div className="space-y-1">
      <label htmlFor={id} className={labelClass}>
        {label}
        {required ? <span className="text-red-500"> *</span> : (
          <span className="font-normal text-stone-400"> (optional)</span>
        )}
      </label>
      {children}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

export function VenueApplicationForm() {
  const router = useRouter();
  const honeypotRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  useEffect(() => { topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }, [step]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    contactName: "",
    email: "",
    phone: "",
    venueName: "",
    relationship: "",
    website: "",
    country: "",
    location: "",
    capacity: "",
    bedrooms: "",
    practiceSpace: "",
    practiceSpaceDetails: "",
    catering: "",
    exclusiveUse: "",
    facilities: "",
    suitableRetreatTypes: "",
    accessNotes: "",
    priceRange: "",
    minimumStay: "",
    description: "",
    consent: false,
    marketingOptIn: false,
  });

  const set = (key: string, value: string | boolean) =>
    setForm((f) => ({ ...f, [key]: value }));

  function validate(s: number): Record<string, string> {
    const e: Record<string, string> = {};
    if (s === 1) {
      if (!form.contactName.trim()) e["va-contactName"] = "Please tell us your full name.";
      if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e["va-email"] = "Please enter a valid email address.";
    }
    if (s === 2) {
      if (!form.venueName.trim()) e["va-venueName"] = "Please enter the venue name.";
      if (!form.relationship) e["va-relationship"] = "Please choose your relationship to the venue.";
    }
    if (s === 4 && !form.consent) e.consent = "Please agree to the Venue Terms and read the Privacy Policy.";
    return e;
  }
  function focusFirst(e: Record<string, string>) {
    const first = Object.keys(e).find((k) => k !== "form");
    if (!first) return;
    setTimeout(() => { const el = document.getElementById(first); el?.scrollIntoView({ behavior: "smooth", block: "center" }); el?.focus(); }, 30);
  }
  function next() {
    const e = validate(step);
    setErrors(e);
    if (Object.keys(e).length) { focusFirst(e); return; }
    setStep((s) => Math.min(s + 1, 4));
  }
  function back() { setErrors({}); setStep((s) => Math.max(s - 1, 1)); }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (step < 4) { next(); return; }
    if (submitting) return;
    const v = validate(4);
    setErrors(v);
    if (Object.keys(v).length) { focusFirst(v); return; }

    setSubmitting(true);

    const payload = {
      contactName: form.contactName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || null,
      venueName: form.venueName.trim(),
      relationship: form.relationship || null,
      website: form.website.trim() || null,
      country: form.country.trim() || null,
      location: form.location.trim() || null,
      capacity: form.capacity ? Number(form.capacity) : null,
      bedrooms: form.bedrooms ? Number(form.bedrooms) : null,
      practiceSpace: form.practiceSpace ? form.practiceSpace === "yes" : null,
      practiceSpaceDetails: form.practiceSpaceDetails.trim() || null,
      catering: form.catering.trim() || null,
      exclusiveUse: form.exclusiveUse ? form.exclusiveUse === "yes" : null,
      facilities: form.facilities.trim() || null,
      suitableRetreatTypes: form.suitableRetreatTypes.trim() || null,
      accessNotes: form.accessNotes.trim() || null,
      priceRange: form.priceRange.trim() || null,
      minimumStay: form.minimumStay.trim() || null,
      description: form.description.trim() || null,
      consent: true,
      termsAccepted: form.consent,
      marketingOptIn: form.marketingOptIn,
      company: (honeypotRef.current?.value || "").trim(),
    };

    try {
      const res = await fetch("/api/venue-submission", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrors({ form: (json.error || "We could not complete your registration just yet.") + " Please check the details and try again. Nothing you entered has been lost." });
        setSubmitting(false);
        return;
      }
      router.push("/thank-you?source=venue-application");
    } catch {
      setErrors({ form: "We could not reach the server. Please check your connection and try again. Nothing you entered has been lost." });
      setSubmitting(false);
    }
  }

  return (
    <ErrCtx.Provider value={errors}>
    <div ref={topRef} className="mx-auto max-w-3xl px-4 py-10 scroll-mt-24 sm:px-6">
    <div className="mb-8 text-center"><p className="text-xs font-medium uppercase tracking-wider text-sacred-gold">Let&apos;s begin</p><h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold text-[#104c3b]">Let&apos;s introduce your venue.</h1><p className="mt-2 text-stone-600">Every meaningful experience begins with a special place. We would love to discover yours.</p></div>
    <div className="mb-6"><div className="mb-2 flex justify-between text-xs font-medium text-stone-500"><span>Step {step} of 4</span><span>{["Your details", "Your venue", "Spaces and facilities", "Pricing and terms"][step - 1]}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-stone-200"><div className="h-full rounded-full bg-[#104c3b] transition-[width] duration-500" style={{ width: `${step * 25}%` }} /></div></div>
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Honeypot */}
      <input
        ref={honeypotRef}
        type="text"
        name="company"
        autoComplete="off"
        tabIndex={-1}
        aria-hidden="true"
        defaultValue=""
        className="pointer-events-none absolute left-[-9999px] h-0 w-0 opacity-0"
      />

      {errors.form && (
        <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {errors.form}
        </div>
      )}

      {/* Contact */}
{step === 1 && (
      <fieldset className="rounded-2xl border border-sage-mist bg-white p-5 sm:p-6">
        <legend className="px-2 text-sm font-semibold uppercase tracking-wider text-forest-green">
          Your details
        </legend>
        <div className="space-y-4">
          <Field id="va-contactName" label="Contact name" required>
            <input
              id="va-contactName"
              type="text"
              autoComplete="name"
              value={form.contactName}
              onChange={(e) => set("contactName", e.target.value)}
              placeholder="Your name"
              required
              className={fieldClass}
            />
          </Field>
          <Field id="va-email" label="Email" required>
            <input
              id="va-email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              placeholder="you@example.com"
              required
              className={fieldClass}
            />
          </Field>
          <Field id="va-phone" label="Phone">
            <input
              id="va-phone"
              type="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
              placeholder="+44…"
              className={fieldClass}
            />
          </Field>
        </div>
      </fieldset>
)}

      {/* Venue */}
{step === 2 && (
      <fieldset className="rounded-2xl border border-sage-mist bg-white p-5 sm:p-6">
        <legend className="px-2 text-sm font-semibold uppercase tracking-wider text-forest-green">
          The venue
        </legend>
        <div className="space-y-4">
          <Field id="va-venueName" label="Venue name" required>
            <input
              id="va-venueName"
              type="text"
              value={form.venueName}
              onChange={(e) => set("venueName", e.target.value)}
              placeholder="Name of your venue"
              required
              className={fieldClass}
            />
          
            <p className="mt-1 text-xs text-stone-400">No websites, emails, phone numbers or social links. You can name the venue and town in plain text.</p></Field>
          <Field id="va-relationship" label="Your relationship to the property" required>
            <select
              id="va-relationship"
              value={form.relationship}
              onChange={(e) => set("relationship", e.target.value)}
              className={fieldClass}
            >
              <option value="">Select…</option>
              <option value="owner">Owner</option>
              <option value="manager">Manager</option>
              <option value="other">Other</option>
            </select>
          </Field>
          <Field id="va-website" label="Website">
            <input
              id="va-website"
              type="url"
              value={form.website}
              onChange={(e) => set("website", e.target.value)}
              placeholder="https://…"
              className={fieldClass}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="va-country" label="Country">
              <input
                id="va-country"
                type="text"
                value={form.country}
                onChange={(e) => set("country", e.target.value)}
                placeholder="Country"
                className={fieldClass}
              />
            </Field>
            <Field id="va-location" label="Location">
              <input
                id="va-location"
                type="text"
                value={form.location}
                onChange={(e) => set("location", e.target.value)}
                placeholder="Region / town"
                className={fieldClass}
              />
            
            <p className="mt-1 text-xs text-stone-400">No websites, emails, phone numbers or social links. You can name the venue and town in plain text.</p></Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="va-capacity" label="Guest capacity">
              <input
                id="va-capacity"
                type="number"
                min={1}
                value={form.capacity}
                onChange={(e) => set("capacity", e.target.value)}
                placeholder="Max guests"
                className={fieldClass}
              />
            </Field>
            <Field id="va-bedrooms" label="Bedrooms">
              <input
                id="va-bedrooms"
                type="number"
                min={1}
                value={form.bedrooms}
                onChange={(e) => set("bedrooms", e.target.value)}
                placeholder="Number of bedrooms"
                className={fieldClass}
              />
            </Field>
          </div>
        </div>
      </fieldset>
)}

      {/* Facilities */}
{step === 3 && (
      <fieldset className="rounded-2xl border border-sage-mist bg-white p-5 sm:p-6">
        <legend className="px-2 text-sm font-semibold uppercase tracking-wider text-forest-green">
          Facilities &amp; suitability
        </legend>
        <div className="space-y-4">
          <Field id="va-practiceSpace" label="Practice or workshop space">
            <select
              id="va-practiceSpace"
              value={form.practiceSpace}
              onChange={(e) => set("practiceSpace", e.target.value)}
              className={fieldClass}
            >
              <option value="">Select…</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </Field>
          <Field id="va-practiceSpaceDetails" label="Practice / workshop space description">
            <textarea
              id="va-practiceSpaceDetails"
              rows={3}
              value={form.practiceSpaceDetails}
              onChange={(e) => set("practiceSpaceDetails", e.target.value)}
              placeholder="Yoga shala, meditation hall, workshop room…"
              className={fieldClass}
            />
          
            <p className="mt-1 text-xs text-stone-400">No websites, emails, phone numbers or social links. You can name the venue and town in plain text.</p></Field>
          <Field id="va-catering" label="Catering">
            <input
              id="va-catering"
              type="text"
              value={form.catering}
              onChange={(e) => set("catering", e.target.value)}
              placeholder="In-house chef, full board, self-catering…"
              className={fieldClass}
            />
          
            <p className="mt-1 text-xs text-stone-400">No websites, emails, phone numbers or social links. You can name the venue and town in plain text.</p></Field>
          <Field id="va-exclusiveUse" label="Exclusive use available">
            <select
              id="va-exclusiveUse"
              value={form.exclusiveUse}
              onChange={(e) => set("exclusiveUse", e.target.value)}
              className={fieldClass}
            >
              <option value="">Select…</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </Field>
          <Field id="va-facilities" label="Facilities">
            <textarea
              id="va-facilities"
              rows={3}
              value={form.facilities}
              onChange={(e) => set("facilities", e.target.value)}
              placeholder="Pool, sauna, gardens, treatment rooms…"
              className={fieldClass}
            />
          
            <p className="mt-1 text-xs text-stone-400">No websites, emails, phone numbers or social links. You can name the venue and town in plain text.</p></Field>
          <Field id="va-suitableRetreatTypes" label="Suitable retreat types">
            <input
              id="va-suitableRetreatTypes"
              type="text"
              value={form.suitableRetreatTypes}
              onChange={(e) => set("suitableRetreatTypes", e.target.value)}
              placeholder="Yoga, meditation, wellness…"
              className={fieldClass}
            />
          
            <p className="mt-1 text-xs text-stone-400">No websites, emails, phone numbers or social links. You can name the venue and town in plain text.</p></Field>
          <Field id="va-accessNotes" label="Airport / access notes">
            <input
              id="va-accessNotes"
              type="text"
              value={form.accessNotes}
              onChange={(e) => set("accessNotes", e.target.value)}
              placeholder="Nearest airport, transfers…"
              className={fieldClass}
            />
          
            <p className="mt-1 text-xs text-stone-400">No websites, emails, phone numbers or social links. You can name the venue and town in plain text.</p></Field>
        </div>
      </fieldset>
)}
{step === 4 && (<>
      <fieldset className="rounded-2xl border border-sage-mist bg-white p-5 sm:p-6">
        <legend className="px-2 text-sm font-semibold uppercase tracking-wider text-forest-green">Pricing and your description</legend>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="va-priceRange" label="Price range">
              <input
                id="va-priceRange"
                type="text"
                value={form.priceRange}
                onChange={(e) => set("priceRange", e.target.value)}
                placeholder="e.g. per night / per person"
                className={fieldClass}
              />
            </Field>
            <Field id="va-minimumStay" label="Minimum stay">
              <input
                id="va-minimumStay"
                type="text"
                value={form.minimumStay}
                onChange={(e) => set("minimumStay", e.target.value)}
                placeholder="e.g. 3 nights"
                className={fieldClass}
              />
            </Field>
          </div>
          <Field id="va-description" label="Description">
            <textarea
              id="va-description"
              rows={5}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Tell us about your venue and what makes it special…"
              className={fieldClass}
            />
          
            <p className="mt-1 text-xs text-stone-400">No websites, emails, phone numbers or social links. You can name the venue and town in plain text.</p></Field>
        </div>
      </fieldset>

      </>)}
{step === 4 && (<>
      <ListingConsents role="venue" accepted={form.consent} onAccepted={v=>set("consent",v)} marketing={form.marketingOptIn} onMarketing={v=>set("marketingOptIn",v)} />
      {errors.consent && <p id="consent" tabIndex={-1} className="text-sm text-red-600">{errors.consent}</p>}
</>)}
      {Object.keys(errors).filter((k) => k !== "form").length > 0 && (
        <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          Please check the highlighted details to continue:
          <ul className="mt-1 list-disc pl-5">{Object.entries(errors).filter(([k]) => k !== "form").map(([k, v]) => <li key={k}>{v}</li>)}</ul>
        </div>
      )}
      <div className="flex gap-3">
        {step > 1 && <button type="button" onClick={back} disabled={submitting} className="rounded-xl border-2 border-stone-200 px-6 py-3 font-semibold text-stone-700 hover:bg-stone-50">&larr; Back</button>}
        {step < 4 ? (
          <button type="button" onClick={next} className="flex-1 rounded-xl bg-[#104c3b] px-6 py-3 font-semibold text-white hover:bg-[#0c3a2d]">Continue &rarr;</button>
        ) : (
          <button type="submit" disabled={submitting} aria-busy={submitting} className="flex-1 rounded-xl bg-[#104c3b] px-6 py-3 font-semibold text-white hover:bg-[#0c3a2d] disabled:opacity-70">
            {submitting ? "We are bringing your venue information together..." : "Submit my venue"}
          </button>
        )}
      </div>
      {submitting && <p role="status" className="text-sm text-stone-600">Please wait while we submit your registration for personal review.</p>}
      <p className="text-center text-xs text-stone-500">Free to apply. Personally reviewed. No payment required at this stage.</p>
    </form>
    </div>
    </ErrCtx.Provider>
  );
}