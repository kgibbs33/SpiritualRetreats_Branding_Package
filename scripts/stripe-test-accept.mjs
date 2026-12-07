// Acceptance case for the deposit and fee rule. Pure arithmetic, no Stripe calls.
// Run: node scripts/stripe-test-accept.mjs
const DEP = 40, FEE = 15;
const split = (t) => { const d = Math.round(t * DEP / 100), f = Math.round(t * FEE / 100); return { total: t, deposit: d, fee: f, net: d - f, balance: t - d, balanceFee: 0 }; };
const r = split(100000); // 1000.00
const want = { total: 100000, deposit: 40000, fee: 15000, net: 25000, balance: 60000, balanceFee: 0 };
let ok = true;
for (const k of Object.keys(want)) if (r[k] !== want[k]) { ok = false; console.error("FAIL", k, r[k], "expected", want[k]); }
if (r.fee + r.balanceFee !== 15000) { ok = false; console.error("FAIL total commission must be exactly 15% of the full price"); }
console.log(ok ? "PASS full 1000.00, deposit 400.00, fee 150.00, retreat net 250.00 before card fees, balance 600.00 with no second commission" : "FAILED");
process.exit(ok ? 0 : 1);
