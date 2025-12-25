"use client";

import type { AppData, Category, Task } from "@/lib/types";
import { loadAppData, saveAppData, seedIfEmpty } from "@/lib/storage";
import { asDate, clamp, minutesFromDate, minutesFromHHMM } from "@/lib/time";
import { useEffect, useMemo, useState } from "react";
import TaskCard from "./TaskCard";
import TaskModal from "./TaskModal";
import DatePicker from "@/components/date/DatePicker";

const START_HHMM = "07:00";
const END_HHMM = "23:00";
const PX_PER_MIN = 2.6;

function clampToMidnight(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
}

function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function addDays(d: Date, delta: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + delta);
  return clampToMidnight(x);
}

export default function TimelineBoard() {
  const [data, setData] = useState<AppData>({ categories: [], tasks: [] });

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);

  const [selectedDate, setSelectedDate] = useState<Date>(() => clampToMidnight(new Date()));

  useEffect(() => {
    const loaded = loadAppData();
    const initial = loaded ?? seedIfEmpty();
    setData(initial);
    saveAppData(initial);
  }, []);

  useEffect(() => {
    saveAppData(data);
  }, [data]);

  const startMin = minutesFromHHMM(START_HHMM);
  const endMin = minutesFromHHMM(END_HHMM);
  const totalMin = endMin - startMin;
  const heightPx = totalMin * PX_PER_MIN;

  const dayTasks = useMemo(() => {
    return data.tasks
      .filter((t) => sameDay(asDate(t.start), selectedDate))
      .sort((a, b) => asDate(a.start).getTime() - asDate(b.start).getTime());
  }, [data.tasks, selectedDate]);

  function upsertTask(task: Task) {
    setData((prev) => {
      const exists = prev.tasks.some((t) => t.id === task.id);
      return {
        ...prev,
        tasks: exists ? prev.tasks.map((t) => (t.id === task.id ? task : t)) : [task, ...prev.tasks],
      };
    });
  }

  function deleteTask(id: string) {
    setData((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== id) }));
  }

  function createCategory(c: Category) {
    setData((prev) => ({ ...prev, categories: [c, ...prev.categories] }));
  }

  function updateCategory(c: Category) {
    setData((prev) => ({
      ...prev,
      categories: prev.categories.map((x) => (x.id === c.id ? c : x)),
    }));
  }

  function deleteCategory(id: string) {
    setData((prev) => {
      const remaining = prev.categories.filter((c) => c.id !== id);
      const fallback = remaining[0]?.id;

      const tasks = prev.tasks.map((t) => {
        if (t.categoryId !== id) return t;
        if (!fallback) return t;
        return { ...t, categoryId: fallback };
      });

      return { categories: remaining, tasks };
    });
  }

  function quickCreate() {
    const now = new Date();

    const base = new Date(selectedDate);
    const roundedMin = Math.round(minutesFromDate(now) / 15) * 15;

    base.setHours(0, 0, 0, 0);
    base.setMinutes(roundedMin);

    if (!sameDay(selectedDate, clampToMidnight(new Date()))) {
      base.setHours(10, 0, 0, 0);
    }

    const end = new Date(base.getTime() + 60 * 60 * 1000);
    const firstCategory = data.categories[0]?.id ?? crypto.randomUUID();

    setEditing({
      id: crypto.randomUUID(),
      title: "",
      description: "",
      start: base.toISOString(),
      end: end.toISOString(),
      progress: 0,
      categoryId: firstCategory,
    });
    setOpen(true);
  }

  return (
    <div className="min-h-screen w-full bg-[#070A12] text-white">
      {/* Top bar */}
      <div className="sticky top-0 z-20 border-b border-white/10 bg-[#070A12]/70 backdrop-blur-xl">
        <div className="mx-auto w-full max-w-[1400px] px-6 py-4 flex items-center justify-between">
          <div>
            <div className="text-lg font-semibold">Task Manager</div>
            <div className="text-xs text-white/60">Browse tasks by date</div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedDate((d) => addDays(d, -1))}
              className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition"
              aria-label="Previous day"
            >
              ←
            </button>

            <DatePicker value={selectedDate} onChange={setSelectedDate} />

            <button
              onClick={() => setSelectedDate((d) => addDays(d, 1))}
              className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition"
              aria-label="Next day"
            >
              →
            </button>

            <button
              onClick={quickCreate}
              className="rounded-xl bg-white/10 border border-white/15 px-4 py-2 text-sm font-semibold hover:bg-white/15 transition"
            >
              + New task
            </button>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="mx-auto w-full max-w-[1400px] px-6 py-6">
        <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl overflow-hidden">
          <div className="px-6 py-4 flex items-center justify-between text-xs text-white/60 border-b border-white/10">
            <div>{START_HHMM}</div>
            <div className="text-white/40">
              {selectedDate.toLocaleDateString("en-US", { weekday: "long", day: "2-digit", month: "short", year: "numeric" })}
            </div>
            <div>{END_HHMM}</div>
          </div>

          <div className="relative h-[calc(100vh-170px)] overflow-auto">
            <div className="relative" style={{ height: heightPx }}>
              <div className="pointer-events-none absolute inset-y-0 left-1/2 w-[2px] glow-line opacity-90" />

              {/* hour grid */}
              <div className="pointer-events-none absolute inset-0">
                {Array.from({ length: (endMin - startMin) / 60 + 1 }).map((_, i) => {
                  const top = i * 60 * PX_PER_MIN;
                  const hour = String(Number(START_HHMM.split(":")[0]) + i).padStart(2, "0");
                  return (
                    <div key={i} className="absolute left-0 right-0" style={{ top }}>
                      <div className="flex items-center gap-3 px-6">
                        <div className="text-[11px] text-white/35 w-12">{hour}:00</div>
                        <div className="h-px flex-1 bg-white/5" />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* cards */}
              <div className="relative">
                {dayTasks.map((t, idx) => {
                  const s = asDate(t.start);
                  const e = asDate(t.end);

                  const topMin = clamp(minutesFromDate(s) - startMin, 0, totalMin);
                  const endOffsetMin = clamp(minutesFromDate(e) - startMin, 0, totalMin);
                  const durMin = Math.max(30, endOffsetMin - topMin);

                  const side = idx % 2 === 0 ? "left" : "right";
                  const colClass = side === "left" ? "left-[6%] w-[42%]" : "left-[52%] w-[42%]";

                  const category = data.categories.find((c) => c.id === t.categoryId) ?? data.categories[0];
                  if (!category) return null;

                  return (
                    <div
                      key={t.id}
                      className={`absolute ${colClass}`}
                      style={{
                        top: topMin * PX_PER_MIN,
                        height: durMin * PX_PER_MIN,
                      }}
                    >
                      <TaskCard
                        task={t}
                        category={category}
                        onClick={() => {
                          setEditing(t);
                          setOpen(true);
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <TaskModal
        open={open}
        initialTask={editing}
        data={data}
        onClose={() => {
          setOpen(false);
          setEditing(null);
        }}
        onSaveTask={upsertTask}
        onDeleteTask={deleteTask}
        onCreateCategory={createCategory}
        onUpdateCategory={updateCategory}
        onDeleteCategory={deleteCategory}
      />
    </div>
  );
}
