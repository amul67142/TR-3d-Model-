// Shared inventory types, pricing rules and the seed data for the local database.
// Unit numbers, sizes, prices and the starting availability are DEMO values.
// Live status always comes from the database (see src/lib/db.ts), never from here.

export type UnitStatus = "available" | "hold" | "booked" | "sold" | "unavailable";

export type Unit = {
  id: string; // e.g. "A-1203" — the 3D model must use the same id per flat
  tower: string;
  floor: number;
  number: number; // 1203 = floor 12, flat 03
  position: number; // 1..4 across the floor, left to right
  type: string;
  area: number; // sq. ft. (super area)
  view: "Park" | "Boulevard";
  corner: boolean;
  rate: number; // ₹ per sq. ft.
  status: UnitStatus;
  holdUntil?: number | null; // a buyer's hold (status "hold") ends at this time (ms); null for an admin hold
};

/** How long a unit stays held for a buyer who has started booking it. */
export const HOLD_MS = 15 * 60 * 1000;

export type CostSheet = {
  basic: number;
  floorRise: number;
  plc: number;
  plcPercent: number;
  development: number;
  parking: number;
  club: number;
  total: number;
};

// Trident Lake Park, as rendered in the drone orbit (D:r and vr, view "Drone Orbit"):
// 4 towers, floors 1-37 with 4 flats each (wings A-D -> flats 01-04), and on the
// 38th a triplex penthouse per wing over floors 38-40 with a private pool (ids X-3801..3804).
// Towers T1-T4 of the render map to A-D here; flat numbering is provisional until the
// drawings' numbering is confirmed. Sizes, rates and starting statuses are SAMPLE values.
const T3 = { type: "3 BHK", area: 1850 }; // every tower is 3 BHK (confirmed by the client, Dec 2026)
const PH = { type: "Penthouse (triplex)", area: 5200 };

export const TOWERS = [
  { id: "A", name: "Tower A", rate: 9800, layout: [T3, T3, T3, T3] },
  { id: "B", name: "Tower B", rate: 9800, layout: [T3, T3, T3, T3] },
  { id: "C", name: "Tower C", rate: 9800, layout: [T3, T3, T3, T3] },
  { id: "D", name: "Tower D", rate: 9800, layout: [T3, T3, T3, T3] },
] as const;

export const FLOORS = 38; // 38 = the penthouse level (each penthouse spans 38-40)
export const PENTHOUSE_FLOOR = 38;
export const PER_FLOOR = 4;
export const DEFAULT_BOOKING_AMOUNT = 500000;

const FLOOR_RISE = 30; // ₹ per sq. ft. per floor above the 1st
const DEVELOPMENT_RATE = 350; // ₹ per sq. ft.
const PARKING = 400000;
const CLUB_MEMBERSHIP = 200000;

export const STATUS_META: Record<UnitStatus, { label: string; fill: string; stroke: string; text: string }> = {
  available: { label: "Available", fill: "#e9f6ee", stroke: "#169e49", text: "#117a39" },
  hold: { label: "On hold", fill: "#fdf1d8", stroke: "#d49a1c", text: "#8a6410" },
  booked: { label: "Booked", fill: "#dfe7f5", stroke: "#1b3765", text: "#1b3765" },
  sold: { label: "Sold", fill: "#e3e5e9", stroke: "#b5b9c1", text: "#5d6470" },
  unavailable: { label: "Not available", fill: "#f1f1f1", stroke: "#d0d0d0", text: "#8b8b8b" },
};
export const STATUSES = Object.keys(STATUS_META) as UnitStatus[];

// Small stable hash so the seed is the same every time the database is created.
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  // final avalanche so neighbouring ids don't get neighbouring values
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

// Used once, to fill an empty database.
export function seedUnits(): Unit[] {
  return TOWERS.flatMap((t) =>
    Array.from({ length: FLOORS * PER_FLOOR }, (_, i) => {
      const floor = Math.floor(i / PER_FLOOR) + 1;
      const position = (i % PER_FLOOR) + 1;
      const number = floor * 100 + position;
      const id = `${t.id}-${number}`;
      const r = hash(id);
      return {
        id,
        tower: t.id,
        floor,
        number,
        position,
        ...(floor === PENTHOUSE_FLOOR ? PH : t.layout[position - 1]),
        view: position <= 2 ? "Park" : "Boulevard",
        corner: floor === PENTHOUSE_FLOOR,
        rate: t.rate,
        status: r < 0.28 ? "sold" : r < 0.36 ? "hold" : "available",
      } satisfies Unit;
    }),
  );
}

export function costSheet(u: Unit): CostSheet {
  const basic = u.area * u.rate;
  const floorRise = u.area * FLOOR_RISE * (u.floor - 1);
  const plcPercent = (u.view === "Park" ? 4 : 0) + (u.corner ? 3 : 0);
  const plc = Math.round((basic * plcPercent) / 100);
  const development = u.area * DEVELOPMENT_RATE;
  return {
    basic,
    floorRise,
    plc,
    plcPercent,
    development,
    parking: PARKING,
    club: CLUB_MEMBERSHIP,
    total: basic + floorRise + plc + development + PARKING + CLUB_MEMBERSHIP,
  };
}

export type PaymentPlan = {
  id: "tdlp" | "dpp";
  name: string;
  note: string;
  discountPercent: number;
  schedule: { label: string; percent: number }[];
};

// Plan names are from the Trident site; the milestone splits are sample values.
export const paymentPlans: PaymentPlan[] = [
  {
    id: "tdlp",
    name: "Time & Development Linked Plan",
    note: "Pay in stages as construction progresses.",
    discountPercent: 0,
    schedule: [
      { label: "Within 30 days of booking (less token)", percent: 10 },
      { label: "On start of excavation", percent: 15 },
      { label: "On casting of 6th floor slab", percent: 20 },
      { label: "On completion of structure", percent: 25 },
      { label: "On offer of possession", percent: 30 },
    ],
  },
  {
    id: "dpp",
    name: "Down Payment Plan",
    note: "Pay most of the price upfront and get a down-payment rebate.",
    discountPercent: 4,
    schedule: [
      { label: "Within 30 days of booking (less token)", percent: 10 },
      { label: "Within 60 days of booking", percent: 85 },
      { label: "On offer of possession", percent: 5 },
    ],
  },
];

export function netPayable(u: Unit, planId: string) {
  const plan = paymentPlans.find((p) => p.id === planId) ?? paymentPlans[0];
  const total = costSheet(u).total;
  const discount = Math.round((total * plan.discountPercent) / 100);
  return { plan, total, discount, payable: total - discount };
}

export type Booking = {
  id: string;
  unitId: string;
  name: string;
  email: string;
  phone: string;
  pan: string;
  address: string;
  city: string;
  coApplicant: string;
  planId: string;
  total: number;
  amountPaid: number;
  method: string;
  txnId: string;
  createdAt: string;
  phoneVerified: boolean;
  rmId: number | null;
  rmName: string;
  partnerId: number | null;
  partnerName: string;
};

// Sales team and channel partners, kept up to date by the admin; buyers pick from them on the booking form.
export type RelationshipManager = { id: number; name: string; phone: string; email: string; active: boolean };
export type ChannelPartner = { id: number; name: string; firm: string; rera: string; phone: string; active: boolean };

export type Lead = {
  id: number;
  name: string;
  phone: string;
  email: string;
  message: string;
  source: string;
  unitId: string;
  createdAt: string;
};

export const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export function inrShort(n: number) {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(1)} L`;
  return inr(n);
}
