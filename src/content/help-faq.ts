// Help / FAQ draft content for retreat leaders.
// status "ready": wording is based on how the site works today.
// status "pending": waiting on a business decision, shown as "answer pending" and never as a final answer.
// Wording is original. Structure was inspired by common marketplace help centres only.

export type FaqStatus = "ready" | "pending";

export type FaqItem = {
  q: string;
  a: string[]; // paragraphs
  status: FaqStatus;
  pendingNote?: string; // internal reason, shown only on the draft banner view
};

export type FaqGroup = { id: string; title: string; items: FaqItem[] };

export const HELP_FAQ: FaqGroup[] = [
  {
    id: "getting-started",
    title: "Getting started",
    items: [
      {
        q: "How do I list my retreat on Light Path?",
        a: [
          "Fill in the retreat listing form once, with your retreat details, dates, price, photos and your own information as the leader. Our team reads it, may come back with corrections, and approves it before anything goes public.",
          "After you submit, we send you a secure link by email to review and confirm your membership terms.",
        ],
        status: "ready",
      },
      {
        q: "Do I need to create an account?",
        a: [
          "Not at the moment. You get a private link by email that lets you open and submit your listing. Keep that email safe and do not share the link.",
        ],
        status: "ready",
      },
      {
        q: "My retreat starts in a month. Can I still list it?",
        a: ["Details are being finalised. We will publish the answer here as soon as it is confirmed."],
        status: "pending",
        pendingNote: "Needs Gordana: minimum lead time and review turnaround.",
      },
      {
        q: "Do my changes save, or do I have to finish the whole listing at once?",
        a: ["Details are being finalised. We will publish the answer here as soon as it is confirmed."],
        status: "pending",
        pendingNote: "Needs a check of the live form: draft saving. Today the listing locks after submit.",
      },
      {
        q: "What does a good listing look like?",
        a: [
          "A clear title with the length, theme and place, honest dates and prices, sharp photos of the venue and rooms, a day-by-day outline, and a short introduction to you and your team.",
          
        ],
        status: "pending",
        pendingNote: "Replace with the points from Gordana's retreat leaders listing success guide.",
      },
    ],
  },
  {
    id: "what-we-accept",
    title: "What we accept",
    items: [
      {
        q: "Do you accept retreats that include plant medicine?",
        a: ["Details are being finalised. We will publish the answer here as soon as it is confirmed."],
        status: "pending",
        pendingNote: "Needs Gordana's decision. Stripe restricts some categories, so the answer must match Stripe's rules before it is published.",
      },
      {
        q: "What kinds of retreats and trainings can I list?",
        a: ["Details are being finalised. We will publish the answer here as soon as it is confirmed."],
        status: "pending",
        pendingNote: "Needs Gordana's approved list of accepted retreat types and any exclusions.",
      },
      {
        q: "Can venues and facilitators list too?",
        a: [
          "Yes. Venues and facilitators have their own forms. Venues can show their space to retreat leaders, and facilitators can present their work to leaders looking for teachers.",
        ],
        status: "ready",
      },
    ],
  },
  {
    id: "approval",
    title: "Review and approval",
    items: [
      {
        q: "What happens after I submit?",
        a: [
          "A person on our team checks the content, photos and fit with Light Path. If something needs fixing we contact you. Once everything is right, we approve it.",
          "Your listing is not public until we have approved it and your membership step is done.",
        ],
        status: "ready",
      },
      {
        q: "Can I change my listing after I submit it?",
        a: [
          "Once submitted, the listing is locked while we review it. If you need a change, email us and we will make it for you.",
          "Self-service editing after approval is not available yet.",
        ],
        status: "ready",
      },
      {
        q: "How long does approval take?",
        a: ["Details are being finalised. We will publish the answer here as soon as it is confirmed."],
        status: "pending",
        pendingNote: "Needs Gordana: review turnaround.",
      },
    ],
  },
  {
    id: "membership",
    title: "Membership and cost",
    items: [
      {
        q: "Is it free to list?",
        a: ["Details are being finalised. We will publish the answer here as soon as it is confirmed."],
        status: "pending",
        pendingNote: "Waiting on Andrew and Gordana: free Bronze 90 days vs 12 months. Eligibility is currently the first 500 registrations by 31 Dec 2026.",
      },
      {
        q: "What do Silver and Gold add?",
        a: ["Details are being finalised. We will publish the answer here as soon as it is confirmed."],
        status: "pending",
        pendingNote: "Waiting on Andrew and Gordana: package scope and prices.",
      },
      {
        q: "Can I cancel or change my plan?",
        a: ["Details are being finalised. We will publish the answer here as soon as it is confirmed."],
        status: "pending",
        pendingNote: "Current draft terms say 30 days' notice for paid plans. Confirm before publishing.",
      },
    ],
  },
  {
    id: "payments",
    title: "Bookings and payments",
    items: [
      {
        q: "How do guests pay, and when do I get paid?",
        a: ["Details are being finalised. We will publish the answer here as soon as it is confirmed."],
        status: "pending",
        pendingNote: "Waiting on Andrew and Gordana: 15% retained vs full payment collected, release timing.",
      },
      {
        q: "What commission does Light Path take?",
        a: ["Details are being finalised. We will publish the answer here as soon as it is confirmed."],
        status: "pending",
        pendingNote: "Waiting on Andrew and Gordana.",
      },
      {
        q: "What if a guest cancels, or I need to cancel?",
        a: ["Details are being finalised. We will publish the answer here as soon as it is confirmed."],
        status: "pending",
        pendingNote: "Guest terms v1.0 draft: 72-hour window only for bookings over 6 weeks out. Confirm with Gordana and legal review.",
      },
      {
        q: "Do I need a Stripe account?",
        a: ["Details are being finalised. We will publish the answer here as soon as it is confirmed."],
        status: "pending",
        pendingNote: "Depends on Stripe Connect onboarding and supported countries.",
      },
      {
        q: "Which currency are prices shown in?",
        a: ["Details are being finalised. We will publish the answer here as soon as it is confirmed."],
        status: "pending",
        pendingNote: "Founder decision register item 05.",
      },
      {
        q: "What insurance do I need?",
        a: ["Details are being finalised. We will publish the answer here as soon as it is confirmed."],
        status: "pending",
        pendingNote: "Waiting on insurance estimate and legal review.",
      },
    ],
  },
  {
    id: "support",
    title: "Help and contact",
    items: [
      {
        q: "My form will not submit or the page seems stuck. What should I do?",
        a: [
          "Refresh the page and try once more. If it still fails, email us with your retreat name, what you were doing and a screenshot if you can.",
        ],
        status: "ready",
      },
      {
        q: "My retreat is not showing in the right country or city. Why?",
        a: ["Details are being finalised. We will publish the answer here as soon as it is confirmed."],
        status: "pending",
        pendingNote: "Needs a check of location matching on the live search before we advise.",
      },
      {
        q: "How do I contact Light Path?",
        a: ["Use the contact page. Retreat leader questions will go to a dedicated inquiries address once it is set up."],
        status: "ready",
      },
    ],
  },
];
