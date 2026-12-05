"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, BadgeCheck, Building2, Check, Clock, CreditCard, Loader2, Lock, Smartphone, TriangleAlert } from "lucide-react";
import { HOLD_MS, TOWERS, costSheet, inr, netPayable, paymentPlans, type PaymentPlan, type Unit } from "@/lib/inventory";
import { useInventory } from "@/lib/useInventory";

type Applicant = {
  name: string;
  email: string;
  phone: string;
  pan: string;
  address: string;
  city: string;
  coApplicant: string;
  via: "direct" | "partner";
  partnerId: string;
  rmId: string;
};
type Team = { rms: { id: number; name: string }[]; partners: { id: number; name: string; firm: string }[] };
type Verified = { phone: string; proof: string } | null;
type Errors = Partial<Record<keyof Applicant | "otp", string>>;

const STEPS = ["Unit & plan", "Your details", "Review", "Payment"];
const HOLD_SECONDS = HOLD_MS / 1000;
// The server holds the unit for this buyer while they book (see /api/holds). The deadline is kept in
// this browser's clock: server time + the time left that the server reported.
type Hold =
  | { status: "pending" }
  | { status: "held"; token: string; deadline: number }
  | { status: "busy"; freeAt: number | null } // another buyer holds it
  | { status: "gone" }; // sold, taken off sale, or the hold could not be made
const holdKey = (unitId: string) => `parktown-hold:${unitId}`;
const session = {
  get: (k: string) => {
    try {
      return sessionStorage.getItem(k) ?? "";
    } catch {
      return "";
    }
  },
  set: (k: string, v: string | null) => {
    try {
      if (v == null) sessionStorage.removeItem(k);
      else sessionStorage.setItem(k, v);
    } catch {}
  },
};
const clock = (ms: number) => new Date(ms).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
const ease = [0.22, 1, 0.36, 1] as const;

const emptyApplicant: Applicant = {
  name: "",
  email: "",
  phone: "",
  pan: "",
  address: "",
  city: "",
  coApplicant: "",
  via: "direct",
  partnerId: "",
  rmId: "",
};
const post = (url: string, body: unknown) =>
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(async (r) => ({
    ok: r.ok,
    data: await r.json().catch(() => ({})),
  }));

