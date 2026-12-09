export const PROFILE_FIELDS: [string, string][] = [
  ["leaderBio", "About your retreat leader"],
  ["leaderExperience", "Experience and qualifications"],
  ["venueName", "Venue"],
  ["venueDescription", "The venue and its surroundings"],
  ["accommodation", "Accommodation"],
  ["suitability", "Is this retreat right for you?"],
  ["practicalInfo", "Practical information"],
  ["faq", "Common questions"],
];
export type ListingProfile = Record<string, string>;
export function cleanProfile(d: unknown): ListingProfile {
  const out: ListingProfile = {};
  if (d && typeof d === "object") for (const [k] of PROFILE_FIELDS) { const v = (d as Record<string, unknown>)[k]; if (typeof v === "string" && v.trim()) out[k] = v.trim(); }
  return out;
}
