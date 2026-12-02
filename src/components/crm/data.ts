export const navigation = [
  "Dashboard",
  "Leads",
  "Pipeline",
  "Contacts",
  "Accounts",
  "Inbox",
  "Calendar",
  "Tasks",
  "Team",
  "Revenue",
  "Reports",
  "Apps",
] as const;
export type View = (typeof navigation)[number] | "Setting";
export const initialTasks = [
  {
    id: 1,
    title: "Follow up on quote · TaxonLabs",
    detail: "Overdue · Yesterday · $58k",
    done: false,
    kind: "mail",
  },
  {
    id: 2,
    title: "Discovery call prep · Halcyon",
    detail: "1:00 pm · $68k",
    done: false,
    kind: "call",
  },
  {
    id: 3,
    title: "Pricing proposal review · Orbity",
    detail: "2:45 pm · $42.5k",
    done: false,
    kind: "edit",
  },
  {
    id: 4,
    title: "Renewal sync with finance · Cobalt",
    detail: "4:30 pm · $52k",
    done: false,
    kind: "link",
  },
  {
    id: 5,
    title: "Enterprise demo recap · Northwind",
    detail: "8:30 am · $64k",
    done: true,
    kind: "screen",
  },
  { id: 6, title: "Send VeloCity contract", detail: "Completed · $45k", done: true, kind: "mail" },
  {
    id: 7,
    title: "Review Meridian requirements",
    detail: "Tomorrow · $124k",
    done: false,
    kind: "edit",
  },
  {
    id: 8,
    title: "Prepare weekly pipeline review",
    detail: "Tomorrow · 10:00 am",
    done: false,
    kind: "screen",
  },
];
export type DealTask = (typeof initialTasks)[number];
export function toggleTask(tasks: DealTask[], id: number) {
  return tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task));
}
export const initialDeals = [
  { name: "TaxonLabs AI", value: 58000, stage: "Negotiation", owner: "Aria", score: 85 },
  { name: "VeloCity Logistics", value: 45000, stage: "Proposal", owner: "Devon", score: 79 },
  { name: "Northwind Cloud", value: 64000, stage: "Negotiation", owner: "Marcus", score: 92 },
  { name: "Meridian Bank", value: 124000, stage: "Discovery", owner: "Liam", score: 72 },
];
export const leadRows = [
  ["Jasper Moreau", "Director of Operations · Northforge Retail", "Trial", 98, 42.5, "Aria"],
  ["Mia Bauer", "Founder & CEO · Cedarpoint Studio", "Inbound", 97, 45, "Devon"],
  ["Nina Osei", "Head of RevOps · Bluestack Capital", "Partner", 96, 32, "Liam"],
  ["Ava Kim", "Founder & CEO · Vertexfield Co", "Inbound", 95, 13, "Devon"],
  ["Isla Bauer", "CFO · Deltawind AI", "Outbound", 92, 16.5, "Devon"],
  ["Tomas Bauer", "Founder & CEO · Brightscale Retail", "Inbound", 92, 38, "Aria"],
  ["Dev Ahmed", "IT Manager · Silverwave Logistics", "Inbound", 92, 20, "Marcus"],
] as const;
export const messages = [
  [
    "Kai Kaur",
    "Re: Order form & redlines",
    "Hi! Legal is happy with sections 1–7. Two small notes on the liability cap in 8.2 — can we hop on a call?",
    "9:12 am",
  ],
  [
    "Elif Patel",
    "Security questionnaire — final",
    "Thanks — our CISO signed off. Sending the contract to procurement today.",
    "8:18 am",
  ],
  [
    "Mei Fischer",
    "Pricing for 180 seats",
    "Could you share annual vs monthly pricing for 180 seats? Our CFO wants both options.",
    "7:11 am",
  ],
  [
    "Lucas Haddad",
    "Moving a seat",
    "How do we move a seat from one teammate to another?",
    "6:32 am",
  ],
  [
    "Amir Mensah",
    "PoC environment access",
    "Sora Takahashi will run the PoC — adding her now.",
    "Yesterday",
  ],
  [
    "Mei Sato",
    "Renewal terms",
    "We are leaning towards the 3-year option if the discount holds.",
    "2d ago",
  ],
  ["Aisha Farah", "Purchase order", "PO is with finance, should be with you by Friday.", "3d ago"],
  [
    "Grace Novak",
    "Pilot timeline",
    "Can the pilot start before the holidays? We have 30 users ready.",
    "4d ago",
  ],
] as const;
