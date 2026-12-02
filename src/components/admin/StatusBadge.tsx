const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border border-amber-200",
  approved: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  registration_approved: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  awaiting_info: "bg-blue-50 text-blue-700 border border-blue-200",
  listing_submitted: "bg-blue-50 text-blue-700 border border-blue-200",
  listing_approved: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  membership_active: "bg-teal-50 text-teal-700 border border-teal-200",
  live: "bg-emerald-100 text-emerald-800 border border-emerald-300",
  rejected: "bg-red-50 text-red-600 border border-red-200",
  published: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  draft: "bg-gray-100 text-gray-600 border border-gray-200",
  recorded: "bg-blue-50 text-blue-700 border border-blue-200",
  notified: "bg-teal-50 text-teal-700 border border-teal-200",
  closed: "bg-gray-100 text-gray-600 border border-gray-200",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending review",
  registration_approved: "Registration approved",
  awaiting_info: "Awaiting further information",
  listing_submitted: "Listing submitted, awaiting final review",
  listing_approved: "Listing approved, awaiting membership",
  membership_active: "Membership active, not yet published",
  live: "Live",
  approved: "Approved (old flow)",
  rejected: "Declined",
};

export function StatusBadge({ status }: { status: string }) {
  const cls = STATUS_STYLES[status] ?? "bg-gray-100 text-gray-600 border border-gray-200";
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_LABELS[status] ? "" : "capitalize"} ${cls}`}>
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
