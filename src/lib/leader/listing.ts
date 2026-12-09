import { z } from "zod";

export const listingDetailsSchema = z
  .object({
    title: z.string().trim().min(3).max(200),
    location: z.string().trim().min(2).max(200),
    country: z.string().trim().min(2).max(100),
    dates: z.string().trim().min(2).max(200),
    price: z.string().trim().min(2).max(200),
    description: z.string().trim().min(20).max(15000),
    included: z.string().trim().max(5000).default(""),
    excluded: z.string().trim().max(5000).default(""),
    programme: z.string().trim().max(10000).default(""),
    fullPaymentOnly: z.boolean().default(false),
    soldElsewhere: z.string().trim().max(1000).default(""),
    plantMedicine: z.string().trim().max(1000).default(""),
    leaderBio: z.string().trim().max(3000).default(""),
    leaderExperience: z.string().trim().max(3000).default(""),
    venueName: z.string().trim().max(200).default(""),
    venueDescription: z.string().trim().max(3000).default(""),
    accommodation: z.string().trim().max(3000).default(""),
    suitability: z.string().trim().max(3000).default(""),
    practicalInfo: z.string().trim().max(3000).default(""),
    faq: z.string().trim().max(5000).default(""),
  })
  .strict();

export type ListingDetails = z.infer<typeof listingDetailsSchema>;

/** Draft saves can be partial; final submit uses the strict schema. */
export const draftSchema = z.record(z.string(), z.union([z.string().max(15000), z.boolean()])).refine((o) => Object.keys(o).length <= 32);
