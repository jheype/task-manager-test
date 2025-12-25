import type { AppData, Category, Task } from "./types";

const KEY = "tm:data:v2";

export function loadAppData(): AppData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AppData;
  } catch {
    return null;
  }
}

export function saveAppData(data: AppData) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(data));
}

export function seedIfEmpty(): AppData {
  const now = new Date();
  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);

  const categories: Category[] = [
    { id: crypto.randomUUID(), name: "Web site", colorHex: "#F59E0B" }, 
    { id: crypto.randomUUID(), name: "Dashboard", colorHex: "#8B5CF6" }, 
    { id: crypto.randomUUID(), name: "Meeting", colorHex: "#34D399" }, 
    { id: crypto.randomUUID(), name: "Backend", colorHex: "#38BDF8" }, 
  ];

  const cat = (name: string) => {
    const c = categories.find((x) => x.name === name);
    if (!c) throw new Error("Missing seed category");
    return c.id;
  };

  const task = (t: Omit<Task, "id">): Task => ({
    id: crypto.randomUUID(),
    ...t,
  });

  return {
    categories,
    tasks: [
      task({
        title: "Create payment system",
        categoryId: cat("Dashboard"),
        progress: 56,
        start: new Date(base.getTime() + 10 * 60 * 60 * 1000).toISOString(),
        end: new Date(base.getTime() + 11 * 60 * 60 * 1000 + 30 * 60 * 1000).toISOString(),
      }),
      task({
        title: "UI/UX Medical Web site",
        categoryId: cat("Web site"),
        progress: 72,
        start: new Date(base.getTime() + 12 * 60 * 60 * 1000 + 30 * 60 * 1000).toISOString(),
        end: new Date(base.getTime() + 14 * 60 * 60 * 1000).toISOString(),
      }),
      task({
        title: "Team meeting (Front and Back)",
        categoryId: cat("Meeting"),
        progress: 28,
        start: new Date(base.getTime() + 14 * 60 * 60 * 1000 + 30 * 60 * 1000).toISOString(),
        end: new Date(base.getTime() + 15 * 60 * 60 * 1000 + 15 * 60 * 1000).toISOString(),
      }),
      task({
        title: "Create messenger with multi calls",
        categoryId: cat("Backend"),
        progress: 12,
        start: new Date(base.getTime() + 16 * 60 * 60 * 1000).toISOString(),
        end: new Date(base.getTime() + 17 * 60 * 60 * 1000 + 20 * 60 * 1000).toISOString(),
      }),
    ],
  };
}
