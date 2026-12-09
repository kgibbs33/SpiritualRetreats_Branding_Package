import { createAdminClient } from "@/lib/supabase/admin";
import {milestonePreviewEnabled} from "@/lib/retreats/milestone-preview";
import {parseRetreatListParams} from "@/lib/retreats/retreat-filters";
import {searchParamsFor} from "@/lib/retreats/preview-dates";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getRetreatBySlug,
  getRetreatBySlugAdmin,
} from "@/lib/retreats/queries";
import { getAdminSession } from "@/lib/admin/auth";
import { BRAND_NAME } from "@/lib/brand";
import { RetreatDetailContent } from "@/components/retreat/RetreatDetailContent";
import "@/app/retreat-design.css";
import { cleanProfile, type ListingProfile } from "@/lib/leader/profile-labels";
import type { RetreatRow, DepartureRow } from "@/lib/retreats/types";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({
  params,
  searchParams,
}: Props): Promise<Metadata> {
  const { slug } = await params;
  const sp = await searchParams;
  const isPreview = sp.preview === "1";
  let row: RetreatRow | null = null;

  if (isPreview && (await getAdminSession())) {
    const r = await getRetreatBySlugAdmin(slug);
    row = r.row;
  } else {
    const r = await getRetreatBySlug(slug);
    row = r.row;
  }

  if (!row) return { title: `Retreat not found | ${BRAND_NAME}` };

  const ogImage = row.gallery_paths?.[0] || "/brand/og-share.png";
  return {
    title: row.title,
    description:
      row.description?.slice(0, 160) || `Book ${row.title} with ${BRAND_NAME}.`,
    alternates: { canonical: `/retreat/${row.slug}` },
    openGraph: {
      title: row.title,
      description: row.description?.slice(0, 200) || "",
      images: [{ url: ogImage, alt: row.title }],
    },
    ...((isPreview || row.previewOnly) ? { robots: "noindex, nofollow" } : {}),
  };
}

export default async function RetreatDetailPage({
  params,
  searchParams,
}: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const isPreview = sp.preview === "1";
  const hasAdmin = isPreview ? await getAdminSession() : false;

  let row: RetreatRow | null = null;
  let departures: DepartureRow[] = [];
  let error: string | null = null;

  if (hasAdmin) {
    const r = await getRetreatBySlugAdmin(slug);
    row = r.row;
    departures = r.departures;
    error = r.error;
  } else {
    const r = await getRetreatBySlug(slug);
    row = r.row;
    departures = r.departures;
    error = r.error;
  }

  if (error || !row) notFound();

  // Live payments: shown only when the flag is on, the key is live and this retreat has an enabled payout row.
  let pay: { policyText: string } | null = null;
  if (process.env.BOOKING_CHECKOUT_LIVE_ENABLED === "true" && /^(sk|rk)_live_/.test(process.env.STRIPE_LIVE_SECRET_KEY ?? "") && !hasAdmin && !row.previewOnly) {
    const { data } = await createAdminClient().from("retreat_payout_accounts").select("policy_text").eq("retreat_id", row.id).eq("enabled", true).maybeSingle();
    if (data?.policy_text) pay = { policyText: data.policy_text };
  }

  let profile: ListingProfile = {};
  if (!row.previewOnly) {
    try {
      const admin = createAdminClient();
      const { data: src } = await admin.from("retreats").select("source_submission_id").eq("id", row.id).maybeSingle();
      if (src?.source_submission_id) {
        const { data: d } = await admin.from("listing_drafts").select("details, submitted_at").eq("submission_id", src.source_submission_id).maybeSingle();
        if (d?.submitted_at) profile = cleanProfile(d.details);
      }
    } catch { /* the page works without the profile */ }
  }

  return (
    <RetreatDetailContent
      profile={profile}
      returnSearch={milestonePreviewEnabled()&&typeof sp.search==="string"?searchParamsFor(parseRetreatListParams(Object.fromEntries(new URLSearchParams(sp.search).keys().map(k=>[k,new URLSearchParams(sp.search as string).getAll(k)])))).toString():undefined}
      row={row}
      departures={departures}
      hasAdmin={Boolean(hasAdmin)}
      pay={pay}
    />
  );
}
