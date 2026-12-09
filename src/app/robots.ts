import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { canonicalUrl } from "@/lib/metadata";

// Real production may be indexed. Branch previews stay closed, except the public marketing
// pages on the live domain: demo retreat pages and the listings page keep their own noindex tags.
export default async function robots(): Promise<MetadataRoute.Robots> {
  const host = (await headers()).get("host") ?? "";
  const liveDomain = /(^|\.)lightpathretreats\.com$/i.test(host.split(":")[0]);
  if (process.env.VERCEL_ENV !== "production" && !liveDomain) {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/operator-listing", "/design", "/media-workflow-preview", "/booking-preview", "/leader", "/membership", "/verify", "/retreat/", "/retreat-listings"] }],
    sitemap: canonicalUrl("/sitemap.xml"),
  };
}
