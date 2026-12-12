import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ScenarioCard from '../scenarios/ScenarioCard';

export default function ScenarioPerspectiveSlider({
  scenarios = [],
  onSelectScenario
}) {
  const items = scenarios.slice(0, 9);
  const [active, setActive] = useState(() => Math.floor(items.length / 2));
  const stageRef = useRef(null);
  const posRef = useRef(active);
  const targetRef = useRef(active);
  const cardsRef = useRef([]);

  useEffect(() => {
    if (items.length > 0 && active >= items.length) {
      setActive(Math.floor(items.length / 2));
    }
  }, [items.length, active]);

  useEffect(() => {
    targetRef.current = active;
  }, [active]);

  useEffect(() => {
    if (items.length === 0) return undefined;
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;

    const loop = () => {
      posRef.current += (targetRef.current - posRef.current) * (reduce ? 1 : 0.1);
      const stageW = stageRef.current?.clientWidth ?? 960;
      const w = Math.min(310, stageW * 0.46);

      cardsRef.current.forEach((el, i) => {
        if (!el) return;
        const d = i - posRef.current;
        const a = Math.min(Math.abs(d), 3);
        const rotateY = Math.max(-1, Math.min(1, -d)) * Math.min(a, 1.4) * 36;
        el.style.transform = `translate3d(${d * w * 0.78}px, 0, ${-a * 110}px) rotateY(${rotateY}deg) scale(${1 - a * 0.04})`;
        el.style.opacity = String(1 - Math.min(a / 3.4, 0.85));
        el.style.zIndex = String(100 - Math.round(a * 10));
      });

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [items.length]);

  const clamp = (n) => Math.max(0, Math.min(items.length - 1, n));

  if (items.length === 0) return null;

  return (
    <section
      id="scenarios"
      aria-roledescription="carousel"
      aria-label="Chủ đề giao tiếp thực tế"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') setActive((a) => clamp(a + 1));
        if (e.key === 'ArrowLeft') setActive((a) => clamp(a - 1));
      }}
      className="relative w-full overflow-hidden border-t border-gray-100 dark:border-gray-800 py-8 lg:py-8 outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:ring-inset"
    >
      <div className="max-w-6xl mx-auto px-5 text-center">
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-900 dark:text-white">
          Chủ đề giao tiếp thực tế
        </h2>
      </div>

      {/* 3D Perspective Stage */}
      <div
        ref={stageRef}
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse') return;
          const r = e.currentTarget.getBoundingClientRect();
          const ratio = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
          setActive(clamp(Math.round(ratio * (items.length - 1))));
        }}
        className="relative mx-auto mt-10 h-[315px] sm:h-[330px] w-full max-w-5xl [perspective:1400px] [transform-style:preserve-3d]"
      >
        {items.map((scenario, i) => {
          const isActive = i === active;
          return (
            <div
              key={scenario._id || scenario.slug || scenario.title}
              ref={(el) => {
                cardsRef.current[i] = el;
              }}
              aria-current={isActive}
              className="absolute left-1/2 top-2 w-[min(19rem,76vw)] -ml-[min(9.5rem,38vw)] will-change-transform"
            >
              <div
                className={`rounded-3xl transition-shadow duration-300 ${
                  isActive
                    ? 'ring-2 ring-emerald-500/50 shadow-2xl shadow-emerald-950/15 dark:shadow-black/50'
                    : ''
                }`}
              >
                <ScenarioCard
                  scenario={scenario}
                  onSelect={(sc) => {
                    if (isActive) {
                      onSelectScenario?.(sc);
                    } else {
                      setActive(i);
                    }
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Nút điều hướng trái / phải & chỉ số thẻ */}
      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          aria-label="Tình huống trước"
          onClick={() => setActive((a) => clamp(a - 1))}
          disabled={active === 0}
          className="grid w-10 h-10 place-items-center rounded-full border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 outline-none transition-[background-color,transform,opacity] focus-visible:ring-2 focus-visible:ring-emerald-500 active:scale-90 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <p
          className="w-16 text-center text-sm font-bold tabular-nums text-gray-500 dark:text-gray-400"
          aria-live="polite"
        >
          {active + 1} / {items.length}
        </p>

        <button
          type="button"
          aria-label="Tình huống tiếp theo"
          onClick={() => setActive((a) => clamp(a + 1))}
          disabled={active === items.length - 1}
          className="grid w-10 h-10 place-items-center rounded-full border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 outline-none transition-[background-color,transform,opacity] focus-visible:ring-2 focus-visible:ring-emerald-500 active:scale-90 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
