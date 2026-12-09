import Link from "next/link";
import { RetreatIntakeForm } from "@/components/retreat/RetreatIntakeForm";
import { RetreatRegistrationFlow } from "@/components/retreat/RetreatRegistrationFlow";
import { GhlForm } from "@/components/ui/GhlForm";

export default async function RetreatIntakeFormPage({ searchParams }: { searchParams?: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = (await searchParams) ?? {};
  const sixStep = process.env.SIX_STEP_REGISTRATION !== "0" && sp.flow !== "old";
  return (
    <GhlForm
      formKey="retreatPlannerIntake"
      label="Register your retreat"
      existingForm={
        <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-stone-800">
            List your retreat
          </h1>
          <p className="mt-2 text-stone-600">
            {sixStep ? "Introduce your retreat in six short steps. Our team personally reviews every registration." : "Submit your retreat for review. We'll confirm details and listing status (pending → approved) with you by email."}
          </p>
          <div className="mt-10">
            {sixStep ? <RetreatRegistrationFlow /> : <RetreatIntakeForm paymentQuestions={process.env.PAYMENT_QUESTIONS_ENABLED === "true"} />}
          </div>
          {!sixStep && (
            <p className="mt-10 text-center text-sm text-stone-500">
              <Link href="/why-work-with-us" className="text-river-teal hover:underline">
                ← Back to Why list with us
              </Link>
            </p>
          )}
        </div>
      }
    />
  );
}