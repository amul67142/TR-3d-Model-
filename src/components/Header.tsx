"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Mail, Menu, Phone, X } from "lucide-react";
import { project } from "@/lib/project";

const nav = [
  { href: "/#overview", label: "Overview" },
  { href: "/#highlights", label: "Highlights" },
  { href: "/#location", label: "Location" },
  { href: "/#gallery", label: "Gallery" },
  { href: "/#faq", label: "FAQs" },
  { href: "/inventory", label: "Inventory" },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div className="bg-navy-ink text-white/80 text-[11px] tracking-[0.08em] text-center py-1.5 px-4">
        DEMO BUILD &nbsp;·&nbsp; Sample inventory and prices &nbsp;·&nbsp; Payments are simulated, no money is charged
      </div>
      <header
        className={`sticky top-0 z-40 bg-white transition-shadow duration-300 ${
          scrolled ? "shadow-[0_6px_24px_-12px_rgba(13,31,63,0.35)]" : "border-b border-line"
        }`}
      >
        <div className="mx-auto max-w-[1280px] px-4 md:px-6 flex items-center justify-between gap-6">
          <Link href="/" className="shrink-0 py-2" aria-label="Trident Realty home">
            <Image
              src="/trident/logo.png"
              alt="Trident Realty"
              width={114}
              height={78}
              priority
              className={`w-auto transition-all duration-300 ${scrolled ? "h-[46px]" : "h-[62px]"}`}
            />
          </Link>

          <div className="hidden lg:flex flex-col items-end">
            <div
              className={`flex items-center gap-5 text-[12px] uppercase overflow-hidden transition-all duration-300 ${
                scrolled ? "max-h-0 opacity-0" : "max-h-12 opacity-100 pt-3"
              }`}
            >
              <Link href="/inventory" className="btn btn-solid !py-1.5 !px-4 !text-[12px]">
                Book Online
              </Link>
              <a href={`tel:${project.phone.replace(/\s/g, "")}`} className="flex items-center gap-2 hover:text-green">
                <Phone size={14} /> {project.phone}
              </a>
              <a href={`mailto:${project.email}`} className="flex items-center gap-2 hover:text-green lowercase">
                <Mail size={14} /> {project.email}
              </a>
            </div>
            <nav className="flex items-center gap-7 py-3">
              {nav.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className="group relative text-[13.5px] font-medium uppercase tracking-[0.03em] text-ink hover:text-navy"
                >
                  {n.label}
                  <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-green transition-transform duration-300 group-hover:scale-x-100" />
                </Link>
              ))}
              {scrolled && (
                <Link href="/inventory" className="btn btn-solid !py-1.5 !px-4 !text-[12px]">
                  Book Online
                </Link>
              )}
            </nav>
          </div>

          <button className="lg:hidden p-2 text-navy" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 bg-navy-ink/60 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.nav
              className="absolute right-0 top-0 h-full w-[78%] max-w-[320px] bg-white p-6 flex flex-col gap-1"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <button className="self-end p-2 text-navy" onClick={() => setOpen(false)} aria-label="Close menu">
                <X />
              </button>
              {nav.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  onClick={() => setOpen(false)}
                  className="py-3 border-b border-line uppercase text-[14px] font-medium"
                >
                  {n.label}
                </Link>
              ))}
              <Link href="/inventory" onClick={() => setOpen(false)} className="btn btn-solid mt-6">
                Book Online
              </Link>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
