import { listingConsentSchema, recordListingConsent } from "@/lib/listing-consent";
import { NextResponse, after } from "next/server";

import { sendRetreatSubmissionUserConfirmation } from "@/lib/mail/transactional-confirmations";
import { sendTeamSubmissionNotification } from "@/lib/mail/team-notification";
import { publicJsonPostGuards } from "@/lib/request-guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { stripeCoverage, STRIPE_STATUS_VALUES } from "@/lib/stripe/countries";
import { getPublicBaseUrl } from "@/lib/mail/transactional-templates";
import { fireFormWebhook } from "@/lib/webhooks";
import {
  retreatSubmissionInsertSchema,
  retreatSubmissionSchema,
} from "@/validation/retreatSubmission";

export const runtime = "nodejs";

function reviewDeadline(): string {
  const d = new Date();
  let n = 0;
  while (n < 3) { d.setUTCDate(d.getUTCDate() + 1); if (d.getUTCDay() !== 0 && d.getUTCDay() !== 6) n++; }
  return d.toISOString().slice(0, 10);
}


export async function POST(request: Request) {
  const blocked = publicJsonPostGuards(request, "retreat-submission");
  if (blocked) return blocked;

  try {
    const contentType = request.headers.get("content-type");
    if (!contentType?.includes("application/json")) {
      return NextResponse.json(
        { error: "Content-Type must be application/json" },
        { status: 415 }
      );
    }

    const body = await request.json();
    const consentCheck = listingConsentSchema.safeParse(body);
    if (!consentCheck.success) return NextResponse.json({error: "Please agree to the terms and read the Privacy Policy."}, {status:400});
    const parsed = retreatSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      const first = parsed.error.flatten().fieldErrors;
      const msg = Object.values(first)[0]?.[0] ?? "Validation failed";
      return NextResponse.json({ error: msg, field: Object.keys(first)[0] ?? null }, { status: 400 });
    }

    const d = retreatSubmissionInsertSchema.parse(parsed.data);
    const supabase = createAdminClient();
    const submissionId = await recordListingConsent(supabase, "planner", body);

    const { data: row, error: insertError } = await supabase
      .from("retreat_submissions")
      .insert({
        id: submissionId,
        contact_name:      d.contactName,
        email:             d.email,
        retreat_title:     d.retreatTitle,
        location:          d.location ?? null,
        start_date:        d.startDate || null,
        end_date:          d.endDate || null,
        description:       d.description ?? null,
        capacity:          d.capacity ?? null,
        price_range:       d.priceRange ?? null,
        facilitator_notes: d.facilitatorNotes ?? null,
        category:          d.category ?? [],
        category_other:    d.categoryOther ?? null,
        owner_type:        d.ownerType ?? null,
        environment:       d.environment ?? null,
        duration:          d.duration ?? null,
        status:            "pending",
      })
      .select("id")
      .single();

    if (insertError) {
      console.error("retreat_submissions insert:", insertError);
      return NextResponse.json(
        { error: "Failed to submit. Please try again." },
        { status: 500 }
      );
    }

    // Payment questions (switched off unless PAYMENT_QUESTIONS_ENABLED=true). Never blocks the submission.
    let paymentFlag: string | null = null;
    if (process.env.PAYMENT_QUESTIONS_ENABLED === "true" && body?.payment) {
      try {
        const country = String(body.payment.country ?? "").toUpperCase();
        const status = String(body.payment.stripeStatus ?? "");
        const policy = String(body.payment.cancellationPolicy ?? "").trim().slice(0, 4000);
        if (/^[A-Z]{2}$/.test(country) && (STRIPE_STATUS_VALUES as readonly string[]).includes(status)) {
          const coverage = stripeCoverage(country);
          const reasons: string[] = [];
          if (coverage === "not_covered") reasons.push("country not covered by Stripe");
          if (coverage === "limited") reasons.push("country needs a Stripe availability check");
          if (status === "no_stripe") reasons.push("leader has no Stripe");
          if (status === "need_help") reasons.push("leader needs help setting up Stripe");
          if (!policy) reasons.push("no cancellation policy given");
          const { error: pErr } = await supabase.from("leader_payment_profiles").insert({
            submission_id: row.id, country, stripe_coverage: coverage, stripe_status: status, cancellation_policy: policy || null,
            needs_attention: reasons.length > 0, attention_reason: reasons.join("; ") || null,
          });
          if (!pErr) paymentFlag = `Country ${country}, Stripe ${coverage}, leader: ${status}${reasons.length ? ". FOLLOW UP: " + reasons.join("; ") : ". No follow-up needed"}`;
        }
      } catch (e) { console.error("leader_payment_profiles insert:", e); }
    }

    const choice = ["bronze_monthly", "bronze_annual", "silver_monthly", "gold_monthly"].includes(body?.membershipChoice) ? body.membershipChoice : "bronze_monthly";
    await supabase.from("events").insert({
      event_type: "founding_membership_choice", entity_type: "retreat_submission", entity_id: row.id,
      payload: { choice, start_confirmed: body?.startConfirmed === true, chosen_at: new Date().toISOString(), note: "Recorded only. No payment or card is taken yet." },
    });
    if (body?.registration && typeof body.registration === "object" && JSON.stringify(body.registration).length < 20000) {
      await supabase.from("events").insert({
        event_type: "registration_details", entity_type: "retreat_submission", entity_id: row.id,
        payload: { registration: body.registration },
      });
    }
    await supabase.from("events").insert({
      event_type: "retreat_submission_created",
      entity_type: "retreat_submission",
      entity_id: row.id,
      payload: { email: d.email, retreat_title: d.retreatTitle },
    });

    after(async () => {
      try {
        await sendRetreatSubmissionUserConfirmation({
          toEmail: d.email,
          contactName: d.contactName,
          retreatTitle: d.retreatTitle,
          submissionId: String(row.id),
        });
      } catch (confirmErr) {
        console.error("retreat user confirmation mail:", confirmErr);
      }
      try {
        await sendTeamSubmissionNotification({
          formType: "Retreat submission",
          recordId: String(row.id),
          fields: {
            Retreat: d.retreatTitle,
            Contact: d.contactName,
            Email: d.email,
            Location: d.location ?? null,
            Payments: paymentFlag,
            Reference: String(row.id).slice(0, 8).toUpperCase(),
            Submitted: new Date().toISOString().slice(0, 10),
            "Review by (3 working days)": reviewDeadline(),
            Status: "pending",
            "Review in admin": `${getPublicBaseUrl()}/admin/retreat-submissions?status=pending`,
          },
        });
      } catch (teamErr) {
        console.error("retreat team notification mail:", teamErr);
      }
      await fireFormWebhook({
        form_type: "retreat_submission",
        submitted_at: new Date().toISOString(),
        source_url: "",
        contact: { name: d.contactName, email: d.email },
        data: { terms_accepted: true, marketing_opt_in: consentCheck.data.marketingOptIn, retreatTitle: d.retreatTitle, location: d.location },
        record_id: String(row.id),
      });
    });

    return NextResponse.json({ success: true, id: row.id }, { status: 201 });
  } catch (err) {
    console.error("retreat-submission API:", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
