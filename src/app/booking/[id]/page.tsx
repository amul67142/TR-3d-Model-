"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "motion/react";
import { Check, Printer } from "lucide-react";
import { useEffect, useState } from "react";
import { TOWERS, inr, paymentPlans, type Booking, type Unit } from "@/lib/inventory";

const ease = [0.22, 1, 0.36, 1] as const;

export default function BookingConfirmation() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<{ booking?: Booking; unit?: Unit } | null>(null);

  useEffect(() => {
    fetch(`/api/bookings/${id}`)
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData({}));
  }, [id]);

  const ready = data !== null;
  const { booking, unit } = data ?? {};

  if (!ready) return <div className="min-h-[60vh]" />;
  if (!booking || !unit)
    return (
      <div className="min-h-[60vh] grid place-items-center text-center px-4">
        <div>
          <h1 className="text-[28px] uppercase mb-2">Booking not found</h1>
          <p className="text-muted mb-6">No booking with this ID exists in the database.</p>
          <Link href="/inventory" className="btn btn-solid">
            Go to inventory
          </Link>
        </div>
      </div>
    );

  const plan = paymentPlans.find((p) => p.id === booking.planId)!;
  const tower = TOWERS.find((t) => t.id === unit.tower)!;
  const date = new Date(booking.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  const rows: [string, string][] = [
    ["Booking ID", booking.id],
    ["Date", date],
    ["Received from", booking.name],
    ["Unit", `${unit.id}, ${tower.name}, floor ${unit.floor}, ${unit.type}, ${unit.area} sq. ft.`],
    ["Booked through", booking.partnerName || "Directly with Trident"],
    ...(booking.rmName ? ([["Relationship manager", booking.rmName]] as [string, string][]) : []),
    ["Payment plan", plan.name],
    ["Net payable", inr(booking.total)],
    ["Token received", `${inr(booking.amountPaid)} via ${booking.method}`],
    ["Transaction ref.", booking.txnId],
    ["Balance", inr(booking.total - booking.amountPaid)],
  ];

  return (
    <div className="bg-mist min-h-screen py-10 md:py-16 px-4 print:bg-white print:py-0">
      <div className="mx-auto max-w-[760px]">
        <div className="text-center mb-8 print:hidden">
          <motion.div
            className="mx-auto grid place-items-center size-[76px] rounded-full bg-green text-white mb-5"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 220, damping: 14 }}
          >
            <motion.span initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}>
              <Check size={38} strokeWidth={2.5} />
            </motion.span>
          </motion.div>
          <motion.h1
            className="text-[30px] md:text-[40px] uppercase"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.7, ease }}
          >
            Booking confirmed
          </motion.h1>
          <motion.p className="text-muted mt-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}>
            Unit {unit.id} at Trident Lake Park is booked in the name of {booking.name}.
          </motion.p>
        </div>

        <motion.div
          className="bg-white shadow-card rounded-[4px] overflow-hidden print:shadow-none"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8, ease }}
        >
          <div className="flex items-center justify-between px-6 md:px-8 py-5 border-b border-line">
            <Image src="/trident/logo.png" alt="Trident Realty" width={114} height={78} className="h-[52px] w-auto" />
            <div className="text-right">
              <p className="font-display uppercase text-[18px]">Booking receipt</p>
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#b23b3b]">Demo · not a valid receipt</p>
            </div>
          </div>
          <dl className="px-6 md:px-8 py-4 text-[14px]">
            {rows.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[150px_1fr] gap-4 py-2.5 border-b border-line last:border-0">
                <dt className="text-[11.5px] uppercase tracking-[0.08em] text-muted pt-0.5">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="px-6 md:px-8 py-5 bg-mist print:bg-white">
            <h2 className="text-[16px] uppercase mb-3">Payment schedule</h2>
            <ul className="text-[13.5px] space-y-1.5">
              {plan.schedule.map((s) => (
                <li key={s.label} className="flex justify-between gap-4">
                  <span>
                    {s.label} ({s.percent}%)
                  </span>
                  <span className="font-semibold">{inr(Math.round((booking.total * s.percent) / 100))}</span>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>

        <div className="mt-8 flex flex-wrap justify-center gap-3 print:hidden">
          <button className="btn btn-solid" onClick={() => window.print()}>
            <Printer size={16} /> Print receipt
          </button>
          <Link href="/inventory" className="btn bg-white">
            Back to inventory
          </Link>
        </div>
      </div>
    </div>
  );
}
