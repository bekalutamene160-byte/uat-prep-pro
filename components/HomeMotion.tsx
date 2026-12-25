"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A network of points that drifts and reaches toward the pointer. Pauses when off screen. */
export function NeuralField() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || calm()) return;
    let width = 0, height = 0, frame = 0, visible = true;
    let points: { x: number; y: number; dx: number; dy: number }[] = [];
    const pointer = { x: -999, y: -999 };

    const resize = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      points = Array.from({ length: Math.min(80, Math.floor(width / 16)) }, () => ({ x: Math.random() * width, y: Math.random() * height, dx: (Math.random() - 0.5) * 0.35, dy: (Math.random() - 0.5) * 0.35 }));
    };
    const line = (ax: number, ay: number, bx: number, by: number, reach: number, color: string) => {
      const gap = Math.hypot(ax - bx, ay - by);
      if (gap > reach) return;
      ctx.strokeStyle = `rgba(${color},${(1 - gap / reach) * 0.45})`;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    };
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      points.forEach((p, i) => {
        p.x += p.dx;
        p.y += p.dy;
        if (p.x < 0 || p.x > width) p.dx *= -1;
        if (p.y < 0 || p.y > height) p.dy *= -1;
        ctx.fillStyle = "rgba(196,181,253,.7)";
        ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
        for (let j = i + 1; j < points.length; j++) line(p.x, p.y, points[j].x, points[j].y, 110, "139,92,246");
        line(p.x, p.y, pointer.x, pointer.y, 180, "96,165,250");
      });
      frame = visible ? requestAnimationFrame(draw) : 0;
    };
    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = e.clientX - box.left;
      pointer.y = e.clientY - box.top;
    };
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) draw();
    });
    resize();
    watch.observe(canvas);
    draw();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
    };
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 -z-10 h-full w-full" />;
}

/** Thin reading-progress bar and a soft light that follows the mouse. */
export function ScrollAndGlow() {
  const bar = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const scroll = () => {
      const room = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${room > 0 ? window.scrollY / room : 0})`;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !glow.current) return;
      glow.current.style.opacity = "1";
      glow.current.style.transform = `translate(${e.clientX - 250}px, ${e.clientY - 250}px)`;
    };
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("pointermove", move);
    };
  }, []);
  return (
    <>
      <div ref={bar} aria-hidden className="fixed left-0 top-0 z-[60] h-1 w-full origin-left scale-x-0 bg-gradient-to-r from-purple-500 via-fuchsia-500 to-blue-500" />
      <div ref={glow} aria-hidden className="pointer-events-none fixed left-0 top-0 -z-10 h-[500px] w-[500px] rounded-full opacity-0 [background:radial-gradient(circle,rgba(139,92,246,.18),transparent_65%)]" />
    </>
  );
}

const SCRIPT = [
  { from: "student", text: "Why is my answer wrong?" },
  { from: "tutor", text: "You treated correlation as cause. The argument only holds if nothing else explains both facts." },
  { from: "student", text: "Give me a similar question." },
  { from: "tutor", text: "Students who sleep more score higher. What must be true to say sleep causes it?" },
];

/** A looping, clearly labelled example of the per-question chat. */
export function ChatDemo() {
  const [typed, setTyped] = useState<number | null>(null);
  useEffect(() => {
    if (calm()) return;
    const total = SCRIPT.reduce((n, m) => n + m.text.length, 0);
    let count = 0;
    const timer = setInterval(() => {
      count = count > total + 90 ? 0 : count + 1;
      setTyped(Math.min(count, total));
    }, 35);
    return () => clearInterval(timer);
  }, []);
  // Null (no script, or reduced motion) shows the whole conversation.
  const shown = SCRIPT.map((m, i) => (typed === null ? m.text : m.text.slice(0, Math.max(0, typed - SCRIPT.slice(0, i).reduce((n, p) => n + p.text.length, 0)))));
  return (
    <div className="rounded-3xl border border-purple-500/40 bg-slate-950/80 p-5 shadow-2xl shadow-purple-900/40">
      <div className="flex justify-between text-xs font-bold text-slate-400"><span>AI tutor chat · Premium</span><span className="rounded bg-slate-800 px-2 py-0.5">Example</span></div>
      <div className="mt-4 flex h-72 flex-col justify-end gap-2 overflow-hidden">
        {SCRIPT.map((m, i) => shown[i] && (
          <p key={i} className={`rounded-2xl px-4 py-2.5 text-sm ${m.from === "student" ? "ml-10 bg-purple-600 text-white" : "mr-10 bg-slate-800 text-slate-100"}`}>{shown[i]}</p>
        ))}
      </div>
    </div>
  );
}

type Subject = { id: string; track: string; name: string; count: number };

/** A 3D ring of subjects that turns by itself and can be dragged, swiped or stepped. */
export function SubjectOrbit({ subjects }: { subjects: Subject[] }) {
  const ring = useRef<HTMLDivElement>(null);
  const spin = useRef({ angle: 0, speed: 0, dragging: false, last: 0, moved: 0, hover: false });
  const step = 360 / subjects.length;

  useEffect(() => {
    const still = calm();
    let frame = 0;
    const tick = () => {
      const s = spin.current;
      if (!s.dragging) {
        s.angle += s.speed + (still || s.hover ? 0 : 0.12);
        s.speed *= 0.94;
      }
      if (ring.current) ring.current.style.transform = `translateZ(calc(-1 * var(--orbit-radius))) rotateX(-8deg) rotateY(${s.angle}deg)`;
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, []);

  const release = () => { spin.current.dragging = false; };

  return (
    <div>
      <div
        className="orbit-stage relative mx-auto h-72 w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
        onPointerDown={(e) => Object.assign(spin.current, { dragging: true, last: e.clientX, moved: 0, speed: 0 })}
        onPointerMove={(e) => {
          const s = spin.current;
          if (!s.dragging) return;
          const delta = e.clientX - s.last;
          s.last = e.clientX;
          s.moved += Math.abs(delta);
          s.angle += delta * 0.35;
          s.speed = delta * 0.35;
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onPointerLeave={() => { release(); spin.current.hover = false; }}
        onPointerEnter={(e) => { spin.current.hover = e.pointerType === "mouse"; }}
      >
        <div ref={ring} className="orbit-ring absolute left-1/2 top-1/2">
          {subjects.map((s, i) => (
            <Link
              key={s.id}
              href={`/exams?track=${s.track}&subject=${s.id}`}
              draggable={false}
              onClick={(e) => spin.current.moved > 8 && e.preventDefault()}
              className="orbit-card flex flex-col items-center justify-center rounded-3xl border border-purple-500/50 bg-slate-900/90 text-center shadow-xl shadow-purple-900/40 hover:border-fuchsia-400"
              style={{ transform: `rotateY(${i * step}deg) translateZ(var(--orbit-radius))` }}
            >
              <span className="text-3xl font-black text-white">{s.count}</span>
              <span className="mt-1 px-2 text-xs font-bold text-slate-300">{s.name}</span>
              <span className="mt-2 text-[10px] font-black uppercase tracking-wider text-purple-400">{s.track}</span>
            </Link>
          ))}
        </div>
      </div>
      <div className="relative z-10 mt-6 flex justify-center gap-3">
        {[["Turn left", step, "←"], ["Turn right", -step, "→"]].map(([label, turn, arrow]) => (
          <button key={label} aria-label={String(label)} onClick={() => { spin.current.speed = Number(turn) * 0.064; }} className="h-11 w-11 rounded-full border border-slate-700 text-slate-200 hover:border-purple-500">{arrow}</button>
        ))}
      </div>
    </div>
  );
}
