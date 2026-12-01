"use client";

import React, { useMemo, useState } from "react";
import { Calendar, ChevronDown, Filter, RotateCcw, Search, X } from "lucide-react";
import {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
  TEAM_MEMBERS,
} from "../../constants/tasks";
import { DateFilterOption, TaskFilters } from "../../types/task";
import { getDateRangeForOption } from "../../utils/taskUtils";

interface TaskFiltersBarProps {
  filters: TaskFilters;
  onChange: (next: TaskFilters) => void;
  onReset: () => void;
}

export default function TaskFiltersBar({
  filters,
  onChange,
  onReset,
}: TaskFiltersBarProps) {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isDateOpen, setIsDateOpen] = useState(false);
  const [isCustomMode, setIsCustomMode] = useState(filters.dateOption === "custom");
  const [customStart, setCustomStart] = useState(filters.startDate || "");
  const [customEnd, setCustomEnd] = useState(filters.endDate || "");
  const [dateError, setDateError] = useState("");

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.search.trim()) count++;
    if (filters.category !== "All") count++;
    if (filters.status !== "All") count++;
    if (filters.priority !== "All") count++;
    if (filters.assigneeId !== "All") count++;
    if (filters.dateOption !== "all" && (filters.startDate || filters.endDate)) count++;
    return count;
  }, [filters]);

  const dateLabel = useMemo(() => {
    if (filters.dateOption === "all" || (!filters.startDate && !filters.endDate)) {
      return "All Dates";
    }
    if (filters.dateOption === "today") return "Today";
    if (filters.dateOption === "this_week") return "This Week";
    if (filters.dateOption === "this_month") return "This Month";
    if (filters.dateOption === "last_month") return "Last Month";
    if (filters.startDate && filters.endDate) {
      return `${filters.startDate} – ${filters.endDate}`;
    }
    return "All Dates";
  }, [filters.dateOption, filters.startDate, filters.endDate]);

  const handleSelectDateOption = (option: DateFilterOption) => {
    setDateError("");
    if (option === "custom") {
      setIsCustomMode(true);
      return;
    }
    const range = getDateRangeForOption(option);
    onChange({
      ...filters,
      dateOption: option,
      startDate: range.startDate,
      endDate: range.endDate,
    });
    setIsCustomMode(false);
    setIsDateOpen(false);
  };

  const handleApplyCustomDate = () => {
    if (!customStart || !customEnd) {
      setDateError("Select both From and To dates.");
      return;
    }
    if (customStart > customEnd) {
      setDateError("From date cannot be after To date.");
      return;
    }
    setDateError("");
    onChange({
      ...filters,
      dateOption: "custom",
      startDate: customStart,
      endDate: customEnd,
    });
    setIsDateOpen(false);
  };

  return (
    <div className="space-y-3">
      {/* Search + Filter Toggle + Date Preset */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Search by ID, title, assignee..."
            className="w-full pl-9 pr-8 py-2 text-sm bg-white border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onChange({ ...filters, search: "" })}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Date Range Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsDateOpen((v) => !v)}
            className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-xl border transition ${
              filters.dateOption !== "all"
                ? "bg-blue-50 border-blue-200 text-blue-700"
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Calendar size={14} />
            <span>{dateLabel}</span>
            <ChevronDown size={14} />
          </button>

          {isDateOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-2xl shadow-lg p-2 z-30 space-y-1">
              {(
                [
                  ["all", "All Dates"],
                  ["today", "Today"],
                  ["this_week", "This Week"],
                  ["this_month", "This Month"],
                  ["last_month", "Last Month"],
                  ["custom", "Custom Range"],
                ] as [DateFilterOption, string][]
              ).map(([opt, label]) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelectDateOption(opt)}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                    filters.dateOption === opt
                      ? "bg-blue-50 text-blue-700 font-semibold"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {label}
                </button>
              ))}

              {isCustomMode && (
                <div className="pt-2 mt-2 border-t border-slate-100 space-y-2 px-1">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">
                      From
                    </label>
                    <input
                      type="date"
                      value={customStart}
                      onChange={(e) => setCustomStart(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">
                      To
                    </label>
                    <input
                      type="date"
                      value={customEnd}
                      onChange={(e) => setCustomEnd(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  {dateError && (
                    <p className="text-[11px] text-rose-600 font-medium">{dateError}</p>
                  )}
                  <button
                    type="button"
                    onClick={handleApplyCustomDate}
                    className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition"
                  >
                    Apply Range
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Filters Toggle Button */}
        <button
          type="button"
          onClick={() => setIsFilterOpen((v) => !v)}
          className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-xl border transition ${
            isFilterOpen || activeFiltersCount > 0
              ? "bg-blue-50 border-blue-200 text-blue-700"
              : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Filter size={14} />
          <span>Filters</span>
          {activeFiltersCount > 0 && (
            <span className="px-1.5 py-0.5 text-[10px] font-bold bg-blue-600 text-white rounded-full leading-none">
              {activeFiltersCount}
            </span>
          )}
        </button>

        {activeFiltersCount > 0 && (
          <button
            type="button"
            onClick={() => {
              setIsCustomMode(false);
              onReset();
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-500 hover:text-slate-800 transition"
          >
            <RotateCcw size={13} />
            Reset
          </button>
        )}
      </div>

      {/* Expandable Filter Controls */}
      {isFilterOpen && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-3.5 bg-white border border-slate-200 rounded-2xl shadow-2xs">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Status
            </label>
            <select
              value={filters.status}
              onChange={(e) => onChange({ ...filters, status: e.target.value })}
              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-blue-500"
            >
              <option value="All">All Statuses</option>
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Priority
            </label>
            <select
              value={filters.priority}
              onChange={(e) => onChange({ ...filters, priority: e.target.value })}
              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-blue-500"
            >
              <option value="All">All Priorities</option>
              {TASK_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Category
            </label>
            <select
              value={filters.category}
              onChange={(e) => onChange({ ...filters, category: e.target.value })}
              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-blue-500"
            >
              <option value="All">All Categories</option>
              {TASK_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Assignee
            </label>
            <select
              value={filters.assigneeId}
              onChange={(e) => onChange({ ...filters, assigneeId: e.target.value })}
              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-blue-500"
            >
              <option value="All">All Assignees</option>
              <option value="Unassigned">Unassigned</option>
              {TEAM_MEMBERS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  );
}
