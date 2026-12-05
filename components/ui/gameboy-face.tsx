"use client";

import { useEffect, useId, useRef, useState, type ReactElement } from "react";

const COLS = 16;
const ROWS = 12;

type FaceState = {
  lookX: -1 | 0 | 1;
  lookY: -1 | 0 | 1;
  blinking: boolean;
  happy: boolean;
};

function litCells({ lookX, lookY, blinking, happy }: FaceState) {
  const lit = new Set<string>();
  const on = (c: number, r: number) => lit.add(`${c},${r}`);

  // Eyes: 2x3 blocks that shift with the cursor, or a flat line mid-blink.
  for (const baseCol of [4, 10]) {
    const c = baseCol + lookX;
    if (blinking) {
      on(c, 5 + lookY);
      on(c + 1, 5 + lookY);
    } else {
      for (let r = 3; r <= 5; r++) {
        on(c, r + lookY);
        on(c + 1, r + lookY);
      }
    }
  }

  // Mouth: a flat line, or a smile when hovered.
  if (happy) {
    on(5, 8);
    on(10, 8);
    for (let c = 6; c <= 9; c++) on(c, 9);
  } else {
    for (let c = 6; c <= 9; c++) on(c, 9);
  }

  return lit;
}

export default function GameboyFace() {
  const ref = useRef<HTMLDivElement>(null);
  const glowId = useId();
  const [look, setLook] = useState<{ x: -1 | 0 | 1; y: -1 | 0 | 1 }>({ x: 0, y: 0 });
  const [blinking, setBlinking] = useState(false);
  const [happy, setHappy] = useState(false);

  // Blink on a random schedule, sometimes twice in a row.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      timer = setTimeout(() => {
        setBlinking(true);
        timer = setTimeout(() => {
          setBlinking(false);
          if (Math.random() < 0.25) {
            timer = setTimeout(() => {
              setBlinking(true);
              timer = setTimeout(() => {
                setBlinking(false);
                schedule();
              }, 110);
            }, 140);
          } else {
            schedule();
          }
        }, 120);
      }, 2500 + Math.random() * 3500);
    };
    schedule();
    return () => clearTimeout(timer);
  }, []);

  // Eyes follow the cursor, snapped to the dot grid.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        const x = dx > 60 ? 1 : dx < -60 ? -1 : 0;
        const y = dy > 60 ? 1 : dy < -60 ? -1 : 0;
        setLook((prev) => (prev.x === x && prev.y === y ? prev : { x, y }));
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  const lit = litCells({ lookX: look.x, lookY: look.y, blinking, happy });
  const litDots: ReactElement[] = [];
  const offDots: ReactElement[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const key = `${c},${r}`;
      const dot = <circle key={key} cx={c + 0.5} cy={r + 0.5} r={0.36} />;
      (lit.has(key) ? litDots : offDots).push(dot);
    }
  }

  return (
    <div
      ref={ref}
      onPointerEnter={() => setHappy(true)}
      onPointerLeave={() => setHappy(false)}
      className="relative flex h-[60px] w-[42px] flex-col items-center rounded-[5px_5px_14px_5px] bg-gradient-to-b from-[#d6d3cc] to-[#b9b5ac] p-[4px] shadow-[inset_0_1px_0_rgba(255,255,255,0.7),inset_0_-2px_0_rgba(0,0,0,0.15),0_2px_4px_rgba(0,0,0,0.25)] dark:from-[#3a3a3d] dark:to-[#232325] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12),inset_0_-2px_0_rgba(0,0,0,0.5),0_2px_6px_rgba(0,0,0,0.6)]"
    >
      {/* Screen bezel */}
      <div className="w-full rounded-[3px_3px_8px_3px] bg-[#2b2b30] p-[3px] pb-[5px] shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]">
        <div className="relative flex items-center gap-[2px] pb-[1px]">
          <span className="block h-[2px] w-[2px] rounded-full bg-[#ff3b30] shadow-[0_0_3px_#ff3b30]" />
        </div>
        <svg
          viewBox={`0 0 ${COLS} ${ROWS}`}
          className="block w-full rounded-[1px] bg-[#0b0b0c]"
          aria-hidden="true"
        >
          <defs>
            <filter id={glowId} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="0.35" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <g fill="#262628">{offDots}</g>
          <g fill="#f4f4f0" filter={`url(#${glowId})`}>
            {litDots}
          </g>
        </svg>
      </div>

      {/* Controls */}
      <div className="mt-[5px] flex w-full items-center justify-between px-[1px]">
        {/* D-pad */}
        <div className="relative h-[9px] w-[9px]">
          <span className="absolute left-[3px] top-0 h-[9px] w-[3px] rounded-[1px] bg-[#1c1c1e]" />
          <span className="absolute left-0 top-[3px] h-[3px] w-[9px] rounded-[1px] bg-[#1c1c1e]" />
        </div>
        {/* A / B */}
        <div className="flex -rotate-[25deg] gap-[2px]">
          <span className="block h-[5px] w-[5px] rounded-full bg-[#c22a4f] shadow-[inset_0_-1px_0_rgba(0,0,0,0.35)]" />
          <span className="block h-[5px] w-[5px] -translate-y-[2px] rounded-full bg-[#c22a4f] shadow-[inset_0_-1px_0_rgba(0,0,0,0.35)]" />
        </div>
      </div>

      {/* Speaker grille */}
      <div className="absolute bottom-[4px] right-[5px] flex -rotate-[30deg] gap-[1.5px]">
        {[0, 1, 2].map((i) => (
          <span key={i} className="block h-[5px] w-[1px] rounded-full bg-black/25 dark:bg-black/60" />
        ))}
      </div>
    </div>
  );
}