export default function BookPage() {
  const { unitId } = useParams<{ unitId: string }>();
  const router = useRouter();
  const { ready, units, bookingAmount } = useInventory();
  const unit = units.find((u) => u.id.toLowerCase() === unitId.toLowerCase());
  const [paid, setPaid] = useState(false);

  const [step, setStep] = useState(0);
  const [planId, setPlanId] = useState<PaymentPlan["id"]>("tdlp");
  const [applicant, setApplicant] = useState<Applicant>(emptyApplicant);
  const [errors, setErrors] = useState<Errors>({});
  const [verified, setVerified] = useState<Verified>(null);
  const [team, setTeam] = useState<Team>({ rms: [], partners: [] });
  const [agreed, setAgreed] = useState(false);
  const [hold, setHold] = useState<Hold>({ status: "pending" });
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // Hold the unit for this buyer as soon as the page opens; a reload keeps the same hold.
  const unitKey = unit?.id;
  useEffect(() => {
    if (!unitKey) return;
    let alive = true;
    post("/api/holds", { unitId: unitKey, token: session.get(holdKey(unitKey)) })
      .then(({ ok, data }) => {
        if (!alive) return;
        const skew = Date.now() - Number(data.now ?? Date.now());
        if (ok) {
          session.set(holdKey(unitKey), data.token);
          setHold({ status: "held", token: data.token, deadline: Number(data.until) + skew });
        } else setHold(data.busyUntil ? { status: "busy", freeAt: Number(data.busyUntil) + skew } : { status: "gone" });
      })
      .catch(() => alive && setHold({ status: "gone" }));
    return () => {
      alive = false;
    };
  }, [unitKey]);

  const left = hold.status === "held" ? Math.max(0, Math.ceil((hold.deadline - now) / 1000)) : HOLD_SECONDS;
  // Leaving the booking puts the unit back on sale at once instead of after the hold runs out.
  const releaseHold = () => {
    if (hold.status !== "held" || !unit) return;
    session.set(holdKey(unit.id), null);
    fetch("/api/holds/release", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ unitId: unit.id, token: hold.token }),
    }).catch(() => {});
  };

  // The relationship managers and channel partners the admin has listed.
  useEffect(() => {
    fetch("/api/team")
      .then((r) => r.json())
      .then((t: Team) => setTeam({ rms: t.rms ?? [], partners: t.partners ?? [] }))
      .catch(() => {});
  }, []);

  if (!ready) return <div className="min-h-[70vh]" />;
  if (!unit) return <Notice title="Unit not found" text="This unit number does not exist in the inventory." />;
  if (!paid) {
    if (hold.status === "pending") return <div className="min-h-[70vh] grid place-items-center text-muted text-[14px]">Reserving unit {unit.id} for you…</div>;
    if (hold.status === "busy")
      return (
        <Notice
          title={`Someone is booking unit ${unit.id}`}
          text={`Another buyer has started booking this unit, so it is on hold for them${hold.freeAt ? ` until about ${clock(hold.freeAt)}` : ""}. If they do not pay by then it goes back on sale. Please check again then, or choose another unit.`}
        />
      );
    // Gone, or taken off sale by the admin while this buyer was on the page.
    if (hold.status === "gone" || (unit.status !== "hold" && unit.status !== "available"))
      return <Notice title={`Unit ${unit.id} is not available`} text="It has been sold or taken off sale. Please choose another unit." />;
    if (left === 0)
      return (
        <Notice
          title="Your time ran out"
          text={`Unit ${unit.id} was kept for you for 15 minutes without payment, so it has gone back on sale. Select it again to restart the booking.`}
        />
      );
  }

  const { plan, total, discount, payable } = netPayable(unit, planId);

  const validate = () => {
    const e: typeof errors = {};
    if (applicant.name.trim().length < 3) e.name = "Enter the full name as on PAN";
    if (!/^\S+@\S+\.\S+$/.test(applicant.email)) e.email = "Enter a valid email";
    if (!/^[6-9]\d{9}$/.test(applicant.phone)) e.phone = "Enter a 10-digit mobile number";
    if (applicant.pan && !/^[A-Z]{5}\d{4}[A-Z]$/i.test(applicant.pan)) e.pan = "PAN format: ABCDE1234F";
    if (applicant.address.trim().length < 6) e.address = "Enter your address";
    if (!applicant.city.trim()) e.city = "Enter your city";
    if (!e.phone && verified?.phone !== applicant.phone) e.otp = "Verify your mobile number with the OTP";
    if (applicant.via === "partner" && !applicant.partnerId) e.partnerId = "Choose your channel partner";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (step === 1) {
      if (!validate()) return;
      // Save the buyer as a lead now, so sales can follow up if they drop off before paying.
      fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...applicant, source: "Booking started", unitId: unit.id, message: leadNote(unit.id, applicant, team) }),
      }).catch(() => {});
    }
    setStep((s) => s + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Runs after the payment succeeds: the server records who paid and marks the unit booked.
  const onPaid = async (method: string) => {
    const r = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...applicant,
        unitId: unit.id,
        planId,
        method,
        otpProof: verified?.proof,
        holdToken: hold.status === "held" ? hold.token : "",
        rmId: applicant.rmId || null,
        partnerId: applicant.via === "partner" ? applicant.partnerId : null,
      }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) return (data.error as string) || "The booking could not be saved.";
    session.set(holdKey(unit.id), null);
    setPaid(true);
    router.push(`/booking/${data.booking.id}`);
    return null;
  };

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  return (
    <div className="bg-mist min-h-screen pb-20">
      <div className="bg-navy text-white">
        <div className="mx-auto max-w-[1180px] px-4 md:px-6 py-8">
          <Link href="/inventory" onClick={releaseHold} className="inline-flex items-center gap-2 text-[12.5px] uppercase tracking-[0.1em] text-white/70 hover:text-white mb-4">
            <ArrowLeft size={14} /> Back to inventory
          </Link>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h1 className="text-[28px] md:text-[38px] uppercase">Book unit {unit.id}</h1>
            <span className={`flex items-center gap-2 text-[13px] px-3 py-1.5 rounded-full ${left < 120 ? "bg-[#b23b3b]" : "bg-white/10"}`}>
              <Clock size={15} /> Held for you · {mm}:{ss}
            </span>
          </div>

          <ol className="mt-8 grid grid-cols-4 gap-2">
            {STEPS.map((s, i) => (
              <li key={s}>
                <div className="h-[3px] bg-white/20 overflow-hidden rounded-full">
                  <motion.div className="h-full bg-green" animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.5, ease }} />
                </div>
                <div className={`mt-2 flex items-center gap-2 text-[11px] md:text-[12.5px] uppercase tracking-[0.06em] ${i <= step ? "text-white" : "text-white/45"}`}>
                  <span className={`grid place-items-center size-5 rounded-full text-[10px] ${i < step ? "bg-green" : i === step ? "bg-white text-navy" : "bg-white/15"}`}>
                    {i < step ? <Check size={12} /> : i + 1}
                  </span>
                  <span className="hidden sm:inline">{s}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="mx-auto max-w-[1180px] px-4 md:px-6 mt-8 grid lg:grid-cols-[1fr_350px] gap-6 items-start">
        <div className="bg-white shadow-card rounded-[4px] p-6 md:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.35, ease }}
            >
              {step === 0 && <PlanStep unit={unit} planId={planId} setPlanId={setPlanId} total={total} />}
              {step === 1 && (
                <DetailsStep
                  applicant={applicant}
                  setApplicant={setApplicant}
                  errors={errors}
                  setErrors={setErrors}
                  verified={verified}
                  setVerified={setVerified}
                  team={team}
                />
              )}
              {step === 2 && <ReviewStep unit={unit} applicant={applicant} team={team} plan={plan} agreed={agreed} setAgreed={setAgreed} />}
              {step === 3 && <PaymentStep amount={bookingAmount} payer={applicant.name} onPaid={onPaid} />}
            </motion.div>
          </AnimatePresence>

          {step < 3 && (
            <div className="mt-8 pt-6 border-t border-line flex justify-between">
              <button className="btn" onClick={() => (step === 0 ? (releaseHold(), router.push("/inventory")) : setStep(step - 1))}>
                <ArrowLeft size={16} /> Back
              </button>
              <button className="btn btn-solid" onClick={next} disabled={step === 2 && !agreed}>
                {step === 2 ? "Proceed to payment" : "Continue"} <ArrowRight size={16} />
              </button>
            </div>
          )}
        </div>

        <Summary unit={unit} plan={plan} discount={discount} payable={payable} bookingAmount={bookingAmount} />
      </div>
    </div>
  );
}

