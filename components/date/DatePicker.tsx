"use client";

import { useEffect, useMemo, useRef, useState } from "react";

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function formatYYYYMMDD(d: Date) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function formatPretty(d: Date) {
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function endOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0);
}

function addMonths(d: Date, delta: number) {
  return new Date(d.getFullYear(), d.getMonth() + delta, 1);
}

function clampToMidnight(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
}

export default function DatePicker({
  value,
  onChange,
}: {
  value: Date;
  onChange: (d: Date) => void;
}) {
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(value));

  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setViewMonth(startOfMonth(value));
  }, [value]);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  const grid = useMemo(() => {
    const first = startOfMonth(viewMonth);
    const last = endOfMonth(viewMonth);

    const firstWeekday = first.getDay();

    const daysInMonth = last.getDate();
    const cells: Array<Date | null> = [];

    for (let i = 0; i < firstWeekday; i++) cells.push(null);

    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(new Date(viewMonth.getFullYear(), viewMonth.getMonth(), day));
    }

    while (cells.length % 7 !== 0) cells.push(null);

    return cells;
  }, [viewMonth]);

  const today = new Date();

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((s) => !s)}
        className="rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-sm font-semibold hover:bg-white/15 transition"
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        {formatPretty(value)}
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-[340px] rounded-2xl border border-white/10 bg-[#0b0f1a]/90 backdrop-blur-xl shadow-2xl overflow-hidden z-50"
          role="dialog"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <button
              onClick={() => setViewMonth((m) => addMonths(m, -1))}
              className="h-9 w-9 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition"
              aria-label="Previous month"
            >
              ←
            </button>

            <div className="text-sm font-semibold">
              {viewMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </div>

            <button
              onClick={() => setViewMonth((m) => addMonths(m, 1))}
              className="h-9 w-9 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition"
              aria-label="Next month"
            >
              →
            </button>
          </div>

          {/* Week days */}
          <div className="grid grid-cols-7 gap-1 px-4 py-3 text-[11px] text-white/55">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="text-center">
                {d}
              </div>
            ))}
          </div>

          {/* Days */}
          <div className="grid grid-cols-7 gap-1 px-4 pb-4">
            {grid.map((d, idx) => {
              if (!d) return <div key={idx} className="h-10" />;

              const isToday = sameDay(d, today);
              const isSelected = sameDay(d, value);

              return (
                <button
                  key={formatYYYYMMDD(d)}
                  onClick={() => {
                    onChange(clampToMidnight(d));
                    setOpen(false);
                  }}
                  className={[
                    "h-10 rounded-xl text-sm border transition",
                    isSelected
                      ? "bg-white/15 border-white/25"
                      : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/15",
                    isToday && !isSelected ? "ring-1 ring-white/20" : "",
                  ].join(" ")}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>

          {/* Footer actions */}
          <div className="px-4 py-3 border-t border-white/10 flex items-center justify-between">
            <button
              onClick={() => {
                onChange(clampToMidnight(new Date()));
                setOpen(false);
              }}
              className="text-xs rounded-xl bg-white/5 border border-white/10 px-3 py-2 hover:bg-white/10 transition"
            >
              Today
            </button>

            {/* Optional: quick input */}
            <input
              type="date"
              value={formatYYYYMMDD(value)}
              onChange={(e) => {
                const next = new Date(e.target.value);
                if (!isNaN(next.getTime())) onChange(clampToMidnight(next));
              }}
              className="text-xs rounded-xl bg-black/30 border border-white/10 px-3 py-2 outline-none focus:border-white/20"
            />
          </div>
        </div>
      )}
    </div>
  );
}
