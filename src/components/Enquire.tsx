"use client";

// Trident's green "Enquire Now" side tab. Every submission is saved as a lead
// in the local database (see /api/leads) and shows up in the admin panel.

import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, X } from "lucide-react";

export default function Enquire() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", message: "" });
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  if (pathname.startsWith("/admin")) return null;
  // On a phone the floating button would sit on the booking form's own buttons, so it shows there only from md up.
  const inBooking = pathname.startsWith("/book");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    setError("");
    try {
      const r = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, source: `Enquire Now (${pathname})` }),
      });
      if (r.ok) return setState("done");
      setError((await r.json()).error);
    } catch {
      setError("Could not send your enquiry. Please try again.");
    }
    setState("idle");
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={`fixed bottom-4 right-4 z-30 ${inBooking ? "hidden md:block" : ""} rounded-full bg-green px-4 py-2.5 font-display text-[12px] uppercase tracking-[0.1em] text-white shadow-lift transition-colors hover:bg-green-dark print:hidden md:bottom-auto md:right-0 md:top-1/2 md:-translate-y-1/2 md:rounded-none md:rounded-l-[5px] md:px-2.5 md:py-4 md:text-[13px] md:tracking-[0.12em] md:[writing-mode:vertical-rl]`}
      >
        Enquire Now
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 bg-navy-ink/60 grid place-items-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-label="Enquire now"
              className="w-full max-w-[420px] bg-white rounded-[6px] overflow-hidden"
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-navy text-white px-6 py-4 flex items-center justify-between">
                <h2 className="text-[20px] uppercase">Enquire Now</h2>
                <button onClick={() => setOpen(false)} aria-label="Close" className="text-white/70 hover:text-white">
                  <X size={20} />
                </button>
              </div>
              {state === "done" ? (
                <div className="p-8 text-center">
                  <span className="mx-auto mb-4 grid place-items-center size-14 rounded-full bg-green text-white">
                    <Check size={28} />
                  </span>
                  <h3 className="text-[20px] uppercase mb-1">Thank you, {form.name.split(" ")[0]}</h3>
                  <p className="text-[14px] text-muted">Our team will call you shortly.</p>
                </div>
              ) : (
                <form onSubmit={submit} className="p-6 space-y-4">
                  <label className="block">
                    <span className="label">Name *</span>
                    <input className="field" required minLength={2} value={form.name} onChange={set("name")} autoComplete="name" />
                  </label>
                  <label className="block">
                    <span className="label">Mobile number *</span>
                    <input
                      className="field"
                      required
                      inputMode="numeric"
                      pattern="[6-9][0-9]{9}"
                      maxLength={10}
                      title="10-digit mobile number"
                      value={form.phone}
                      onChange={set("phone")}
                      autoComplete="tel-national"
                    />
                  </label>
                  <label className="block">
                    <span className="label">Email</span>
                    <input className="field" type="email" value={form.email} onChange={set("email")} autoComplete="email" />
                  </label>
                  <label className="block">
                    <span className="label">Message</span>
                    <textarea className="field" rows={2} value={form.message} onChange={set("message")} />
                  </label>
                  {error && <p className="text-[13px] text-[#b23b3b]">{error}</p>}
                  <button className="btn btn-solid w-full" disabled={state === "sending"}>
                    {state === "sending" ? "Sending…" : "Submit"}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
