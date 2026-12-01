"use client";

import React from "react";
import { TaskPriority, TaskStatus } from "../../types/task";

export function PriorityBadge({
  priority,
  compact = false,
}: {
  priority: TaskPriority;
  compact?: boolean;
}) {
  const padding = compact ? "px-2.5 py-0.5" : "px-3 py-1";
  const dotSize = compact ? "w-1.5 h-1.5" : "w-2 h-2";

  if (priority === "High") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 ${padding} rounded-lg text-xs font-semibold bg-[#fef2f2] text-[#e11d48]`}
      >
        <span className={`${dotSize} rounded-full bg-[#e11d48] shrink-0`} />
        High
      </span>
    );
  }

  if (priority === "Medium") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 ${padding} rounded-lg text-xs font-semibold bg-[#fff7ed] text-[#c2410c]`}
      >
        <span className={`${dotSize} rounded-full bg-[#ea580c] shrink-0`} />
        Medium
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 ${padding} rounded-lg text-xs font-semibold bg-[#eef4ff] text-[#2563eb]`}
    >
      <span className={`${dotSize} rounded-full bg-[#2563eb] shrink-0`} />
      Low
    </span>
  );
}

export function StatusBadge({ status }: { status: TaskStatus }) {
  switch (status) {
    case "Todo":
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-[#F1F5F9] text-[#64748B]">
          <span className="w-2 h-2 rounded-full bg-[#64748B] shrink-0" />
          Todo
        </span>
      );
    case "In Progress":
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-[#EFF6FF] text-[#2563EB]">
          <span className="w-2 h-2 rounded-full bg-[#2563EB] shrink-0" />
          In Progress
        </span>
      );
    case "In Review":
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-[#FEFCE8] text-[#A16207]">
          <span className="w-2 h-2 rounded-full bg-[#CA8A04] shrink-0" />
          In Review
        </span>
      );
    case "Done":
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-[#ECFDF5] text-[#059669]">
          <span className="w-2 h-2 rounded-full bg-[#059669] shrink-0" />
          Done
        </span>
      );
    case "Archived":
    default:
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-[#F8FAFC] text-[#94A3B8] border border-slate-200/80">
          <span className="w-2 h-2 rounded-full bg-[#94A3B8] shrink-0" />
          Archived
        </span>
      );
  }
}
