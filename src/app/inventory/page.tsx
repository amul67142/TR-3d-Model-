"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Box, Building2, ChevronUp, List, Maximize2, Sparkles, X } from "lucide-react";
import { FLOORS, STATUS_META, STATUSES, TOWERS, costSheet, inr, inrShort, type Unit } from "@/lib/inventory";
import { useInventory } from "@/lib/useInventory";
import ModelViewerSlot, { openInViewer, type ViewerUnitInfo } from "@/components/ModelViewerSlot";

type View = "building" | "3d" | "list";

const types = ["Any type", "3 BHK", "Penthouse (triplex)"];
const budgets = [
  { id: "any", label: "Any budget", max: Infinity },
  { id: "1", label: "Up to ₹2.5 Cr", max: 2.5e7 },
  { id: "2", label: "Up to ₹3.5 Cr", max: 3.5e7 },
  { id: "3", label: "Up to ₹7 Cr", max: 7e7 },
];

export default function InventoryPage() {
  const { units, bookingAmount, ready } = useInventory();
  const [view, setView] = useState<View>("3d");
  const [tower, setTower] = useState<string>(TOWERS[0].id);
  const [type, setType] = useState(types[0]);
  const [budget, setBudget] = useState("any");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewerInfo, setViewerInfo] = useState<Record<string, ViewerUnitInfo>>({}); // plan + walkthrough, from the 3D view

  const matches = useMemo(() => {
    const max = budgets.find((b) => b.id === budget)!.max;
    return new Set(
      units
        .filter(
          (u) =>
            (type === types[0] || u.type === type) &&
            costSheet(u).total <= max &&
            (!onlyAvailable || u.status === "available"),
        )
        .map((u) => u.id),
    );
  }, [units, type, budget, onlyAvailable]);

  const selected = units.find((u) => u.id === selectedId) ?? null;
  // Stable objects for the 3D view, so it is only messaged when something changed.
  const statuses = useMemo(() => Object.fromEntries(units.map((u) => [u.id, u.status])), [units]);
  const filtering = type !== types[0] || budget !== "any" || onlyAvailable;
  const visibleIds = useMemo(() => (filtering ? [...matches] : null), [filtering, matches]);
  const count = (s: string) => units.filter((u) => u.status === s).length;

  return (
    <div className="bg-mist min-h-screen">
      <div className="bg-navy text-white">
        <div className="mx-auto max-w-[1280px] 2xl:max-w-[1520px] px-4 md:px-6 py-9 md:py-12">
          <motion.p className="text-[12px] tracking-[0.3em] uppercase text-white/65 mb-2" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            Trident Lake Park
          </motion.p>
          <motion.h1 className="text-[30px] md:text-[42px] uppercase" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
            Choose your home
          </motion.h1>
          <div className="mt-5 flex flex-wrap gap-x-7 gap-y-2 text-[13px] min-h-5">
            {ready &&
              STATUSES.map((s) => (
                <span key={s} className="flex items-center gap-2">
                  <span className="size-3 rounded-[2px] border" style={{ background: STATUS_META[s].fill, borderColor: STATUS_META[s].stroke }} />
                  {STATUS_META[s].label} <b className="font-semibold">{count(s)}</b>
                </span>
              ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] 2xl:max-w-[1520px] px-4 md:px-6 py-6 md:py-8">
        <div className="mb-6 flex gap-3 items-start bg-navy-ink text-white rounded-[4px] px-5 py-4 text-[13.5px]">
          <Sparkles size={18} className="text-green shrink-0 mt-0.5" />
          <p>
            <b className="font-semibold">Turn the project in 3D and pick your home.</b> Drag to rotate, then tap (or click) any flat to
            open its price and booking. Green is available, yellow on hold, grey sold. The building and list views show the same homes.
          </p>
        </div>

        <div className="bg-white shadow-card rounded-[4px] p-4 md:p-5 flex flex-wrap items-end gap-4 mb-6">
          <div>
            <span className="label">Tower</span>
            <div className="flex gap-1.5">
              {TOWERS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTower(t.id)}
                  className={`px-3.5 py-1.5 text-[13px] rounded-[4px] border transition-colors ${
                    tower === t.id ? "bg-navy border-navy text-white" : "border-line hover:border-navy"
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>
          <label>
            <span className="label">Unit type</span>
            <select className="field !py-[7px] !w-auto" value={type} onChange={(e) => setType(e.target.value)}>
              {types.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="label">Budget</span>
            <select className="field !py-[7px] !w-auto" value={budget} onChange={(e) => setBudget(e.target.value)}>
              {budgets.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-[13.5px] pb-2 cursor-pointer">
            <input type="checkbox" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)} className="size-4 accent-[#169e49]" />
            Available only
          </label>

          <div className="ml-auto flex border border-line rounded-[4px] overflow-hidden">
            {(
              [
                ["building", "Building", Building2],
                ["3d", "3D view", Box],
                ["list", "List", List],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                onClick={() => setView(id)}
                className={`flex items-center gap-2 px-3.5 py-2 text-[13px] transition-colors ${view === id ? "bg-navy text-white" : "hover:bg-mist"}`}
              >
                <Icon size={15} /> <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_340px] gap-6 items-start">
          <div className="bg-white shadow-card rounded-[4px] overflow-hidden min-h-[420px]">
            <AnimatePresence mode="wait">
              <motion.div key={view + tower} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                {view === "3d" && (
                  <ModelViewerSlot
                    selectedId={selectedId}
                    statuses={statuses}
                    visibleIds={visibleIds}
                    onSelect={setSelectedId}
                    onUnitInfo={(info) => setViewerInfo((m) => ({ ...m, [info.unitId]: info }))}
                    onShowPlan={() => setView("building")}
                  />
                )}
                {view === "building" && (
                  <Building
                    tower={tower}
                    units={units.filter((u) => u.tower === tower)}
                    matches={matches}
                    filtering={filtering}
                    selectedId={selectedId}
                    onSelect={setSelectedId}
                  />
                )}
                {view === "list" && (
                  <UnitList units={units.filter((u) => u.tower === tower && matches.has(u.id))} selectedId={selectedId} onSelect={setSelectedId} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <UnitPanel
            unit={selected}
            floorUnits={selected ? units.filter((u) => u.tower === selected.tower && u.floor === selected.floor) : []}
            bookingAmount={bookingAmount}
            viewer={view === "3d" && selected ? viewerInfo[selected.id] : undefined}
            onSelect={setSelectedId}
            onClose={() => setSelectedId(null)}
          />
        </div>
      </div>
    </div>
  );
}

// 2D elevation of one tower: top floor first, four flats across each floor.
function Building({
  tower,
  units,
  matches,
  filtering,
  selectedId,
  onSelect,
}: {
  tower: string;
  units: Unit[];
  matches: Set<string>;
  filtering: boolean;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const info = TOWERS.find((t) => t.id === tower)!;
  const floors = Array.from({ length: FLOORS }, (_, i) => FLOORS - i);

  return (
    <div className="px-4 md:px-10 pt-8 pb-5 bg-gradient-to-b from-[#eaf1f8] to-white">
      <div className="mx-auto max-w-[560px]">
        {/* roof */}
        <div className="mx-auto w-[34%] h-3 bg-navy/80 rounded-t-[3px]" />
        <div className="mx-auto w-[62%] h-5 bg-navy rounded-t-[4px] grid place-items-center">
          <span className="font-display text-[10px] tracking-[0.3em] text-white/85 uppercase">{info.name}</span>
        </div>

        <div className="border-x-[6px] border-t-[6px] border-navy bg-[#f7f9fc]">
          {floors.map((f, fi) => (
            <motion.div
              key={f}
              className="grid grid-cols-[34px_1fr] items-stretch border-b border-navy/15"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: fi * 0.035 }}
            >
              <span className="grid place-items-center text-[10.5px] font-semibold text-navy/70 bg-navy/[0.06] border-r border-navy/15">
                {f}F
              </span>
              <div className="grid grid-cols-[1fr_1fr_14px_1fr_1fr] gap-1.5 p-1.5">
                {units
                  .filter((u) => u.floor === f)
                  .flatMap((u) => {
                    const st = STATUS_META[u.status];
                    const isSel = u.id === selectedId;
                    const dim = filtering && !matches.has(u.id);
                    const cell = (
                      <button
                        key={u.id}
                        onClick={() => onSelect(u.id)}
                        title={`${u.id} · ${u.type} · ${st.label}`}
                        aria-label={`Unit ${u.id}, ${u.type}, ${st.label}`}
                        aria-pressed={isSel}
                        className="h-[38px] md:h-[42px] rounded-[3px] border text-[11.5px] md:text-[12.5px] font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                        style={{
                          background: isSel ? "#1b3765" : st.fill,
                          borderColor: isSel ? "#1b3765" : st.stroke,
                          color: isSel ? "#fff" : st.text,
                          opacity: dim ? 0.22 : 1,
                          textDecoration: u.status === "sold" || u.status === "unavailable" ? "line-through" : "none",
                        }}
                      >
                        {u.number}
                      </button>
                    );
                    // lift core between flats 2 and 3
                    return u.position === 2 ? [cell, <span key={`core-${f}`} className="bg-navy/15 rounded-[2px]" />] : [cell];
                  })}
              </div>
            </motion.div>
          ))}
          {/* ground floor lobby */}
          <div className="grid grid-cols-[34px_1fr]">
            <span className="grid place-items-center text-[10.5px] font-semibold text-navy/70 bg-navy/[0.06] border-r border-navy/15">G</span>
            <div className="h-[46px] grid place-items-center bg-[repeating-linear-gradient(90deg,#dfe7f1_0_18px,#eef2f7_18px_36px)]">
              <span className="px-4 py-1 bg-navy text-white text-[10px] tracking-[0.25em] uppercase rounded-t-[3px] self-end">Lobby</span>
            </div>
          </div>
        </div>
        <div className="h-2 bg-[#b9c2cf] -mx-6 rounded-b-[2px]" />
        <div className="h-3 bg-[#cfe8d6] -mx-10 rounded-b-[6px]" />
      </div>
      <p className="mt-5 text-center text-[12.5px] text-muted">
        Indicative 2D view. Flats 01–02 face the park, 03–04 face the boulevard. Tap a unit number to see its details.
      </p>
    </div>
  );
}

function Chip({ unit }: { unit: Unit }) {
  const st = STATUS_META[unit.status];
  return (
    <span className="px-2.5 py-1 rounded-full text-[12px] font-semibold" style={{ background: st.fill, color: st.text }}>
      {st.label}
    </span>
  );
}

function UnitList({ units, selectedId, onSelect }: { units: Unit[]; selectedId: string | null; onSelect: (id: string) => void }) {
  if (!units.length) return <p className="p-10 text-center text-muted">No units match these filters in this tower.</p>;
  return (
    <div className="max-h-[640px] overflow-auto">
      <table className="w-full text-[13.5px]">
        <thead className="sticky top-0 bg-white text-left">
          <tr className="border-b border-line text-[11px] uppercase tracking-[0.08em] text-muted">
            <th className="px-5 py-3 font-semibold">Unit</th>
            <th className="px-3 py-3 font-semibold">Type</th>
            <th className="px-3 py-3 font-semibold hidden sm:table-cell">Area</th>
            <th className="px-3 py-3 font-semibold">Total price</th>
            <th className="px-3 py-3 font-semibold">Status</th>
          </tr>
        </thead>
        <tbody>
          {units.map((u) => (
            <tr
              key={u.id}
              onClick={() => onSelect(u.id)}
              className={`border-b border-line cursor-pointer transition-colors ${u.id === selectedId ? "bg-navy/[0.07]" : "hover:bg-mist"}`}
            >
              <td className="px-5 py-2.5 font-semibold text-navy">{u.id}</td>
              <td className="px-3 py-2.5">{u.type}</td>
              <td className="px-3 py-2.5 hidden sm:table-cell">{u.area} sq. ft.</td>
              <td className="px-3 py-2.5">{inrShort(costSheet(u).total)}</td>
              <td className="px-3 py-2.5">
                <Chip unit={u} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type PanelProps = {
  unit: Unit | null;
  floorUnits: Unit[];
  bookingAmount: number;
  viewer?: ViewerUnitInfo; // the 3D view's plan and walkthrough for this home, when the 3D view is showing
  onSelect: (id: string) => void;
  onClose: () => void;
};

// On a phone a picked flat first shows as a slim bar at the bottom, so the 3D view stays usable;
// "Details" opens the full sheet. On a large screen the details sit beside the view as before.
function UnitPanel({ unit, floorUnits, bookingAmount, viewer, onSelect, onClose }: PanelProps) {
  const [openFor, setOpenFor] = useState<string | null>(null);
  const expanded = !!unit && openFor === unit.id;
  const collapseOrClose = () => (window.matchMedia("(min-width: 1024px)").matches ? onClose() : setOpenFor(null));
  return (
    <aside className="lg:sticky lg:top-[96px]">
      {unit && !expanded ? (
        <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 rounded-t-[14px] bg-white px-4 py-3 shadow-[0_-10px_40px_rgba(13,31,63,0.25)]">
          <button type="button" onClick={() => setOpenFor(unit.id)} className="min-w-0 flex-1 text-left">
            <span className="flex items-center gap-2">
              <span className="font-display text-[19px] text-navy">Unit {unit.id}</span>
              <Chip unit={unit} />
            </span>
            <span className="block truncate text-[12.5px] text-muted">
              <b className="font-semibold text-ink">{inrShort(costSheet(unit).total)}</b> · Floor {unit.floor} · {unit.type}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setOpenFor(unit.id)}
            className="flex shrink-0 items-center gap-1 rounded-full bg-navy px-4 py-2.5 text-[13px] font-semibold text-white"
          >
            Details <ChevronUp size={16} />
          </button>
          <button type="button" onClick={onClose} aria-label="Close" className="shrink-0 p-1.5 text-muted">
            <X size={18} />
          </button>
        </div>
      ) : null}
      <AnimatePresence mode="wait">
        {unit ? (
          <motion.div
            key={unit.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className={`${expanded ? "" : "hidden lg:block"} fixed inset-x-0 bottom-0 z-40 max-h-[78vh] overflow-auto rounded-t-[14px] lg:static lg:z-auto lg:max-h-none lg:rounded-[4px] bg-white shadow-[0_-10px_40px_rgba(13,31,63,0.25)] lg:shadow-card`}
          >
            <UnitDetails unit={unit} floorUnits={floorUnits} bookingAmount={bookingAmount} viewer={viewer} onSelect={(id) => (setOpenFor(id), onSelect(id))} onClose={collapseOrClose} />
          </motion.div>
        ) : (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hidden lg:block bg-white shadow-card rounded-[4px] p-8 text-center">
            <Building2 size={34} strokeWidth={1} className="mx-auto text-navy mb-4" />
            <h3 className="text-[19px] uppercase mb-2">Select a unit</h3>
            <p className="text-[13.5px] text-muted">Pick any flat on the building to see its size, price break-up and booking amount.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
}

function UnitDetails({ unit, floorUnits, bookingAmount, viewer, onSelect, onClose }: PanelProps & { unit: Unit }) {
  const c = costSheet(unit);
  const tower = TOWERS.find((t) => t.id === unit.tower)!;
  const tags = [`${unit.view} facing`, unit.corner && "Corner unit", `Floor ${unit.floor}`].filter(Boolean) as string[];

  return (
    <>
      <div className="bg-navy text-white px-6 py-5 flex items-start justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-white/65">
            {tower.name} · {unit.type}
          </p>
          <h3 className="text-[30px] leading-tight">Unit {unit.id}</h3>
        </div>
        <button onClick={onClose} aria-label="Close unit details" className="p-1 text-white/70 hover:text-white">
          <X size={20} />
        </button>
      </div>
      <div className="p-6">
        <div className="flex flex-wrap gap-2 mb-5">
          <Chip unit={unit} />
          {tags.map((t) => (
            <span key={t} className="px-2.5 py-1 rounded-full text-[12px] bg-mist">
              {t}
            </span>
          ))}
        </div>
        {viewer ? <PlanCard unit={unit} viewer={viewer} /> : null}
        <FloorSiblings unit={unit} floorUnits={floorUnits} onSelect={onSelect} />
        <dl className="grid grid-cols-3 gap-3 text-center mb-6">
          {[
            ["Area", `${unit.area}`, "sq. ft."],
            ["Type", unit.type.replace(" + Study", "+S"), ""],
            ["Rate", inr(unit.rate), "/ sq. ft."],
          ].map(([k, v, s]) => (
            <div key={k} className="border border-line rounded-[4px] py-3">
              <dt className="text-[10.5px] uppercase tracking-[0.1em] text-muted">{k}</dt>
              <dd className="font-display text-[18px] leading-tight mt-1">{v}</dd>
              <span className="text-[10.5px] text-muted">{s}</span>
            </div>
          ))}
        </dl>
        <ul className="text-[13.5px] space-y-2 mb-5">
          <Row k="Basic price" v={inr(c.basic)} />
          <Row k="Floor rise" v={inr(c.floorRise)} />
          <Row k={`Preferential location (${c.plcPercent}%)`} v={inr(c.plc)} />
          <Row k="Development charges" v={inr(c.development)} />
          <Row k="Car parking + club" v={inr(c.parking + c.club)} />
        </ul>
        <div className="flex justify-between items-baseline border-t border-line pt-4 mb-1">
          <span className="uppercase text-[12px] tracking-[0.1em] text-muted">Total price</span>
          <span className="font-display text-[26px] text-navy">{inr(c.total)}</span>
        </div>
        <p className="text-[12px] text-muted mb-5">
          Book with a token amount of <b className="text-ink">{inr(bookingAmount)}</b>. Demo pricing, taxes and stamp duty extra.
        </p>

        {unit.status === "available" ? (
          <Link href={`/book/${unit.id}`} className="btn btn-green w-full">
            Book this unit <ArrowRight size={16} />
          </Link>
        ) : (
          <>
            <button className="btn w-full" disabled>
              {
                {
                  hold: unit.holdUntil ? "Being booked by another buyer" : "On hold",
                  booked: "Already booked",
                  sold: "Sold out",
                  unavailable: "Not available for booking",
                  available: "",
                }[unit.status]
              }
            </button>
            {unit.status === "hold" && unit.holdUntil ? (
              <p className="mt-2 text-[12px] text-muted text-center">
                If they do not pay, it goes back on sale at about{" "}
                {new Date(unit.holdUntil).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}.
              </p>
            ) : null}
          </>
        )}
      </div>
    </>
  );
}

// The home's plan at a glance, with the way into its 360° walkthrough. The measured drawing opens
// full size in the 3D view; a second click on the flat there walks straight in.
function PlanCard({ unit, viewer }: { unit: Unit; viewer: ViewerUnitInfo }) {
  if (!viewer.plan && !viewer.tour) return null;
  return (
    <div className="mb-6">
      {viewer.plan ? (
        <button
          type="button"
          onClick={() => openInViewer("plan", unit.id)}
          className="group relative block w-full border border-line rounded-[4px] bg-white overflow-hidden"
          aria-label="Open the full floor plan"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- served by the 3D viewer, not this app */}
          <img src={viewer.plan.src} alt={`${unit.type} floor plan`} className="h-40 w-full object-contain p-2" draggable={false} />
          <span className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-white/90 text-muted shadow group-hover:text-navy">
            <Maximize2 size={14} />
          </span>
          <span className="block border-t border-line bg-mist px-3 py-1.5 text-left text-[11.5px] text-muted">{viewer.plan.label}</span>
        </button>
      ) : null}
      {viewer.tour ? (
        <>
          <button type="button" onClick={() => openInViewer("tour", unit.id)} className="btn w-full mt-3">
            360° walkthrough <ArrowRight size={16} />
          </button>
          <p className="text-[11.5px] text-muted text-center mt-1.5">Or click the flat again in the 3D view to walk inside.</p>
        </>
      ) : null}
    </div>
  );
}

// Every home on the selected one's floor: one click moves the selection (and the 3D view) there.
function FloorSiblings({ unit, floorUnits, onSelect }: { unit: Unit; floorUnits: Unit[]; onSelect: (id: string) => void }) {
  if (floorUnits.length < 2) return null;
  const homes = [...floorUnits].sort((a, b) => a.position - b.position);
  return (
    <div className="mb-6">
      <p className="text-[11px] uppercase tracking-[0.14em] text-muted mb-2">Homes on this floor</p>
      <div className="grid grid-cols-4 gap-2">
        {homes.map((u) => {
          const st = STATUS_META[u.status];
          const here = u.id === unit.id;
          return (
            <button
              key={u.id}
              type="button"
              onClick={() => onSelect(u.id)}
              aria-current={here ? "true" : undefined}
              title={`${u.id} · ${u.type} · ${st.label}`}
              className={`rounded-[4px] border px-1 py-2 text-center transition-colors ${here ? "border-navy bg-navy text-white" : "border-line hover:border-navy"}`}
            >
              <span className="block text-[13px] font-semibold leading-tight">{u.number}</span>
              <span className="mt-1 inline-flex items-center gap-1 text-[10.5px]" style={{ color: here ? "#fff" : st.text }}>
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: st.stroke }} />
                {st.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <li className="flex justify-between gap-4">
      <span className="text-[#555]">{k}</span>
      <span className="font-semibold">{v}</span>
    </li>
  );
}
