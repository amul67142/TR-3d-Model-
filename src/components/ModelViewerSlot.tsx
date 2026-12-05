"use client";

// The immersive view: the AR/VR app's drone orbit of Trident Lake Park, embedded in an iframe.
//
// Integration contract (unchanged): the viewer calls `onSelect(unitId)` when a flat is clicked,
// highlights `selectedId`, and colours each flat from `statuses[unitId]`. `visibleIds`, when set,
// limits the colouring to the flats that pass the page's filters.
//
// The two windows talk with postMessage, each checking the other's origin:
//   site  -> orbit  { source: "lakepark-site", type: "state", statuses, selectedId, visibleIds }
//   site  -> orbit  { source: "lakepark-site", type: "open", what: "tour" | "plan", unitId }  (openInViewer below)
//   orbit -> site   { source: "trident-orbit", type: "ready" } | { ..., type: "select", unitId }
//                   | { ..., type: "unit", unitId, plan: { src, label, carpetSqft } | null, tour }  (the picked home's plan)
//                   | { ..., type: "expand", on }  (full screen where the browser refuses it, e.g. iPhone:
//                     the page grows the frame to fill the window)
// Unit ids are "<tower>-<flat number>", e.g. "A-1203" (see src/lib/inventory.ts).

import { useEffect, useRef, useState } from "react";
import type { UnitStatus } from "@/lib/inventory";

export type ViewerUnitInfo = {
  unitId: string;
  plan: { src: string; label: string; carpetSqft?: number } | null;
  tour: boolean; // the viewer has a 360° walkthrough for it
};

export type ModelViewerProps = {
  selectedId: string | null;
  statuses: Record<string, UnitStatus>;
  onSelect: (unitId: string | null) => void;
  visibleIds?: string[] | null;
  onUnitInfo?: (info: ViewerUnitInfo) => void;
};

/** Ask the 3D view (if it is on the page) to open a home's 360° walkthrough or its full floor plan. */
export function openInViewer(what: "tour" | "plan", unitId: string) {
  window.dispatchEvent(new CustomEvent("lakepark:viewer", { detail: { what, unitId } }));
}

const VIEWER = process.env.NEXT_PUBLIC_VIEWER_URL ?? "http://localhost:5173";
const VIEWER_ORIGIN = new URL(VIEWER).origin;

export default function ModelViewerSlot({ selectedId, statuses, onSelect, visibleIds = null, onUnitInfo }: ModelViewerProps & { onShowPlan?: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const onSelectRef = useRef(onSelect);
  const onUnitInfoRef = useRef(onUnitInfo);
  useEffect(() => {
    onSelectRef.current = onSelect;
    onUnitInfoRef.current = onUnitInfo;
  }, [onSelect, onUnitInfo]);

  // The viewer must know this page's origin to send messages back to it.
  useEffect(() => {
    const parent = encodeURIComponent(window.location.origin);
    // brand=0: the page already shows the project's name, so the viewer drops its name plate.
    setSrc(`${VIEWER}/?embed=trident-hills&view=drone-orbit&brand=0&host=site&parent=${parent}`);
  }, []);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== VIEWER_ORIGIN || e.data?.source !== "trident-orbit") return;
      if (e.data.type === "ready") setReady(true);
      if (e.data.type === "select") onSelectRef.current(e.data.unitId ?? null);
      if (e.data.type === "expand") setExpanded(Boolean(e.data.on));
      if (e.data.type === "unit" && e.data.unitId) onUnitInfoRef.current?.({ unitId: e.data.unitId, plan: e.data.plan ?? null, tour: Boolean(e.data.tour) });
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // The page's panel asks for the walkthrough or the plan: bring the view on screen and pass it on.
  useEffect(() => {
    const onOpen = (e: Event) => {
      const { what, unitId } = (e as CustomEvent<{ what: "tour" | "plan"; unitId: string }>).detail;
      frame.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      frame.current?.contentWindow?.postMessage({ source: "lakepark-site", type: "open", what, unitId }, VIEWER_ORIGIN);
    };
    window.addEventListener("lakepark:viewer", onOpen);
    return () => window.removeEventListener("lakepark:viewer", onOpen);
  }, []);

  useEffect(() => {
    if (!ready) return;
    frame.current?.contentWindow?.postMessage(
      { source: "lakepark-site", type: "state", statuses, selectedId, visibleIds },
      VIEWER_ORIGIN,
    );
  }, [ready, statuses, selectedId, visibleIds]);

  // While the frame fills the window, the page behind it must not scroll.
  useEffect(() => {
    if (!expanded) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, [expanded]);

  return (
    <div
      className={
        expanded
          ? "fixed inset-0 z-[100] overflow-hidden bg-navy-ink"
          : "relative h-[70svh] min-h-[440px] md:h-[calc(100svh-150px)] md:min-h-[620px] md:max-h-[920px] overflow-hidden bg-navy-ink"
      }
    >
      {src ? (
        <iframe
          ref={frame}
          src={src}
          title="Trident Lake Park, interactive drone orbit"
          className="absolute inset-0 h-full w-full border-0"
          allow="fullscreen"
          allowFullScreen
        />
      ) : null}
      {!ready ? (
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-[14px] text-white/70">Loading the 3D view…</div>
      ) : null}
    </div>
  );
}
