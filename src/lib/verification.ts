import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";

export type SubjectType = "retreat_leader" | "venue" | "facilitator";
export const DOC_TYPES = ["identity_document", "proof_of_address", "business_registration", "authority_to_represent", "qualification", "permit_licence", "insurance", "other"] as const;
export const DOC_LABELS: Record<string, string> = {
  identity_document: "Identity document (passport, national ID card or photo driving licence)",
  proof_of_address: "Proof of address (dated within the last three months)",
  business_registration: "Business registration (where applicable)",
  authority_to_represent: "Authority to represent the business or venue (where applicable)",
  qualification: "Qualifications",
  permit_licence: "Permits and licences",
  insurance: "Insurance",
  other: "Other supporting document",
};
export const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");
/** Approval is blocked until verification is complete. Off by default; set VERIFICATION_GATE_ENABLED=1 to enforce. */
export const gateEnabled = () => process.env.VERIFICATION_GATE_ENABLED === "1";

export async function isVerified(subjectType: SubjectType, subjectId: string): Promise<boolean> {
  const { data } = await createAdminClient().from("professional_verifications").select("id").eq("subject_type", subjectType).eq("subject_id", subjectId).eq("status", "verified").limit(1);
  return !!data?.length;
}

/** Creates (or renews the link of) a verification request. The plain token is returned once; only its hash is stored. */
export async function requestVerification(subjectType: SubjectType, subjectId: string, contactEmail?: string | null) {
  const admin = createAdminClient();
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 30 * 86400000).toISOString();
  const { data: existing } = await admin.from("professional_verifications").select("id,status").eq("subject_type", subjectType).eq("subject_id", subjectId).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (existing) {
    await admin.from("professional_verifications").update({ token_hash: hashToken(token), token_expires_at: expires, updated_at: new Date().toISOString(), ...(existing.status === "verified" ? {} : {}) }).eq("id", existing.id);
    return { id: existing.id as string, token, status: existing.status as string };
  }
  const { data, error } = await admin.from("professional_verifications").insert({ subject_type: subjectType, subject_id: subjectId, contact_email: contactEmail ?? null, token_hash: hashToken(token), token_expires_at: expires }).select("id,status").single();
  if (error || !data) throw new Error("Could not create the verification request");
  return { id: data.id as string, token, status: data.status as string };
}
