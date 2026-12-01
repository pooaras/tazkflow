import { DateFilterOption, TaskFilters, TaskItem } from "../types/task";

export function formatTaskDate(isoString?: string | null, includeTime = true): string {
  if (!isoString) return "-";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "-";

  const datePart = date.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  if (!includeTime) return datePart;

  const timePart = date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return `${datePart}, ${timePart}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getDateRangeForOption(option: DateFilterOption): {
  startDate: string | null;
  endDate: string | null;
} {
  const now = new Date();
  const toYMD = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  if (option === "today") {
    const today = toYMD(now);
    return { startDate: today, endDate: today };
  }

  if (option === "this_week") {
    const start = new Date(now);
    start.setDate(now.getDate() - now.getDay());
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return { startDate: toYMD(start), endDate: toYMD(end) };
  }

  if (option === "this_month") {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return { startDate: toYMD(start), endDate: toYMD(end) };
  }

  if (option === "last_month") {
    const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const end = new Date(now.getFullYear(), now.getMonth(), 0);
    return { startDate: toYMD(start), endDate: toYMD(end) };
  }

  return { startDate: null, endDate: null };
}

export function filterTasks(tasks: TaskItem[], filters: TaskFilters): TaskItem[] {
  return tasks.filter((task) => {
    if (filters.search.trim()) {
      const q = filters.search.toLowerCase().trim();
      const matchesSearch =
        task.id.toLowerCase().includes(q) ||
        task.title.toLowerCase().includes(q) ||
        task.description.toLowerCase().includes(q) ||
        task.category.toLowerCase().includes(q) ||
        (task.assignee?.name.toLowerCase().includes(q) ?? false) ||
        task.reporter.name.toLowerCase().includes(q);
      if (!matchesSearch) return false;
    }

    if (filters.category !== "All" && task.category !== filters.category) {
      return false;
    }

    if (filters.status !== "All" && task.status !== filters.status) {
      return false;
    }

    if (filters.priority !== "All" && task.priority !== filters.priority) {
      return false;
    }

    if (filters.assigneeId === "Unassigned" && task.assignee !== null) {
      return false;
    } else if (
      filters.assigneeId !== "All" &&
      filters.assigneeId !== "Unassigned" &&
      task.assignee?.id !== filters.assigneeId
    ) {
      return false;
    }

    if (filters.dateOption !== "all" && (filters.startDate || filters.endDate)) {
      const created = new Date(task.createdAt);
      const y = created.getFullYear();
      const m = String(created.getMonth() + 1).padStart(2, "0");
      const d = String(created.getDate()).padStart(2, "0");
      const createdYMD = `${y}-${m}-${d}`;

      if (filters.startDate && createdYMD < filters.startDate) return false;
      if (filters.endDate && createdYMD > filters.endDate) return false;
    }

    return true;
  });
}
