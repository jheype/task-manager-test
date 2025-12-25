"use client";

import type { Category, Task } from "@/lib/types";
import { asDate, formatHHMM } from "@/lib/time";

function hexToRgba(hex: string, alpha: number) {
  const v = hex.replace("#", "");
  const r = parseInt(v.slice(0, 2), 16);
  const g = parseInt(v.slice(2, 4), 16);
  const b = parseInt(v.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default function TaskCard({
  task,
  category,
  onClick,
}: {
  task: Task;
  category: Category;
  onClick: () => void;
}) {
  const start = asDate(task.start);
  const end = asDate(task.end);
  const now = new Date();

  const startsInMin = (start.getTime() - now.getTime()) / 60000;
  const isActive = now.getTime() >= start.getTime() && now.getTime() <= end.getTime();
  const isStartingSoon = startsInMin >= 0 && startsInMin <= 45;
  const isNear = isActive || isStartingSoon;

  const nearRing = "ring-2 ring-rose-300/70";
  const nearGlow =
    "shadow-[0_0_0_1px_rgba(251,113,133,0.22),0_0_26px_rgba(251,113,133,0.35)]";

  const railGlow = `
    0 0 10px ${hexToRgba(category.colorHex, 0.45)},
    0 0 22px ${hexToRgba(category.colorHex, 0.32)},
    0 0 42px ${hexToRgba(category.colorHex, 0.20)}
  `;

  return (
    <button
      onClick={onClick}
      className={[
        "group relative w-sm text-left rounded-2xl border border-white/10",
        isNear ? `${nearRing} ${nearGlow}` : "ring-0",
        "bg-gradient-to-br from-[#1b1f2a]/90 via-[#141824]/95 to-[#0e111b]",
        "shadow-[0_20px_60px_rgba(0,0,0,0.55)]",
        "backdrop-blur-xl",
        "hover:border-white/20 transition",
        "overflow-hidden",
      ].join(" ")}
    >
      {/* subtle top highlight */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(1200px_circle_at_20%_-10%,rgba(255,255,255,0.16),transparent_40%)]" />

      {/* railglow */}
      <div
        className="absolute left-0 top-1/2 -translate-y-1/2 h-20 w-[4px] rounded-full"
        style={{
          background: category.colorHex,
          boxShadow: railGlow,
        }}
      />

      {/* content */}
      <div className="relative p-4 pl-8">
        <div className="text-sm font-semibold text-white/95 leading-snug">
          {task.title}
        </div>

        <div className="mt-1 text-xs text-white/60">
          {formatHHMM(start)} – {formatHHMM(end)}
        </div>

        {/* Divider stripe */}
        <div className="mt-3 h-px w-full bg-white/10" />

        {/* Bottom row: badge + progress */}
        <div className="mt-3 flex items-center justify-between gap-3">
          {/* Category badge */}
          <span
            className="inline-flex items-center rounded-lg border px-2.5 py-1 text-[11px] font-semibold tracking-wide"
            style={{
              background: hexToRgba(category.colorHex, 0.14),
              borderColor: hexToRgba(category.colorHex, 0.25),
              color: hexToRgba(category.colorHex, 0.92),
            }}
          >
            {category.name}
          </span>

          {/* Progress pill */}
          <span className="text-[11px] text-white/55 bg-white/5 border border-white/10 rounded-lg px-2 py-1">
            {task.progress}%
          </span>
        </div>
      </div>
    </button>
  );
}
