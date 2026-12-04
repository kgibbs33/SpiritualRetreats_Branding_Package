/**
 * Membership rules from Leader Terms v1.0 (30 Nov 2026, clauses 5.8 and 6.2) and the Website Checklist.
 * Pure functions. Amounts in minor units (EUR cents). No billing is connected: this only decides who is free and what the list prices are.
 */
export const FOUNDING_LIMIT = 500;
/** Registrations before this instant (end of 31 Dec 2026, UTC) count. */
export const FOUNDING_DEADLINE_ISO = "2027-01-01T00:00:00Z";

export const PRICES_EUR = {
  bronzeMonthly: 1222,
  bronzeAnnual: 12222,
  silverMonthly: 4999,
  goldMonthly: 12999,
} as const;

/**
 * Founding Bronze is free for 2027 for the first 500 registrations made by 31 Dec 2026.
 * rank = this registration's place by registration date (1 = first), counting every non-rejected registration up to and including it.
 * Eligibility goes by registration date, not approval date.
 */
export function isFoundingEligible(rank: number, registeredAtIso: string): boolean {
  return Number.isFinite(rank) && rank >= 1 && rank <= FOUNDING_LIMIT && registeredAtIso < FOUNDING_DEADLINE_ISO;
}

/** Bronze is free (founding) or charged at list price. Silver and Gold are always paid, instead of Bronze. */
export function bronzeOffer(rank: number, registeredAtIso: string) {
  return isFoundingEligible(rank, registeredAtIso)
    ? ({ free: true, note: "Founding Bronze, free for 2027" } as const)
    : ({ free: false, monthlyMinor: PRICES_EUR.bronzeMonthly, annualMinor: PRICES_EUR.bronzeAnnual, note: "Bronze at list price" } as const);
}
