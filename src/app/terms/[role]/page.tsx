import { notFound } from "next/navigation";
import documents from "@/content/legal/role-terms.json";
export const dynamicParams = false;
export function generateStaticParams(){ return Object.keys(documents).map(role=>({role})); }
export async function generateMetadata({params}:{params:Promise<{role:string}>}) {
  const {role}=await params; const doc=documents[role as keyof typeof documents];
  return {title:doc?.title??"Terms",robots:{index:false,follow:false}};
}
export default async function RoleTermsPage({params}:{params:Promise<{role:string}>}) {
  const {role}=await params; const doc=documents[role as keyof typeof documents]; if(!doc) notFound();
  return <article className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
    <p className="text-xs uppercase tracking-widest text-stone-500">Light Path Retreats · Legal</p>
    <h1 className="mt-4 font-[family-name:var(--font-display)] text-4xl text-[#104c3b]">{doc.title}</h1>
    <p className="mt-4 text-stone-600">Version {doc.version} · {doc.date}</p>
    <a href={doc.pdf} className="my-6 inline-flex rounded-xl bg-[#104c3b] px-5 py-3 text-sm text-white" target="_blank" rel="noopener noreferrer">Read or download the original PDF</a>
    <p className="mb-8 text-sm leading-6 text-stone-500">The complete supplied agreement, including its schedules, appears below. The original PDF preserves the signed-off document layout and tables.</p>
    <nav aria-label="Other agreements" className="mb-10 flex flex-wrap gap-5 border-y border-stone-200 py-4 text-sm text-[#104c3b]">
      {Object.entries(documents).map(([key,value])=><a key={key} href={`/terms/${key}`} className="underline">{value.title}</a>)}<a href="/privacy" className="underline">Privacy Policy</a>
    </nav>
    {role==="retreat-planners"&&<aside aria-labelledby="addendum-title" className="mb-10 rounded-xl border border-amber-300 bg-amber-50 p-6 text-[15px] leading-7 text-stone-800">
      <h2 id="addendum-title" className="text-xl font-semibold text-[#104c3b]">Addendum, 7 December 2026: balance payment link</h2>
      <p className="mt-2 text-sm text-stone-600">This addendum is added to Version 1.0 below. It does not change the 15% Commission, the 40% Retainer, or clauses 3, 5.12 or 5.14. It will be folded into the next version of the Terms.</p>
      <p className="mt-4"><strong>5.13B Balance payment link (optional service).</strong> Where the Platform offers it, we send the Guest a secure payment link for the Remaining Balance and an automatic reminder before the due date shown on your Listing. The payment goes to your Stripe Account in the same way as the Retainer, you remain the seller and the merchant of record, and no further Commission is taken on it. The service is a convenience. You remain responsible for your payment schedule and for following up with any Guest who has not paid. We do not guarantee that a Guest will pay or that a link or reminder will be received.</p>
      <p className="mt-4"><strong>Balance and clause 5.14.</strong> A Remaining Balance paid through the Platform is not a Booking Payment for clause 5.14. It is not refundable under the Cancellation Window and is refunded only under your own cancellation policy (clause 5.21), from your Stripe Account.</p>
      <p className="mt-4"><strong>Late or unpaid balance.</strong> If a Guest does not pay the Remaining Balance by the due date, you decide whether to send a new link, extend the date or treat the booking under your own policy. Payment links expire after a short time and we can issue a new one on request.</p>
    </aside>}
    {role==="retreat-planners"&&<aside aria-labelledby="other-services-title" className="mb-10 rounded-xl border border-sky-300 bg-sky-50 p-6 text-[15px] leading-7 text-stone-800">
      <h2 id="other-services-title" className="text-xl font-semibold text-[#104c3b]">DRAFT addendum, 8 December 2026: Other Services (not yet approved)</h2>
      <p className="mt-2 text-sm text-stone-600">Draft for approval. It is added to Version 1.0 below and does not change it. Text in square brackets is still to be confirmed.</p>
      <p className="mt-4"><strong>A. Our services.</strong> Light Path Retreats provides the Bronze, Silver and Gold Memberships, the listing, marketing and selling of your retreat on the Platform, and training for retreat planners and facilitators. Facilitator membership is part of Light Path Retreats.</p>
      <p className="mt-4"><strong>B. Other Services.</strong> Other Services are services offered to you by a business other than Light Path Retreats, for example website services from Xforria and retreat planning and booking services from Rise To Health. An Other Service is provided by that business under its own agreement with you. Light Path Retreats is not a party to it and does not provide it.</p>
      <p className="mt-4"><strong>C. Our fee on Other Services.</strong> Where Light Path Retreats introduces you to the provider as a new client, the provider pays Light Path Retreats 10% of [the fee you pay for that Other Service, before tax]. This is paid by the provider and is not added to your price. The 15% Commission in clause 5.10 applies to places booked through the Platform and does not apply to Other Services. [Whether the 10% also applies to repeat work for the same client: to confirm.]</p>
      <p className="mt-4"><strong>D. No partnership.</strong> Light Path Retreats and the provider of an Other Service are not partners, and Light Path Retreats does not share in the profit or loss of your retreat. Nothing in this addendum makes Light Path Retreats responsible for planning, running or delivering your retreat.</p>
    </aside>}
    <div className="space-y-10">{doc.pages.map((page,i)=><section key={i} className="border-b border-stone-200 pb-8">
      <p className="mb-5 text-xs uppercase tracking-wider text-stone-400">Page {i+1} of {doc.pages.length}</p>
      <div className="space-y-5 text-[15px] leading-7 text-stone-700">{page.split(/\n\s*\n/).map((paragraph,j)=>{
        if (paragraph.split("\n").some(line=>(line.match(/ {3,}/g)||[]).length>=2)) return <pre key={j} className="max-w-full overflow-x-auto rounded-xl bg-stone-50 p-4 text-xs leading-6">{paragraph}</pre>;
        const text=paragraph.replace(/(?<!\n)\n(?!\n)/g," ").replace(/ {2,}/g," ");
        return /^\d+\. [A-Z]|^Schedule [A-C]:/.test(text)&&text.length<160 ? <h2 key={j} className="pt-2 text-xl font-semibold text-[#104c3b]">{text}</h2>:<p key={j} className="[overflow-wrap:anywhere]">{text}</p>;
      })}</div>
    </section>)}</div>
  </article>;
}
