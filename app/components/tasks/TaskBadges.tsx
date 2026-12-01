"use client";

import React from "react";
import { Flag } from "lucide-react";
import { TaskPriority, TaskStatus } from "../../types/task";

export function PriorityBadge({
  priority,
  compact = false,
}: {
  priority: TaskPriority;
  compact?: boolean;
}) {
  if (compact) {
    if (priority === "High") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[#FEECEF] text-[#D9435E]">
          <Flag size={10} className="fill-[#D9435E] text-[#D9435E]" />
          High Priority
        </span>
      );
    }
    if (priority === "Medium") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[#FEF6E6] text-[#D9822B]">
          <Flag size={10} className="fill-[#D9822B] text-[#D9822B]" />
          Medium Priority
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[#E8FAF3] text-[#1D9E6C]">
        <Flag size={10} className="fill-[#1D9E6C] text-[#1D9E6C]" />
        Low Priority
      </span>
    );
  }

  if (priority === "High") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#FEECEF] text-[#D9435E]">
        <Flag size={12} className="fill-[#D9435E] text-[#D9435E]" />
        High
      </span>
    );
  }

  if (priority === "Medium") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#FEF6E6] text-[#D9822B]">
        <Flag size={12} className="fill-[#D9822B] text-[#D9822B]" />
        Medium
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#E8FAF3] text-[#1D9E6C]">
      <Flag size={12} className="fill-[#1D9E6C] text-[#1D9E6C]" />
      Low
    </span>
  );
}

export function StatusBadge({ status }: { status: TaskStatus }) {
  switch (status) {
    case "Todo":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-600">
          <span className="w-2 h-2 rounded-full bg-slate-500 shrink-0" />
          Todo
        </span>
      );
    case "In Progress":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-600">
          <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0" />
          In Progress
        </span>
      );
    case "In Review":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700">
          <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
          In Review
        </span>
      );
    case "Done":
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-600">
          <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
          Done
        </span>
      );
    case "Archived":
    default:
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-50 text-slate-400 border border-slate-200/80">
          <span className="w-2 h-2 rounded-full bg-slate-400 shrink-0" />
          Archived
        </span>
      );
  }
}
