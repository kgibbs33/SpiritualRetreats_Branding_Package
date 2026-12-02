import { LeaderPortal } from "@/components/leader/LeaderPortal";
import "@/app/operator-listing.css";
export const dynamic = "force-dynamic";
export const metadata = { title: "Leader account", robots: "noindex, nofollow", referrer: "no-referrer" };
export default function Page() { return <LeaderPortal />; }
