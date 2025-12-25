"use client";

import type { AppData, Category, Task } from "@/lib/types";
import { useEffect, useMemo, useState } from "react";

function isoToLocalInput(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  const yyyy = d.getFullYear();
  const mm = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const hh = pad(d.getHours());
  const mi = pad(d.getMinutes());
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
}

function localInputToIso(localValue: string) {
  const d = new Date(localValue);
  return d.toISOString();
}

function hexToRgb(hex: string) {
  const v = hex.replace("#", "");
  const r = parseInt(v.slice(0, 2), 16);
  const g = parseInt(v.slice(2, 4), 16);
  const b = parseInt(v.slice(4, 6), 16);
  return { r, g, b };
}

export default function TaskModal({
  open,
  initialTask,
  data,
  onClose,
  onSaveTask,
  onDeleteTask,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory,
}: {
  open: boolean;
  initialTask: Task | null;
  data: AppData;
  onClose: () => void;
  onSaveTask: (t: Task) => void;
  onDeleteTask: (id: string) => void;
  onCreateCategory: (c: Category) => void;
  onUpdateCategory: (c: Category) => void;
  onDeleteCategory: (id: string) => void;
}) {
  const emptyTask = useMemo<Task>(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), 0, 0);
    const end = new Date(start.getTime() + 60 * 60 * 1000);

    const firstCategory = data.categories[0]?.id ?? crypto.randomUUID();

    return {
      id: crypto.randomUUID(),
      title: "",
      description: "",
      start: start.toISOString(),
      end: end.toISOString(),
      progress: 0,
      categoryId: firstCategory,
    };
  }, [data.categories]);

  const [task, setTask] = useState<Task>(emptyTask);


  useEffect(() => {
    if (!open) return;
    setTask(initialTask ?? emptyTask);
  }, [open, initialTask, emptyTask]);

  const [newCatName, setNewCatName] = useState("");
  const [newCatColor, setNewCatColor] = useState("#F59E0B");

  if (!open) return null;

  const selectedCategory = data.categories.find((c) => c.id === task.categoryId) ?? data.categories[0];
  const rgb = selectedCategory ? hexToRgb(selectedCategory.colorHex) : hexToRgb("#FFFFFF");

  const startLocal = isoToLocalInput(task.start);
  const endLocal = isoToLocalInput(task.end);

  const isEditing = Boolean(initialTask);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />

      <div className="relative w-full max-w-2xl rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl overflow-hidden">
        <div className="p-5 border-b border-white/10 flex items-start justify-between gap-3">
          <div>
            <div className="text-lg font-semibold">{isEditing ? "Edit task" : "New task"}</div>
            <div className="text-xs text-white/60">Horário em datetime-local, categorias com cor.</div>
          </div>

          <div className="flex items-center gap-2">
            {isEditing && (
              <button
                onClick={() => {
                  onDeleteTask(task.id);
                  onClose();
                }}
                className="text-xs rounded-xl bg-red-500/15 border border-red-400/20 px-3 py-2 hover:bg-red-500/25 transition"
              >
                Delete
              </button>
            )}
            <button
              onClick={onClose}
              className="text-xs rounded-xl bg-white/5 border border-white/10 px-3 py-2 hover:bg-white/10 transition"
            >
              Close
            </button>
          </div>
        </div>

        <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Left: Task fields */}
          <div className="space-y-3">
            <div>
              <div className="text-xs text-white/60 mb-1">Title</div>
              <input
                value={task.title}
                onChange={(e) => setTask({ ...task, title: e.target.value })}
                className="w-full rounded-xl bg-black/30 border border-white/10 px-3 py-2 text-sm outline-none focus:border-white/20"
                placeholder="e.g. UI/UX Medical Web site"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-white/60 mb-1">Start</div>
                <input
                  type="datetime-local"
                  value={startLocal}
                  onChange={(e) => setTask({ ...task, start: localInputToIso(e.target.value) })}
                  className="w-full rounded-xl bg-black/30 border border-white/10 px-3 py-2 text-xs outline-none focus:border-white/20"
                />
              </div>

              <div>
                <div className="text-xs text-white/60 mb-1">End</div>
                <input
                  type="datetime-local"
                  value={endLocal}
                  onChange={(e) => setTask({ ...task, end: localInputToIso(e.target.value) })}
                  className="w-full rounded-xl bg-black/30 border border-white/10 px-3 py-2 text-xs outline-none focus:border-white/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-white/60 mb-1">Category</div>
                <select
                  value={task.categoryId}
                  onChange={(e) => setTask({ ...task, categoryId: e.target.value })}
                  className="w-full rounded-xl bg-black/30 border border-white/10 px-3 py-2 text-sm outline-none focus:border-white/20"
                >
                  {data.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="text-xs text-white/60 mb-1">Progress</div>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={task.progress}
                  onChange={(e) => setTask({ ...task, progress: Number(e.target.value) })}
                  className="w-full rounded-xl bg-black/30 border border-white/10 px-3 py-2 text-sm outline-none focus:border-white/20"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  if (!task.title.trim()) return;
                  if (new Date(task.end).getTime() <= new Date(task.start).getTime()) return;
                  onSaveTask(task);
                  onClose();
                }}
                className="rounded-xl bg-white/10 border border-white/15 px-4 py-2 text-sm font-semibold hover:bg-white/15 transition"
              >
                Save task
              </button>
            </div>
          </div>

          {/* Right: Category management */}
          <div className="space-y-3">
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold">Category color</div>
                  <div className="text-xs text-white/60">Use o picker e veja o RGB.</div>
                </div>
                {selectedCategory && (
                  <div
                    className="h-9 w-9 rounded-xl border border-white/10"
                    style={{ background: selectedCategory.colorHex }}
                    title={selectedCategory.colorHex}
                  />
                )}
              </div>

              {selectedCategory && (
                <div className="mt-3 grid grid-cols-2 gap-3 items-end">
                  <div>
                    <div className="text-xs text-white/60 mb-1">Color</div>
                    <input
                      type="color"
                      value={selectedCategory.colorHex}
                      onChange={(e) =>
                        onUpdateCategory({ ...selectedCategory, colorHex: e.target.value })
                      }
                      className="w-full h-10 rounded-xl bg-black/30 border border-white/10"
                    />
                  </div>

                  <div className="text-xs text-white/70">
                    <div>HEX: {selectedCategory.colorHex}</div>
                    <div>RGB: {rgb.r}, {rgb.g}, {rgb.b}</div>
                  </div>

                  <div className="col-span-2 flex justify-end">
                    <button
                      onClick={() => onDeleteCategory(selectedCategory.id)}
                      className="text-xs rounded-xl bg-red-500/10 border border-red-400/20 px-3 py-2 hover:bg-red-500/20 transition"
                    >
                      Delete category
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <div className="text-sm font-semibold">Create category</div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <div className="text-xs text-white/60 mb-1">Name</div>
                  <input
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    className="w-full rounded-xl bg-black/30 border border-white/10 px-3 py-2 text-sm outline-none focus:border-white/20"
                    placeholder="e.g. Design"
                  />
                </div>

                <div>
                  <div className="text-xs text-white/60 mb-1">Color</div>
                  <input
                    type="color"
                    value={newCatColor}
                    onChange={(e) => setNewCatColor(e.target.value)}
                    className="w-full h-10 rounded-xl bg-black/30 border border-white/10"
                  />
                </div>

                <div className="flex items-end justify-end">
                  <button
                    onClick={() => {
                      if (!newCatName.trim()) return;
                      onCreateCategory({
                        id: crypto.randomUUID(),
                        name: newCatName.trim(),
                        colorHex: newCatColor,
                      });
                      setNewCatName("");
                    }}
                    className="rounded-xl bg-white/10 border border-white/15 px-4 py-2 text-sm font-semibold hover:bg-white/15 transition"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>

            <div className="text-[11px] text-white/45">
              Dica: a cor é da categoria. A task só escolhe a categoria.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
