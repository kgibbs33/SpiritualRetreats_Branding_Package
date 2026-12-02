import { MembershipPortal } from "@/components/leader/MembershipPortal";
import "@/app/operator-listing.css";
export const dynamic = "force-dynamic";
export const metadata = { title: "Membership", robots: "noindex, nofollow", referrer: "no-referrer" };
export default function Page() { return <MembershipPortal />; }
