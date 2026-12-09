import type { Metadata } from "next";
import { canonicalUrl } from "@/lib/metadata";

export const metadata: Metadata = {
  title: { absolute: "Our story | Light Path Retreats" },
  description: "Why Light Path Retreats exists, and how we are connecting retreat guests, retreat leaders, venues and facilitators.", alternates: { canonical: canonicalUrl("/about/our-story") },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
