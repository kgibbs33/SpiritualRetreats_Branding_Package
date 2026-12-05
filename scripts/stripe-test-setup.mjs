// Creates ONE test-mode connected account (Accounts v2) for the dummy planner. Test keys only.
// Usage: STRIPE_TEST_SECRET_KEY=sk_test_... node scripts/stripe-test-setup.mjs
const key = process.env.STRIPE_TEST_SECRET_KEY ?? "";
if (!/^(sk|rk)_test_/.test(key)) { console.error("Refusing: not a test key"); process.exit(1); }
const res = await fetch("https://api.stripe.com/v2/core/accounts", {
  method: "POST",
  headers: { Authorization: `Bearer ${key}`, "Stripe-Version": "2026-11-18.endive", "Content-Type": "application/json" },
  body: JSON.stringify({
    contact_email: "demo-planner@example.com",
    display_name: "Demo Retreat Planner",
    identity: { country: "us", entity_type: "company", business_details: { registered_name: "Demo Retreat Planner" } },
    configuration: { merchant: { capabilities: { card_payments: { requested: true } } } },
    // Dispute fees and Stripe fees sit with the connected account. Cannot be changed later.
    defaults: { responsibilities: { fees_collector: "stripe", losses_collector: "stripe" } },
    dashboard: "express",
    include: ["configuration.merchant", "identity", "defaults"],
  }),
});
const j = await res.json();
if (!res.ok) { console.error(res.status, JSON.stringify(j.error ?? j)); process.exit(1); }
console.log("connected account id:", j.id);
