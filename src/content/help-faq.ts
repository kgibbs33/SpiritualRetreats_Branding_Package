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
        q: "What should I have ready before I start?",
        a: [
          "Gather the basics first: retreat name and description, confirmed dates and venue, photos, your programme, your bio and your team's, room and meal details, group size, what is included and left out, and how guests get there.",
          "Clear and accurate beats polished. You do not need perfect wording.",
        ],
        status: "ready",
      },
    ],
  },
  {
    id: "writing-a-great-listing",
    title: "Writing a great listing",
    items: [
      {
        q: "How should I write my retreat title?",
        a: [
          "Say what it is and where it is. A simple pattern works well: length, type of retreat, a distinctive touch, and the place. For example, \"7-Day Yoga and Meditation Retreat in the Mountains of Portugal\".",
          "Skip vague names, heavy capitals and bold claims. If you have a brand name for the retreat, put it next to a plain description.",
        ],
        status: "ready",
      },
      {
        q: "How do I write an opening that draws people in?",
        a: [
          "Start with the feeling of being there, not a list of activities. Picture a guest arriving: what do they see, hear and feel, and how is this different from an ordinary holiday?",
          "Say who the retreat is for, and keep the promises realistic.",
        ],
        status: "ready",
      },
      {
        q: "What makes a retreat stand out?",
        a: [
          "Pick a handful of things that set yours apart, such as the place, your approach, a small group, the food, or your story. For each one, explain why it matters to a guest, not only what it is.",
        ],
        status: "ready",
      },
      {
        q: "How do I say who the retreat is for?",
        a: [
          "Help the right people recognise themselves, and say plainly if there are fitness, experience or participation requirements. Examples are long silences, demanding hikes or intense practice. Honest suitability notes lead to better-matched guests.",
        ],
        status: "ready",
      },
      {
        q: "What photos should I add?",
        a: [
          "Lead with one strong main photo that still looks good cropped to a square. Then add a varied set, around 15 to 25 where you can: the venue and grounds, the surroundings, real moments from the programme, each room type, the food, and the people leading.",
          "Use natural light, sharp high-resolution images and light editing. Show what guests will really get. Avoid blurry or dark shots, heavy filters, social media screenshots, text overlays, repeated shots, and stock or AI images passed off as your retreat. Make sure you have permission to use any photo showing identifiable guests.",
        ],
        status: "ready",
      },
      {
        q: "How should I describe the venue and where guests sleep?",
        a: [
          "Describe the atmosphere and the practical side: type of venue, setting, practice spaces, shared facilities, how far the nearest village is, and any limits. Describe each room type on its own with bed set-up, how many it sleeps, private or shared bathroom, and facilities.",
          "Say whether a room price is per person, per room or per package.",
        ],
        status: "ready",
      },
      {
        q: "What should I say about food?",
        a: [
          "Go beyond \"meals included\". Say which meals are covered, the style of cooking, whether it is prepared on site, what dietary needs you can meet, and how guests should tell you about allergies. Only promise what your kitchen can really do.",
        ],
        status: "ready",
      },
      {
        q: "How do I show what a day looks like?",
        a: [
          "Share a sample daily rhythm, and mark what is included, what is optional, how intense it is, and how much free time there is. Cover arrival and departure days too. If the plan may change, say so rather than presenting it as fixed.",
        ],
        status: "ready",
      },
      {
        q: "How do I explain what is and is not included?",
        a: [
          "Make two plain lists: what is included, and what is not, such as flights, transfers or optional treatments. If something costs extra, say so up front. Only use the words all-inclusive if the description backs it up.",
        ],
        status: "ready",
      },
      {
        q: "What travel details should I give?",
        a: [
          "Name the nearest airport and the drive time, transfer options and whether they cost extra, when to arrive and leave, parking or public transport, and any access issues. Guests feel braver about booking when the journey is clear.",
        ],
        status: "ready",
      },
      {
        q: "How do I write about accessibility?",
        a: [
          "Be specific: steps, uneven paths, accessible rooms, walking distances, terrain, altitude and how demanding the activities are. Say what can be adapted, and invite guests to ask before booking. Avoid blanket claims like \"suitable for everyone\".",
        ],
        status: "ready",
      },
      {
        q: "How do I introduce myself and my team?",
        a: [
          "Write a short, warm bio: your role, experience, training, how you lead, and why you created this retreat. Say who leads each specialist activity. Only list qualifications you can back up.",
        ],
        status: "ready",
      },
      {
        q: "What claims should I avoid?",
        a: [
          "Do not promise healing, life change or other medical, emotional or spiritual results. Describe the practices and the space they offer instead, for example \"time to rest, move gently and reflect\". Never make up reviews, qualifications or endorsements, and only use real testimonials with consent.",
        ],
        status: "ready",
      },
      {
        q: "How long should each part be?",
        a: [
          "As a rough guide: a title of about 8 to 12 words, a short intro of 60 to 100 words, a full description of 250 to 500 words, a bio of 100 to 200 words, and 40 to 100 words per room type. Use short paragraphs, a natural voice and specific details, and check spelling.",
        ],
        status: "ready",
      },
      {
        q: "Can I use AI to help me write my listing?",
        a: [
          "Yes, as a helper. Give it only true facts about your retreat, ask it to flag missing details instead of guessing, and read every line before you use it. Do not paste guest data or sensitive documents into AI tools. The result should still sound like you.",
        ],
        status: "ready",
      },
      {
        q: "What should I check before I submit?",
        a: [
          "Check that your title and intro are clear, the photos are honest and permitted, the programme, rooms, food, inclusions and travel details are complete, dates and capacity are accurate, accessibility and participation needs are explained, and nothing is exaggerated. Then preview it as a guest would: would you feel confident booking it?",
        ],
        status: "ready",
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
        pendingNote: "Gordana's 7 Dec terms: Bronze free for every approved listing until 31 March 2027, then €12.22 a month from 1 April 2027. No 500 limit.",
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