function Notice({ title, text }: { title: string; text: string }) {
  return (
    <div className="min-h-[60vh] grid place-items-center px-4 text-center">
      <div>
        <TriangleAlert size={40} strokeWidth={1.2} className="mx-auto text-navy mb-4" />
        <h1 className="text-[28px] uppercase mb-2">{title}</h1>
        <p className="text-muted mb-6">{text}</p>
        <Link href="/inventory" className="btn btn-solid">
          Back to inventory
        </Link>
      </div>
    </div>
  );
}

function StepTitle({ children, sub }: { children: React.ReactNode; sub?: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-[24px] uppercase">{children}</h2>
      {sub && <p className="text-[13.5px] text-muted mt-1">{sub}</p>}
    </div>
  );
}

function PlanStep({
  unit,
  planId,
  setPlanId,
  total,
}: {
  unit: Unit;
  planId: string;
  setPlanId: (id: PaymentPlan["id"]) => void;
  total: number;
}) {
  const c = costSheet(unit);
  return (
    <>
      <StepTitle sub="All amounts are demo figures. Taxes, stamp duty and registration are extra.">Cost sheet</StepTitle>
      <table className="w-full text-[14px] mb-10">
        <tbody>
          {[
            [`Basic price (${unit.area} sq. ft. × ${inr(unit.rate)})`, c.basic],
            [`Floor rise (floor ${unit.floor})`, c.floorRise],
            [`Preferential location charges (${c.plcPercent}%)`, c.plc],
            ["Development charges", c.development],
            ["Car parking", c.parking],
            ["Club membership", c.club],
          ].map(([k, v]) => (
            <tr key={k as string} className="border-b border-line">
              <td className="py-3 text-[#555]">{k}</td>
              <td className="py-3 text-right font-semibold">{inr(v as number)}</td>
            </tr>
          ))}
          <tr>
            <td className="pt-4 uppercase text-[12px] tracking-[0.1em] text-muted">Total price</td>
            <td className="pt-4 text-right font-display text-[24px] text-navy">{inr(total)}</td>
          </tr>
        </tbody>
      </table>

      <StepTitle sub="You can change this until you pay.">Choose a payment plan</StepTitle>
      <div className="grid md:grid-cols-2 gap-4">
        {paymentPlans.map((p) => {
          const on = p.id === planId;
          return (
            <button
              key={p.id}
              onClick={() => setPlanId(p.id)}
              aria-pressed={on}
              className={`relative text-left p-5 border rounded-[6px] transition-all duration-300 ${
                on ? "border-navy shadow-lift -translate-y-0.5" : "border-line hover:border-navy/50"
              }`}
            >
              <span className={`absolute top-4 right-4 grid place-items-center size-5 rounded-full border ${on ? "bg-green border-green text-white" : "border-line"}`}>
                {on && <Check size={13} />}
              </span>
              <h3 className="text-[18px] pr-8">{p.name}</h3>
              <p className="text-[13px] text-muted mt-1 mb-4">{p.note}</p>
              {p.discountPercent > 0 && (
                <span className="inline-block mb-3 px-2 py-0.5 rounded-full bg-green/10 text-green-dark text-[12px] font-semibold">
                  {p.discountPercent}% rebate: save {inr(Math.round((total * p.discountPercent) / 100))}
                </span>
              )}
              <ul className="text-[13px] space-y-1.5">
                {p.schedule.map((s) => (
                  <li key={s.label} className="flex justify-between gap-3">
                    <span>{s.label}</span>
                    <span className="font-semibold">{s.percent}%</span>
                  </li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>
    </>
  );
}

const rmName = (a: Applicant, team: Team) => team.rms.find((r) => String(r.id) === a.rmId)?.name ?? "";
const partnerName = (a: Applicant, team: Team) => {
  const p = a.via === "partner" ? team.partners.find((x) => String(x.id) === a.partnerId) : undefined;
  return p ? [p.name, p.firm].filter(Boolean).join(", ") : "";
};
const leadNote = (unitId: string, a: Applicant, team: Team) =>
  [`Started booking ${unitId}`, partnerName(a, team) && `via ${partnerName(a, team)}`, rmName(a, team) && `RM ${rmName(a, team)}`]
    .filter(Boolean)
    .join(" · ");

function DetailsStep({
  applicant,
  setApplicant,
  errors,
  setErrors,
  verified,
  setVerified,
  team,
}: {
  applicant: Applicant;
  setApplicant: (a: Applicant) => void;
  errors: Errors;
  setErrors: (e: Errors) => void;
  verified: Verified;
  setVerified: (v: Verified) => void;
  team: Team;
}) {
  const field = (key: keyof Applicant, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, wide = false) => (
    <label className={wide ? "md:col-span-2" : ""}>
      <span className="label">{label}</span>
      <input
        className={`field ${errors[key] ? "!border-[#b23b3b]" : ""}`}
        value={applicant[key]}
        onChange={(e) => setApplicant({ ...applicant, [key]: e.target.value })}
        {...props}
      />
      {errors[key] && <span className="text-[12px] text-[#b23b3b]">{errors[key]}</span>}
    </label>
  );
  const select = (key: "partnerId" | "rmId", label: string, first: string, options: { id: number; label: string }[]) => (
    <label>
      <span className="label">{label}</span>
      <select
        className={`field ${errors[key] ? "!border-[#b23b3b]" : ""}`}
        value={applicant[key]}
        onChange={(e) => setApplicant({ ...applicant, [key]: e.target.value })}
      >
        <option value="">{first}</option>
        {options.map((o) => (
          <option key={o.id} value={String(o.id)}>
            {o.label}
          </option>
        ))}
      </select>
      {errors[key] && <span className="text-[12px] text-[#b23b3b]">{errors[key]}</span>}
    </label>
  );

  return (
    <>
      <StepTitle sub="These details appear on your booking receipt and are saved on this system only.">Applicant details</StepTitle>
      <div className="grid md:grid-cols-2 gap-5">
        {field("name", "Full name *", { autoComplete: "name", placeholder: "As on PAN card" })}
        <MobileOtp applicant={applicant} setApplicant={setApplicant} errors={errors} setErrors={setErrors} verified={verified} setVerified={setVerified} />
        {field("email", "Email *", { type: "email", autoComplete: "email", placeholder: "you@example.com" })}
        {field("pan", "PAN (optional)", { maxLength: 10, placeholder: "ABCDE1234F", style: { textTransform: "uppercase" } })}
        {field("address", "Address *", { autoComplete: "street-address" }, true)}
        {field("city", "City *", { autoComplete: "address-level2" })}
        {field("coApplicant", "Co-applicant name (optional)")}
      </div>

      <h3 className="text-[17px] uppercase mt-10 mb-1">Sales contact</h3>
      <p className="text-[13px] text-muted mb-5">Who is helping you with this booking.</p>
      <span className="label">Booking through *</span>
      <div className="grid grid-cols-2 gap-3 mb-5 max-w-[460px]">
        {(
          [
            ["direct", "Directly with Trident"],
            ["partner", "A channel partner (broker)"],
          ] as const
        ).map(([id, text]) => {
          const on = applicant.via === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              onClick={() => setApplicant({ ...applicant, via: id, partnerId: id === "direct" ? "" : applicant.partnerId })}
              className={`px-4 py-3 text-left text-[13.5px] border rounded-[6px] transition-colors ${on ? "border-navy bg-navy/[0.04] font-semibold" : "border-line hover:border-navy/50"}`}
            >
              {text}
            </button>
          );
        })}
      </div>
      <div className="grid md:grid-cols-2 gap-5">
        {applicant.via === "partner" &&
          (team.partners.length ? (
            select(
              "partnerId",
              "Channel partner *",
              "Select your channel partner",
              team.partners.map((p) => ({ id: p.id, label: [p.name, p.firm].filter(Boolean).join(", ") })),
            )
          ) : (
            <p className="text-[13px] text-muted self-end">No channel partners are listed yet. Please book directly or contact our sales team.</p>
          ))}
        {select(
          "rmId",
          "Relationship manager (optional)",
          team.rms.length ? "Not assigned yet" : "None listed yet",
          team.rms.map((r) => ({ id: r.id, label: r.name })),
        )}
      </div>
    </>
  );
}

/** Mobile number with a one-time code: Send OTP → enter the code → Verified. */
function MobileOtp({
  applicant,
  setApplicant,
  errors,
  setErrors,
  verified,
  setVerified,
}: {
  applicant: Applicant;
  setApplicant: (a: Applicant) => void;
  errors: Errors;
  setErrors: (e: Errors) => void;
  verified: Verified;
  setVerified: (v: Verified) => void;
}) {
  const [sentTo, setSentTo] = useState("");
  const [code, setCode] = useState("");
  const [demoCode, setDemoCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  const phone = applicant.phone;
  const isVerified = verified?.phone === phone;
  const sent = !!sentTo && sentTo === phone; // a code is out for the number now in the box
  const valid = /^[6-9]\d{9}$/.test(phone);
  const error = errors.phone || errors.otp;

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const send = async () => {
    setBusy(true);
    const { ok, data } = await post("/api/otp/send", { phone });
    setBusy(false);
    if (!ok) {
      setWait(data.wait ?? 0);
      return setErrors({ ...errors, otp: data.error ?? "The code could not be sent. Try again." });
    }
    setSentTo(phone);
    setCode("");
    setDemoCode(data.demoCode ?? "");
    setWait(30);
    setErrors({ ...errors, phone: undefined, otp: undefined });
  };

  const verify = async (value: string) => {
    setBusy(true);
    const { ok, data } = await post("/api/otp/verify", { phone, code: value });
    setBusy(false);
    if (!ok) return setErrors({ ...errors, otp: data.error ?? "That code is not right." });
    setVerified({ phone, proof: data.proof });
    setSentTo("");
    setDemoCode("");
    setErrors({ ...errors, phone: undefined, otp: undefined });
  };

  return (
    <div>
      <label htmlFor="mobile" className="label">
        Mobile number *
      </label>
      <div className="flex gap-2">
        <input
          id="mobile"
          className={`field flex-1 ${error ? "!border-[#b23b3b]" : isVerified ? "!border-green" : ""}`}
          value={phone}
          inputMode="numeric"
          maxLength={10}
          autoComplete="tel-national"
          placeholder="10-digit number"
          onChange={(e) => setApplicant({ ...applicant, phone: e.target.value.replace(/\D/g, "") })}
        />
        {isVerified ? (
          <span className="flex items-center gap-1.5 px-3 text-[13px] font-semibold text-green-dark whitespace-nowrap">
            <BadgeCheck size={18} /> Verified
          </span>
        ) : (
          <button type="button" className="btn !px-4 !text-[12.5px] whitespace-nowrap" disabled={!valid || busy || (wait > 0 && sent)} onClick={send}>
            {busy && !sentTo ? <Loader2 size={14} className="animate-spin" /> : null}
            {sent ? (wait > 0 ? `Resend in ${wait}s` : "Resend OTP") : "Send OTP"}
          </button>
        )}
      </div>

      {!isVerified && sent && (
        <div className="mt-3 p-3 bg-mist rounded-[4px]">
          <p className="text-[12.5px] text-muted mb-2">Enter the 6-digit code sent to +91 {phone}.</p>
          <div className="flex gap-2">
            <input
              className="field flex-1 tracking-[0.4em] text-center font-semibold"
              value={code}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="······"
              aria-label="OTP"
              autoFocus
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "").slice(0, 6);
                setCode(v);
                if (v.length === 6) verify(v);
              }}
            />
            <button type="button" className="btn btn-solid !px-4 !text-[12.5px]" disabled={code.length !== 6 || busy} onClick={() => verify(code)}>
              {busy ? <Loader2 size={14} className="animate-spin" /> : "Verify"}
            </button>
          </div>
          {demoCode && (
            <p className="mt-2 text-[12px] text-[#9a6b00]">
              Demo: no SMS is sent. Your code is <b className="tracking-[0.15em]">{demoCode}</b>
            </p>
          )}
        </div>
      )}
      {error && <span className="text-[12px] text-[#b23b3b]">{error}</span>}
    </div>
  );
}

function ReviewStep({
  unit,
  applicant,
  team,
  plan,
  agreed,
  setAgreed,
}: {
  unit: Unit;
  applicant: Applicant;
  team: Team;
  plan: PaymentPlan;
  agreed: boolean;
  setAgreed: (v: boolean) => void;
}) {
  const tower = TOWERS.find((t) => t.id === unit.tower)!;
  const rows: [string, string][] = [
    ["Unit", `${unit.id}, ${tower.name}, floor ${unit.floor} (${unit.type}, ${unit.area} sq. ft.)`],
    ["Payment plan", plan.name],
    ["Applicant", applicant.name],
    ["Mobile", `+91 ${applicant.phone} (verified)`],
    ["Email", applicant.email],
    ["Address", `${applicant.address}, ${applicant.city}`],
  ];
  if (applicant.pan) rows.push(["PAN", applicant.pan.toUpperCase()]);
  if (applicant.coApplicant) rows.push(["Co-applicant", applicant.coApplicant]);
  rows.push(["Booking through", partnerName(applicant, team) || "Directly with Trident"]);
  if (rmName(applicant, team)) rows.push(["Relationship manager", rmName(applicant, team)]);

  return (
    <>
      <StepTitle sub="Check everything before you pay the token amount.">Review your booking</StepTitle>
      <dl className="text-[14px] mb-8">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[130px_1fr] gap-4 py-3 border-b border-line">
            <dt className="text-[11.5px] uppercase tracking-[0.08em] text-muted pt-0.5">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <label className="flex gap-3 items-start text-[13.5px] cursor-pointer">
        <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1 size-4 accent-[#169e49]" />
        <span>
          I confirm the details above are correct and I accept the terms of the application form, including the cancellation and refund
          policy.
        </span>
      </label>
    </>
  );
}

const methods = [
  { id: "UPI", icon: Smartphone, text: "Pay with any UPI app" },
  { id: "Card", icon: CreditCard, text: "Credit or debit card" },
  { id: "Net banking", icon: Building2, text: "All major banks" },
];

function PaymentStep({ amount, payer, onPaid }: { amount: number; payer: string; onPaid: (method: string) => Promise<string | null> }) {
  const [method, setMethod] = useState("UPI");
  const [state, setState] = useState<"idle" | "processing" | "failed">("idle");
  const [fail, setFail] = useState(false);
  const [error, setError] = useState("");

  // Simulated gateway: no card or bank details are ever collected.
  const pay = () => {
    setState("processing");
    setTimeout(async () => {
      if (fail) {
        setError("The payment did not go through and no money was deducted. The unit is still held for you until the timer runs out, so you can try again.");
        return setState("failed");
      }
      const err = await onPaid(method);
      if (err) {
        setError(err);
        setState("failed");
      }
    }, 2600);
  };

  if (state === "processing")
    return (
      <div className="py-16 text-center">
        <Loader2 size={44} className="mx-auto animate-spin text-navy mb-5" />
        <h2 className="text-[22px] uppercase mb-1">Processing payment</h2>
        <p className="text-muted text-[14px]">Please do not refresh or press back.</p>
      </div>
    );

  return (
    <>
      <StepTitle sub="Demo gateway. No real payment is taken and no card or bank details are asked for.">Pay token amount</StepTitle>
      {state === "failed" && (
        <div className="mb-6 flex gap-3 items-start p-4 border border-[#b23b3b]/40 bg-[#b23b3b]/5 rounded-[4px] text-[13.5px]">
          <TriangleAlert size={18} className="text-[#b23b3b] shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
      <div className="grid sm:grid-cols-3 gap-3 mb-8">
        {methods.map((m) => {
          const on = m.id === method;
          return (
            <button
              key={m.id}
              onClick={() => setMethod(m.id)}
              aria-pressed={on}
              className={`p-5 text-left border rounded-[6px] transition-all duration-300 ${on ? "border-navy bg-navy/[0.04] shadow-lift" : "border-line hover:border-navy/50"}`}
            >
              <m.icon size={26} strokeWidth={1.3} className={on ? "text-green" : "text-navy"} />
              <h3 className="text-[17px] mt-3">{m.id}</h3>
              <p className="text-[12.5px] text-muted">{m.text}</p>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 p-5 bg-mist rounded-[6px]">
        <div>
          <p className="text-[11.5px] uppercase tracking-[0.1em] text-muted">Token amount to pay now</p>
          <p className="font-display text-[30px] text-navy leading-tight">{inr(amount)}</p>
          <p className="text-[12.5px] text-muted">Received in the name of {payer}. The unit is booked as soon as this is paid.</p>
        </div>
        <button className="btn btn-green !px-8 !py-3" onClick={pay}>
          <Lock size={15} /> Pay {inr(amount)}
        </button>
      </div>

      <label className="mt-5 flex gap-2 items-center text-[12.5px] text-muted cursor-pointer">
        <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} className="size-3.5" />
        Testing: make this payment fail
      </label>
    </>
  );
}

function Summary({
  unit,
  plan,
  discount,
  payable,
  bookingAmount,
}: {
  unit: Unit;
  plan: PaymentPlan;
  discount: number;
  payable: number;
  bookingAmount: number;
}) {
  const c = costSheet(unit);
  const tower = TOWERS.find((t) => t.id === unit.tower)!;
  return (
    <aside className="lg:sticky lg:top-[96px] bg-white shadow-card rounded-[4px] overflow-hidden">
      <div className="bg-navy-ink text-white px-6 py-5">
        <p className="text-[11px] uppercase tracking-[0.2em] text-white/60">Trident Lake Park · {tower.name}</p>
        <h3 className="text-[26px]">Unit {unit.id}</h3>
        <p className="text-[13px] text-white/70">
          {unit.type} · {unit.area} sq. ft. · Floor {unit.floor} · {unit.view} facing
        </p>
      </div>
      <div className="p-6 text-[13.5px] space-y-2.5">
        <div className="flex justify-between">
          <span className="text-[#555]">Total price</span>
          <span className="font-semibold">{inr(c.total)}</span>
        </div>
        <AnimatePresence>
          {discount > 0 && (
            <motion.div
              className="flex justify-between text-green-dark overflow-hidden"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
            >
              <span>Down-payment rebate</span>
              <span className="font-semibold">− {inr(discount)}</span>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="flex justify-between border-t border-line pt-3">
          <span className="text-[#555]">Net payable</span>
          <span className="font-display text-[20px] text-navy">{inr(payable)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#555]">Plan</span>
          <span className="text-right max-w-[190px]">{plan.name}</span>
        </div>
        <div className="mt-4 p-4 bg-green/10 rounded-[4px] flex justify-between items-center">
          <span className="uppercase text-[11.5px] tracking-[0.08em] text-green-dark">Token now</span>
          <span className="font-display text-[22px] text-green-dark">{inr(bookingAmount)}</span>
        </div>
      </div>
    </aside>
  );
}
