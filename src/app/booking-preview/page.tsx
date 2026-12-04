import { notFound } from "next/navigation";
import { BookingFlow } from "@/components/booking/BookingFlow";

export const metadata = { title: "Booking (test preview)", robots: "noindex, nofollow" };
export const dynamic = "force-dynamic";
export default function Page() {
  if (process.env.BOOKING_PREVIEW_ENABLED === "false") notFound();
  return <BookingFlow />;
}
