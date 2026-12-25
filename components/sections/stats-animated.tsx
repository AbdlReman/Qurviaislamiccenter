"use client";

import { useEffect, useRef, useState } from "react";

type StatItem = {
  value: string;
  suffix: string;
  label: string;
  countTo?: number;
  decimals?: number;
  reviewsTo?: number;
};

const SLIDE_PHRASES = [
  "139★ Google Verified Reviews",
  "Flexible class schedules",
  "Male & female Quran teachers",
  "One-on-one live classes",
  "Kids & adults welcome",
  "24/7 across all time zones",
];

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function CountValue({
  active,
  cycle,
  target,
  decimals = 0,
  suffix,
  fallback,
  reducedMotion,
}: {
  active: boolean;
  cycle: number;
  target?: number;
  decimals?: number;
  suffix: string;
  fallback: string;
  reducedMotion: boolean;
}) {
  const [display, setDisplay] = useState(fallback);

  useEffect(() => {
    if (target == null || reducedMotion) {
      setDisplay(fallback);
      return;
    }
    if (!active) {
      setDisplay(decimals > 0 ? "0.0" : "1");
      return;
    }

    const duration = Math.min(2200, 900 + target * 6);
    const started = performance.now();
    const from = decimals > 0 ? 0 : 1;

    const tick = () => {
      const progress = Math.min(1, (performance.now() - started) / duration);
      const eased = easeOutCubic(progress);
      const current = from + (target - from) * eased;
      setDisplay(decimals > 0 ? current.toFixed(decimals) : String(Math.round(current)));
      if (progress >= 1) {
        setDisplay(decimals > 0 ? target.toFixed(decimals) : String(target));
        window.clearInterval(timer);
      }
    };

    setDisplay(decimals > 0 ? "0.0" : "1");
    const timer = window.setInterval(tick, 32);
    tick();
    return () => window.clearInterval(timer);
  }, [active, cycle, decimals, fallback, reducedMotion, target]);

  return (
    <span className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

function ReviewsLabel({
  active,
  cycle,
  to,
  reducedMotion,
}: {
  active: boolean;
  cycle: number;
  to: number;
  reducedMotion: boolean;
}) {
  const [count, setCount] = useState(to);

  useEffect(() => {
    if (reducedMotion) {
      setCount(to);
      return;
    }
    if (!active) {
      setCount(1);
      return;
    }

    const duration = 1600;
    const started = performance.now();
    const tick = () => {
      const progress = Math.min(1, (performance.now() - started) / duration);
      setCount(Math.round(1 + (to - 1) * easeOutCubic(progress)));
      if (progress >= 1) {
        setCount(to);
        window.clearInterval(timer);
      }
    };
    setCount(1);
    const timer = window.setInterval(tick, 32);
    tick();
    return () => window.clearInterval(timer);
  }, [active, cycle, reducedMotion, to]);

  return (
    <>
      <span className="tabular-nums">{count}</span>★ Google Verified Reviews
    </>
  );
}

export function AnimatedHomeStats({
  heading,
  intro,
  items,
}: {
  heading: string;
  intro: string;
  items: StatItem[];
}) {
  const rootRef = useRef<HTMLElement | null>(null);
  const [active, setActive] = useState(false);
  const [cycle, setCycle] = useState(0);
  const [slide, setSlide] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;

    const checkVisible = () => {
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight || 0;
      const visible = rect.top < vh * 0.88 && rect.bottom > vh * 0.12;
      if (visible) setActive(true);
    };

    checkVisible();
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setActive(true);
      },
      { threshold: [0.12, 0.25, 0.4] },
    );
    observer.observe(node);
    window.addEventListener("scroll", checkVisible, { passive: true });
    window.addEventListener("resize", checkVisible);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", checkVisible);
      window.removeEventListener("resize", checkVisible);
    };
  }, []);

  useEffect(() => {
    if (!active || reducedMotion) return;
    const timer = window.setInterval(() => {
      setCycle((current) => current + 1);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [active, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setSlide((current) => (current + 1) % SLIDE_PHRASES.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const track = [...SLIDE_PHRASES, ...SLIDE_PHRASES];

  return (
    <section ref={rootRef} className="border-y border-sand bg-white/70 py-16 md:py-20">
      <div className="mx-auto max-w-[1200px] px-4 lg:px-6">
        <div className="mb-10 max-w-2xl">
          <h2 className="font-[family-name:var(--font-display)] text-3xl tracking-tight text-ink md:text-4xl">
            {heading}
          </h2>
          <span className="mt-4 block h-px w-12 bg-moss/50" />
        </div>
        <p className="-mt-4 mb-8 max-w-2xl leading-7 text-ink/70">{intro}</p>

        <div className="ilm-stats-slide relative mb-10 overflow-hidden rounded-sm border border-sand bg-mist/80 py-3">
          <div
            className={`flex w-max gap-8 whitespace-nowrap px-4 text-sm tracking-[0.08em] text-pine uppercase ${
              reducedMotion ? "" : "ilm-stats-marquee"
            }`}
            aria-live="polite"
          >
            {track.map((phrase, index) => (
              <span
                key={`${phrase}-${index}`}
                className={`inline-flex items-center gap-8 ${
                  index % SLIDE_PHRASES.length === slide ? "font-semibold text-pine" : "text-ink/55"
                }`}
              >
                <span aria-hidden className="text-moss">
                  ◆
                </span>
                {phrase}
              </span>
            ))}
          </div>
          <p className="sr-only">{SLIDE_PHRASES[slide]}</p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, index) => (
            <article
              key={item.label}
              className={`text-center sm:text-left ${active && !reducedMotion ? "ilm-stats-card-in" : ""}`}
              style={active && !reducedMotion ? { animationDelay: `${index * 0.12}s` } : undefined}
            >
              <p className="font-[family-name:var(--font-display)] text-5xl tracking-tight text-pine">
                <CountValue
                  active={active}
                  cycle={cycle}
                  target={item.countTo}
                  decimals={item.decimals}
                  suffix={item.suffix}
                  fallback={item.value}
                  reducedMotion={reducedMotion}
                />
              </p>
              <p className="mt-2 text-xs tracking-[0.14em] text-ink/55 uppercase">
                {item.reviewsTo != null ? (
                  <ReviewsLabel
                    active={active}
                    cycle={cycle}
                    to={item.reviewsTo}
                    reducedMotion={reducedMotion}
                  />
                ) : (
                  item.label
                )}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
