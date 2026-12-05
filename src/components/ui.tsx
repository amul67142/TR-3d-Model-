"use client";

import { motion, useInView, useMotionValue, useTransform, animate } from "motion/react";
import { useEffect, useRef } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{ duration: 0.8, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

// Trident's section heading: Optima caps with a green rule ending in two dots.
export function SectionTitle({
  children,
  light,
  eyebrow,
}: {
  children: React.ReactNode;
  light?: boolean;
  eyebrow?: string;
}) {
  return (
    <div className="text-center mb-10 md:mb-14">
      {eyebrow && (
        <Reveal y={10}>
          <p className={`text-[12px] tracking-[0.32em] uppercase mb-3 ${light ? "text-white/70" : "text-green"}`}>
            {eyebrow}
          </p>
        </Reveal>
      )}
      <Reveal>
        <h2 className={`text-[28px] md:text-[36px] uppercase tracking-[0.03em] ${light ? "text-white" : "text-ink"}`}>
          {children}
        </h2>
      </Reveal>
      <motion.div
        className="relative mx-auto mt-5 h-px w-[150px] bg-green"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, delay: 0.15, ease }}
      >
        <span className="absolute -left-[3px] -top-[2px] size-[5px] rounded-full bg-green" />
        <span className="absolute -right-[3px] -top-[2px] size-[5px] rounded-full bg-green" />
      </motion.div>
    </div>
  );
}

export function Counter({
  value,
  prefix = "",
  suffix = "",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const mv = useMotionValue(0);
  const decimals = Number.isInteger(value) ? 0 : 2;
  const text = useTransform(mv, (v) => `${prefix}${v.toFixed(decimals)}${suffix}`);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(mv, value, { duration: 1.6, ease });
    return () => controls.stop();
  }, [inView, mv, value]);

  return <motion.span ref={ref}>{text}</motion.span>;
}
