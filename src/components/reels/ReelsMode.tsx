"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import classNames from "classnames";
// @ts-ignore
import styles from "./ReelsMode.module.scss";
import { reels, type Reel } from "@/app/resources/reels";
import { resume } from "@/app/resources/content";
import { ReelVisual } from "./ReelVisual";

type LauncherProps = {
  label?: string;
  className?: string;
};

// Header button + the full-screen reels overlay it opens.
export function ReelsLauncher({ label = "wanna scroll it instead?", className }: LauncherProps) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus();
  }, []);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={classNames(styles.launcher, className)}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
      >
        <span className={styles.launcherInner}>{label}</span>
      </button>
      {open && createPortal(<ReelsOverlay onClose={close} />, document.body)}
    </>
  );
}

function ReelsOverlay({ onClose }: { onClose: () => void }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState(0);
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [burst, setBurst] = useState<string | null>(null);
  const total = reels.length + 1; // + end card

  // Lock page scroll and move focus into the dialog.
  useEffect(() => {
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      root.style.overflow = prev;
    };
  }, []);

  // Track which reel is on screen.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { root: scroller, threshold: 0.6 },
    );
    for (const el of Array.from(scroller.children)) io.observe(el);
    return () => io.disconnect();
  }, []);

  const goTo = useCallback((i: number) => {
    const scroller = scrollerRef.current;
    const target = scroller?.children[Math.max(0, Math.min(total - 1, i))] as HTMLElement | undefined;
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [total]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (["ArrowDown", "PageDown", "j"].includes(e.key)) {
        e.preventDefault();
        goTo(active + 1);
      } else if (["ArrowUp", "PageUp", "k"].includes(e.key)) {
        e.preventDefault();
        goTo(active - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, goTo, onClose]);

  const toggleLike = (id: string, forceOn = false) => {
    setLiked((prev) => {
      const next = new Set(prev);
      if (forceOn || !next.has(id)) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const onDoubleTap = (id: string) => {
    toggleLike(id, true);
    setBurst(id);
    window.setTimeout(() => setBurst((b) => (b === id ? null : b)), 700);
  };

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="Work timeline, reels view">
      <div className={styles.topbar}>
        <div className={styles.progress} aria-hidden="true">
          {reels.map((r, i) => (
            <span key={r.id} className={classNames(styles.segment, i <= active && styles.segmentOn)} />
          ))}
        </div>
        <div className={styles.topRow}>
          <span className={styles.counter} aria-live="polite">
            {active < reels.length ? `${active + 1} / ${reels.length}` : "fin"}
          </span>
          <button ref={closeRef} type="button" className={styles.iconButton} onClick={onClose} aria-label="Close reels">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>

      <div ref={scrollerRef} className={styles.scroller}>
        {reels.map((reel, i) => (
          <ReelCard
            key={reel.id}
            reel={reel}
            index={i}
            active={active === i}
            liked={liked.has(reel.id)}
            burst={burst === reel.id}
            onLike={() => toggleLike(reel.id)}
            onDoubleTap={() => onDoubleTap(reel.id)}
            onNavigate={onClose}
          />
        ))}

        <section className={styles.slide} data-index={reels.length} aria-label="End of timeline">
          <div className={classNames(styles.frame, styles.endFrame)}>
            <p className={styles.endKicker}>you&apos;re all caught up</p>
            <h2 className={styles.endTitle}>That&apos;s the timeline so far.</h2>
            <div className={styles.endActions}>
              <button type="button" className={styles.pill} onClick={() => goTo(0)}>
                ↺ watch again
              </button>
              {resume.display && (
                <a className={styles.pill} href={resume.path} target="_blank" rel="noopener noreferrer">
                  resume (PDF)
                </a>
              )}
              <button type="button" className={styles.pillGhost} onClick={onClose}>
                back to the site
              </button>
            </div>
          </div>
        </section>
      </div>

      <div className={styles.sideNav}>
        <button type="button" className={styles.iconButton} onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Previous reel">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d="M6 15l6-6 6 6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
          </svg>
        </button>
        <button type="button" className={styles.iconButton} onClick={() => goTo(active + 1)} disabled={active === total - 1} aria-label="Next reel">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {active === 0 && (
        <div className={styles.hint} aria-hidden="true">
          <span>swipe up</span>
          <span className={styles.hintArrow}>↑</span>
        </div>
      )}
    </div>
  );
}

type CardProps = {
  reel: Reel;
  index: number;
  active: boolean;
  liked: boolean;
  burst: boolean;
  onLike: () => void;
  onDoubleTap: () => void;
  onNavigate: () => void;
};

function ReelCard({ reel, index, active, liked, burst, onLike, onDoubleTap, onNavigate }: CardProps) {
  const frameStyle = { "--h1": reel.hue[0], "--h2": reel.hue[1] } as CSSProperties;

  return (
    <section className={styles.slide} data-index={index} aria-label={`${reel.company}, ${reel.timeframe}`}>
      <div className={classNames(styles.frame, active && styles.frameActive)} style={frameStyle} onDoubleClick={onDoubleTap}>
        <ReelVisual kind={reel.visual} hue={reel.hue} active={active} />
        <div className={styles.shade} aria-hidden="true" />

        {burst && (
          <span className={styles.burst} aria-hidden="true">
            ♥
          </span>
        )}

        <div className={styles.caption}>
          <div className={styles.meta}>
            <span className={styles.chip}>{reel.timeframe}</span>
            {reel.location && <span className={styles.metaText}>{reel.location}</span>}
          </div>
          <h2 className={styles.company}>{reel.company}</h2>
          <p className={styles.role}>{reel.role}</p>
          <p className={styles.hook}>{reel.hook}</p>
          <ul className={styles.stats}>
            {reel.stats.map((s) => (
              <li key={s.label} className={styles.stat}>
                <strong>{s.value}</strong>
                <span>{s.label}</span>
              </li>
            ))}
          </ul>
          <p className={styles.tags}>{reel.tags.map((t) => `#${t.replace(/\s+/g, "")}`).join("  ")}</p>
        </div>

        <div className={styles.rail}>
          <button
            type="button"
            className={classNames(styles.railButton, liked && styles.liked)}
            onClick={onLike}
            aria-pressed={liked}
            aria-label={liked ? "Unlike" : "Like"}
          >
            <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
              <path
                d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"
                fill={liked ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
            <span>{liked ? "liked" : "like"}</span>
          </button>
          {reel.href && (
            <a className={styles.railButton} href={reel.href} onClick={onNavigate} aria-label={`Read more about ${reel.company}`}>
              <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
                <path d="M7 17L17 7M9 7h8v8" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>details</span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
