/**
 * Founding Offer (Gordana's 10 Dec 2026 update): free Bronze until 31 March 2027
 * for everyone who joins during the offer period. The 500-retreat cap is removed;
 * only the end date matters now. Eligibility still goes by registration date,
 * subject to approval (Leader Terms 5.8).
 */
export const FOUNDING_DEADLINE_ISO = "2027-04-01T00:00:00Z";

export function getFoundingStatus(): { open: boolean } {
  return { open: Date.now() < Date.parse(FOUNDING_DEADLINE_ISO) };
}
