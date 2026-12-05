"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import {
  ArrowRight,
  Cctv,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  GraduationCap,
  Hospital,
  MapPin,
  MousePointerClick,
  Plus,
  School,
  ShoppingBag,
  Stethoscope,
  TrainFront,
  X,
  Zap,
  FileCheck2,
  Building2,
  Waves,
  Trees,
  Trophy,
  Layers,
  type LucideIcon,
} from "lucide-react";
import { project } from "@/lib/project";
import { inr } from "@/lib/inventory";
import { useInventory } from "@/lib/useInventory";
import { Counter, Reveal, SectionTitle } from "./ui";

const icons: Record<string, LucideIcon> = {
  Cctv,
  Stethoscope,
  GraduationCap,
  Zap,
  Hospital,
  TrainFront,
  ShoppingBag,
  School,
  Building2,
  Waves,
  Trees,
  Trophy,
  Layers,
};

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const words = project.name.split(" ");

  return (
    <section ref={ref} className="relative h-[calc(100svh-120px)] min-h-[520px] max-h-[860px] overflow-hidden bg-navy-ink">
      <motion.div style={{ y }} className="absolute inset-0">
        <Image
          src="/lakepark/hero-day.jpg"
          alt="The four towers of Trident Lake Park by day, with the lake and the landscaped podium"
          fill
          priority
          sizes="100vw"
          className="object-cover kenburns"
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-navy-ink/90 via-navy-ink/25 to-navy-ink/30" />

      <motion.div
        style={{ opacity: fade }}
        className="relative h-full mx-auto max-w-[1280px] px-4 md:px-6 flex flex-col justify-end pb-14 md:pb-20 text-white"
      >
        <motion.p
          className="text-[12px] md:text-[13px] tracking-[0.36em] uppercase text-white/80 mb-4"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease }}
        >
          {project.tagline} · {project.city}
        </motion.p>
        <h1 className="font-bold uppercase text-[44px] leading-[1.05] md:text-[84px] tracking-[0.02em]">
          {words.map((w, i) => (
            <span key={w} className="inline-block overflow-hidden mr-[0.25em] align-bottom">
              <motion.span
                className="inline-block"
                initial={{ y: "110%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1, delay: 0.35 + i * 0.12, ease }}
              >
                {w}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.div
          className="mt-8 flex flex-wrap gap-3"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9, ease }}
        >
          <Link href="/inventory" className="btn btn-green">
            Choose your home <ArrowRight size={16} />
          </Link>
          <a href="#overview" className="btn btn-light">
            Explore the township
          </a>
        </motion.div>
      </motion.div>

      <motion.a
        href="#overview"
        aria-label="Scroll to overview"
        className="absolute bottom-5 left-1/2 -translate-x-1/2 text-white/70"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <ChevronDown />
      </motion.a>
    </section>
  );
}

export function Stats() {
  return (
    <section className="bg-navy text-white">
      <div className="mx-auto max-w-[1280px] px-4 md:px-6 grid grid-cols-2 md:grid-cols-4 divide-x divide-white/15">
        {project.stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08} className="py-7 md:py-9 text-center">
            <div className="font-display text-[30px] md:text-[42px] leading-none">
              <Counter value={s.value} prefix={s.prefix} suffix={s.suffix} />
            </div>
            <div className="mt-2 text-[11px] md:text-[12px] uppercase tracking-[0.22em] text-white/70">{s.label}</div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Overview() {
  const tabs = ["Amenities", "RERA Number", "Status"] as const;
  const [tab, setTab] = useState<(typeof tabs)[number]>("Amenities");

  return (
    <section id="overview" className="py-16 md:py-24">
      <div className="mx-auto max-w-[1280px] px-4 md:px-6">
        <SectionTitle eyebrow="Trident Realty">Overview</SectionTitle>
        <div className="grid gap-10 lg:grid-cols-2 items-start">
          <div>
            <Reveal>
              <p className="text-[15.5px] leading-[1.9]">{project.overview}</p>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="mt-8 flex gap-5 items-start p-6 shadow-card rounded-[3px]">
                <span className="grid place-items-center size-12 rounded-full bg-green/10 text-green shrink-0">
                  <MapPin />
                </span>
                <p className="text-[15px]">
                  {project.address.map((l) => (
                    <span key={l} className="block">
                      {l}
                    </span>
                  ))}
                </p>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.15}>
            <div className="border border-line p-6 md:p-8 min-h-[380px]">
              <div className="flex justify-center gap-5 md:gap-8 mb-8">
                {tabs.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className={`relative font-display uppercase text-[15px] md:text-[17px] pb-1.5 transition-colors ${
                      tab === t ? "text-ink" : "text-muted hover:text-navy"
                    }`}
                  >
                    {t}
                    {tab === t && <motion.span layoutId="tab-line" className="absolute left-0 -bottom-px h-px w-full bg-ink" />}
                  </button>
                ))}
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3 }}
                >
                  {tab === "Amenities" && (
                    <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-7">
                      {project.amenities.map((a) => {
                        const Icon = a.lucide ? icons[a.lucide] : null;
                        return (
                          <li key={a.label} className="group text-center text-[13.5px]">
                            <span className="grid place-items-center h-12 mb-2 transition-transform duration-300 group-hover:-translate-y-1">
                              {a.icon ? (
                                <Image src={a.icon} alt="" width={48} height={48} className="h-11 w-auto mix-blend-multiply" />
                              ) : (
                                Icon && <Icon size={38} strokeWidth={1} className="text-[#555]" />
                              )}
                            </span>
                            {a.label}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  {tab === "RERA Number" && (
                    <div className="flex flex-col sm:flex-row gap-6 items-start">
                      <Image
                        src="/trident/rera-qr.jpg"
                        alt="RERA QR code"
                        width={120}
                        height={120}
                        className="border border-line"
                      />
                      <dl className="text-[14px] space-y-3">
                        <div>
                          <dt className="label">Project</dt>
                          <dd>{project.rera.project}</dd>
                        </div>
                        <div>
                          <dt className="label">HRERA Registration No.</dt>
                          <dd>{project.rera.number}</dd>
                        </div>
                        <div>
                          <dt className="label">Developer</dt>
                          <dd>{project.rera.developer}</dd>
                        </div>
                      </dl>
                    </div>
                  )}
                  {tab === "Status" && <p className="text-[15px] text-center py-10">{project.status}</p>}
                </motion.div>
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Highlights() {
  const track = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => track.current?.scrollBy({ left: dir * 320, behavior: "smooth" });

  return (
    <section id="highlights" className="pattern-bg py-16 md:py-24">
      <div className="mx-auto max-w-[1280px] px-4 md:px-6">
        <SectionTitle>Key Highlights</SectionTitle>
        <div className="relative">
          <div
            ref={track}
            className="flex gap-6 overflow-x-auto snap-x snap-mandatory pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {project.highlights.map((h, i) => (
              <Reveal key={h.label} delay={i * 0.06} className="snap-start shrink-0 w-[260px] md:w-[300px]">
                <div className="group text-center">
                  <div className="bg-white rounded-[6px] p-3 transition-all duration-500 group-hover:-translate-y-2 group-hover:shadow-lift">
                    <div className="grid place-items-center h-[110px] border border-line rounded-[4px]">
                      {h.lucide ? (
                        (() => {
                          const Icon = icons[h.lucide!];
                          return <Icon size={44} strokeWidth={1} className="text-navy transition-transform duration-500 group-hover:scale-125" />;
                        })()
                      ) : (
                        <Image
                          src={h.icon ?? ""}
                          alt=""
                          width={49}
                          height={49}
                          className="transition-transform duration-500 group-hover:scale-125"
                        />
                      )}
                    </div>
                  </div>
                  <p className="mt-5 px-4 text-[15px]">{h.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <button
            onClick={() => scroll(-1)}
            aria-label="Previous highlights"
            className="hidden md:grid absolute -left-4 top-[50px] size-10 place-items-center rounded-full bg-white shadow-card hover:bg-navy hover:text-white transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={() => scroll(1)}
            aria-label="Next highlights"
            className="hidden md:grid absolute -right-4 top-[50px] size-10 place-items-center rounded-full bg-white shadow-card hover:bg-navy hover:text-white transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}

export function BookingBand() {
  const { units, bookingAmount, ready } = useInventory(30000);
  const available = units.filter((u) => u.status === "available").length;
  const steps = [
    { icon: MousePointerClick, title: "Pick your home", text: "Browse each tower floor by floor and filter by type and budget." },
    { icon: FileCheck2, title: "Review & apply", text: "See the full cost sheet, choose a payment plan and fill your details." },
    { icon: CreditCard, title: "Pay & confirm", text: "Pay the token amount online and your unit is booked instantly." },
  ];

  return (
    <section className="relative overflow-hidden bg-navy-ink text-white py-16 md:py-24">
      <Image src="/lakepark/dusk.jpg" alt="" fill sizes="100vw" className="object-cover opacity-25" />
      <div className="relative mx-auto max-w-[1280px] px-4 md:px-6">
        <SectionTitle light eyebrow="Now open online">
          Book your home in three steps
        </SectionTitle>
        <div className="grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.12}>
              <div className="h-full border border-white/15 bg-white/[0.04] backdrop-blur-sm p-7 rounded-[6px] transition-colors duration-300 hover:border-green">
                <div className="flex items-center justify-between mb-6">
                  <s.icon size={30} strokeWidth={1.2} className="text-green" />
                  <span className="font-display text-[40px] leading-none text-white/15">0{i + 1}</span>
                </div>
                <h3 className="text-[21px] uppercase mb-2">{s.title}</h3>
                <p className="text-[14px] text-white/70">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.2} className="mt-12 flex flex-col items-center gap-4">
          <Link href="/inventory" className="btn btn-green !px-8 !py-3">
            View available inventory <ArrowRight size={16} />
          </Link>
          <p className="text-[13px] text-white/60 h-5">{ready && `${available} of ${units.length} units available · token amount ${inr(bookingAmount)}`}</p>
        </Reveal>
      </div>
    </section>
  );
}

export function Location() {
  return (
    <section id="location" className="py-16 md:py-24">
      <div className="mx-auto max-w-[1280px] px-4 md:px-6">
        <SectionTitle>Location Advantages</SectionTitle>
        <Reveal>
          <div className="grid lg:grid-cols-2 border border-line">
            <div className="grid sm:grid-cols-2 gap-x-6 gap-y-8 p-6 md:p-8 max-h-[460px] overflow-y-auto">
              {project.location.map((g) => {
                const Icon = icons[g.lucide];
                return (
                  <div key={g.group}>
                    <div className="flex items-center gap-3 mb-3">
                      <Icon size={30} strokeWidth={1} className="text-navy" />
                      <h3 className="text-[17px] uppercase">{g.group}</h3>
                    </div>
                    <ul className="text-[13.5px] space-y-1.5">
                      {g.items.map((it) => {
                        const [place, time] = it.split(" - ");
                        return (
                          <li key={it} className="flex justify-between gap-3 border-b border-dashed border-line pb-1.5">
                            <span>{place}</span>
                            <span className="text-green font-semibold whitespace-nowrap">{time}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
            {project.location.length ? null : (
              <p className="p-6 md:p-8 text-[15px]">Location details will be added once the address is confirmed.</p>
            )}
            <div className="relative min-h-[320px] lg:border-l-4 lg:border-navy">
              <Image src="/lakepark/arrival.jpg" alt="Arrival court of Trident Lake Park" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Gallery() {
  const [open, setOpen] = useState<number | null>(null);
  const g = project.gallery;

  return (
    <section id="gallery" className="pattern-bg py-16 md:py-24">
      <div className="mx-auto max-w-[1280px] px-4 md:px-6">
        <SectionTitle>Gallery</SectionTitle>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
          {g.map((img, i) => (
            <Reveal key={img.src} delay={(i % 3) * 0.08} className={i === 0 ? "col-span-2 md:row-span-2" : ""}>
              <button
                onClick={() => setOpen(i)}
                className="group relative block w-full h-full min-h-[160px] md:min-h-[230px] overflow-hidden"
                aria-label={`Open image: ${img.alt}`}
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 66vw"
                  className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
                />
                <span className="absolute inset-0 bg-navy-ink/0 group-hover:bg-navy-ink/35 transition-colors duration-500" />
                <span className="absolute left-4 bottom-3 text-white font-display uppercase text-[14px] tracking-[0.06em] opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">
                  {img.alt}
                </span>
              </button>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-10 text-center">
          <Link href="/inventory" className="btn bg-white">
            Book your home online <ChevronRight size={16} />
          </Link>
        </Reveal>
      </div>

      <AnimatePresence>
        {open !== null && (
          <motion.div
            className="fixed inset-0 z-50 bg-navy-ink/95 grid place-items-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
          >
            <button className="absolute top-5 right-5 text-white" aria-label="Close gallery">
              <X size={30} />
            </button>
            <button
              className="absolute left-3 md:left-8 text-white p-2"
              aria-label="Previous image"
              onClick={(e) => {
                e.stopPropagation();
                setOpen((open + g.length - 1) % g.length);
              }}
            >
              <ChevronLeft size={34} />
            </button>
            <motion.div
              key={open}
              className="relative w-full max-w-[1100px] aspect-[16/10.5]"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease }}
            >
              <Image src={g[open].src} alt={g[open].alt} fill sizes="100vw" className="object-contain" />
            </motion.div>
            <button
              className="absolute right-3 md:right-8 text-white p-2"
              aria-label="Next image"
              onClick={(e) => {
                e.stopPropagation();
                setOpen((open + 1) % g.length);
              }}
            >
              <ChevronRight size={34} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="py-16 md:py-24">
      <div className="mx-auto max-w-[1280px] px-4 md:px-6">
        <SectionTitle>Frequently Asked Questions</SectionTitle>
        <div className="grid md:grid-cols-2 gap-x-5 gap-y-4 items-start">
          {project.faqs.map((f, i) => (
            <Reveal key={f.q} delay={(i % 2) * 0.06}>
              <div className={`border transition-colors ${open === i ? "border-navy" : "border-line"}`}>
                <button
                  onClick={() => setOpen(open === i ? null : i)}
                  aria-expanded={open === i}
                  className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left uppercase text-[13.5px] font-medium"
                >
                  {f.q}
                  <motion.span animate={{ rotate: open === i ? 45 : 0 }} className="shrink-0">
                    <Plus size={18} />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {open === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease }}
                      className="overflow-hidden"
                    >
                      <p className="px-6 pb-5 text-[14px] text-[#555]">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
