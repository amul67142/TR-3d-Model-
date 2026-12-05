"use client";

import { useCallback, useEffect, useState } from "react";
import type { Unit } from "./inventory";

type State = { units: Unit[]; bookingAmount: number; ready: boolean };

// Live inventory from the local database. Re-fetched every few seconds so a
// change made in the admin panel shows up for buyers without a reload.
export function useInventory(pollMs = 6000) {
  const [state, setState] = useState<State>({ units: [], bookingAmount: 0, ready: false });

  const refresh = useCallback(async () => {
    try {
      const r = await fetch("/api/units", { cache: "no-store" });
      if (r.ok) setState({ ...(await r.json()), ready: true });
    } catch {
      // offline or server restarting: keep showing the last known inventory
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(refresh, 0);
    const t = setInterval(refresh, pollMs);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [refresh, pollMs]);

  return { ...state, refresh };
}
