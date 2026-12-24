"use client";

import { useEffect, useRef, useState } from "react";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Fades and lifts its content in when it scrolls into view. */
export function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || calm()) return;
    // Hidden only once script runs, so content never depends on JavaScript.
    el.classList.add("reveal-wait");
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      el.classList.remove("reveal-wait");
      seen.disconnect();
    }, { threshold: 0.1 });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

/** Tilts in 3D toward the pointer. */
export function Tilt({ children, className = "", max = 10 }: { children: React.ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  function move(event: React.PointerEvent) {
    const el = ref.current;
    if (!el || event.pointerType !== "mouse" || calm()) return;
    const box = el.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${-y * max}deg) rotateY(${x * max}deg) translateZ(8px)`;
  }
  return (
    <div ref={ref} onPointerMove={move} onPointerLeave={() => ref.current && (ref.current.style.transform = "")} className={`tilt ${className}`}>
      {children}
    </div>
  );
}

export function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [value, setValue] = useState(to);
  useEffect(() => {
    if (calm()) return;
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / 1400);
      setValue(Math.round(to * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [to]);
  return <>{value}{suffix}</>;
}
