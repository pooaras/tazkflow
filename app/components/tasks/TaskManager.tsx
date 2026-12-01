"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowUpDown,
  BarChart3,
  Bell,
  Calendar,
  ChevronDown,
  Filter,
  Flag,
  FolderKanban,
  LayoutDashboard,
  LayoutGrid,
  List,
  LogOut,
  Megaphone,
  MessageSquare,
  PanelLeftClose,
  Plus,
  Search,
  Settings,
  Users,
} from "lucide-react";
import { CURRENT_USER, TEAM_MEMBERS } from "../../constants/tasks";
import { useTasks } from "../../hooks/useTasks";
import { TaskFilters, TaskStatus } from "../../types/task";
import { filterTasks } from "../../utils/taskUtils";
import CreateTaskModal from "./CreateTaskModal";
import TaskDetailModal from "./TaskDetailModal";
import TaskFiltersBar from "./TaskFiltersBar";
import TaskKanbanBoard from "./TaskKanbanBoard";
import TaskTableView from "./TaskTableView";

const DEFAULT_FILTERS: TaskFilters = {
  search: "",
  category: "All",
  status: "All",
  priority: "All",
  assigneeId: "All",
  dateOption: "all",
  startDate: null,
  endDate: null,
};

type SortOption = "newest" | "priority" | "title";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "calendar", label: "Calendar", icon: Calendar },
  { id: "team", label: "Team", icon: Users },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
];

const PRIORITY_WEIGHT = { High: 3, Medium: 2, Low: 1 };

export default function TaskManager() {
  const {
    tasks,
    createTask,
    updateTaskStatus,
    updateTaskPriority,
    updateTaskAssignee,
    addComment,
    linkParentTask,
    deleteTask,
  } = useTasks();

  const [activeNav, setActiveNav] = useState("projects");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [showFiltersPanel, setShowFiltersPanel] = useState(false);
  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createDefaultStatus, setCreateDefaultStatus] =
    useState<TaskStatus>("Todo");

  const filteredTasks = useMemo(() => {
    const base = filterTasks(tasks, filters);
    return [...base].sort((a, b) => {
      if (sortBy === "priority") {
        return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      }
      if (sortBy === "title") {
        return a.title.localeCompare(b.title);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [tasks, filters, sortBy]);

  const progressPercent = useMemo(() => {
    if (tasks.length === 0) return 0;
    const doneCount = tasks.filter((t) => t.status === "Done").length;
    return Math.round((doneCount / tasks.length) * 100);
  }, [tasks]);

  const selectedTask = useMemo(
    () => tasks.find((t) => t.id === selectedTaskId) ?? null,
    [tasks, selectedTaskId]
  );

  const openQuickCreate = (status: TaskStatus = "Todo") => {
    setCreateDefaultStatus(status);
    setIsCreateOpen(true);
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FC] text-slate-900 flex">
      <div className="flex-1 flex min-w-0 min-h-screen">
        {/* Left Sidebar */}
        {sidebarOpen && (
          <aside className="hidden lg:flex w-[240px] shrink-0 bg-white border-r border-[#EAECEF] flex-col justify-between p-4">
            <div className="space-y-6">
              {/* Brand */}
              <div className="flex items-center justify-between px-1.5 pt-1">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#5B4DFB] to-[#7C3AED] text-white flex items-center justify-center font-black text-sm shadow-sm shadow-indigo-500/30">
                    T
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-slate-900 leading-none tracking-tight">
                      TazkFlow
                    </div>
                    <div className="text-[9px] font-bold tracking-widest text-slate-400 uppercase mt-0.5">
                      Task Management
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                  title="Collapse sidebar"
                >
                  <PanelLeftClose size={15} />
                </button>
              </div>

              {/* Main Navigation */}
              <nav className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeNav === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveNav(item.id)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                        isActive
                          ? "bg-gradient-to-r from-[#5B4DFB] to-[#7456FF] text-white shadow-md shadow-indigo-500/20"
                          : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                      }`}
                    >
                      <Icon size={16} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Recent Interactions (Click to filter by member) */}
              <div className="pt-3 border-t border-slate-100 space-y-2.5">
                <div className="px-1.5 flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Recent Interactions
                  </span>
                  {filters.assigneeId !== "All" && (
                    <button
                      type="button"
                      onClick={() =>
                        setFilters((prev) => ({ ...prev, assigneeId: "All" }))
                      }
                      className="text-[10px] font-semibold text-indigo-600 hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="space-y-1">
                  {TEAM_MEMBERS.map((member, idx) => {
                    const isSelected = filters.assigneeId === member.id;
                    const times = ["2 min. ago", "40 min. ago", "4 hours ago", "2 days ago"];
                    return (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() =>
                          setFilters((prev) => ({
                            ...prev,
                            assigneeId: isSelected ? "All" : member.id,
                          }))
                        }
                        className={`w-full flex items-center gap-2.5 px-2 py-1.5 rounded-xl text-left transition ${
                          isSelected
                            ? "bg-indigo-50 ring-1 ring-indigo-200"
                            : "hover:bg-slate-50"
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-full ${
                            member.avatarColor || "bg-indigo-600"
                          } text-white flex items-center justify-center text-[11px] font-bold shrink-0`}
                        >
                          {member.name.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-800 truncate">
                            {member.name}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {times[idx % times.length]}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Workspace Card */}
            <div className="pt-4 space-y-2.5">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-sm font-black text-slate-700">
                  T
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] text-slate-400 font-medium">
                    Workspace
                  </div>
                  <div className="text-xs font-bold text-slate-800 truncate">
                    TazkFlow Studio
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <span className="inline-flex items-center gap-1 hover:text-slate-600 cursor-pointer">
                  <LogOut size={11} />
                  Log Out
                </span>
                <span className="hover:text-slate-600 cursor-pointer">
                  Contacts
                </span>
              </div>
            </div>
          </aside>
        )}

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#F4F5FA]">
          {/* Top Search & Action Bar */}
          <header className="px-5 sm:px-7 py-3.5 border-b border-[#E8EAEF] bg-[#F4F5FA] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1 max-w-md">
              {!sidebarOpen && (
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  className="hidden lg:inline-flex p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-800"
                  title="Expand sidebar"
                >
                  <LayoutGrid size={15} />
                </button>
              )}
              <div className="relative flex-1">
                <Search
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, search: e.target.value }))
                  }
                  placeholder="Search tasks, projects, people..."
                  className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-white border border-[#E5E7EB] rounded-full text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() =>
                  setViewMode((v) => (v === "kanban" ? "list" : "kanban"))
                }
                className="p-2 rounded-full text-slate-500 hover:text-indigo-600 hover:bg-slate-100 transition"
                title="Toggle Board / Table"
              >
                <Flag size={16} />
              </button>
              <button
                type="button"
                onClick={() => setShowFiltersPanel((v) => !v)}
                className="p-2 rounded-full text-slate-500 hover:text-indigo-600 hover:bg-slate-100 transition"
                title="Toggle Filters"
              >
                <MessageSquare size={16} />
              </button>
              <button
                type="button"
                className="p-2 rounded-full text-slate-500 hover:text-indigo-600 hover:bg-slate-100 transition relative"
                title="Notifications"
              >
                <Bell size={16} />
                <span className="w-2 h-2 rounded-full bg-fuchsia-500 absolute top-1.5 right-1.5" />
              </button>
              <div
                className={`w-8 h-8 rounded-full ${
                  CURRENT_USER.avatarColor || "bg-indigo-600"
                } text-white flex items-center justify-center text-xs font-bold shadow-xs`}
                title={CURRENT_USER.name}
              >
                {CURRENT_USER.name.charAt(0)}
              </div>
            </div>
          </header>

          {/* Project Sub-header */}
          <div className="px-5 sm:px-7 pt-5 pb-4 space-y-4">
            {/* Breadcrumb + Avatars + Progress */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                <span>Projects</span>
                <span>/</span>
                <span className="text-slate-700 font-semibold">
                  Task Board
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-5">
                {/* Overlapping Avatars */}
                <div className="flex items-center -space-x-2">
                  {TEAM_MEMBERS.slice(0, 3).map((m) => (
                    <div
                      key={m.id}
                      className={`w-7 h-7 rounded-full ${
                        m.avatarColor || "bg-indigo-600"
                      } text-white border-2 border-white flex items-center justify-center text-[10px] font-bold`}
                      title={m.name}
                    >
                      {m.name.charAt(0)}
                    </div>
                  ))}
                  <div className="w-7 h-7 rounded-full bg-slate-100 border-2 border-white text-slate-600 flex items-center justify-center text-[10px] font-bold">
                    +{TEAM_MEMBERS.length}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-40 sm:w-48 space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <span>Progress: {progressPercent}%</span>
                  </div>
                  <div className="h-2 w-full bg-[#E5E7EB] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${progressPercent}%`,
                        backgroundImage:
                          "repeating-linear-gradient(-45deg, #EC4899, #EC4899 5px, #F472B6 5px, #F472B6 10px)",
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Title + Toolbar Row */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                  <Megaphone size={18} />
                </div>
                <div>
                  <div className="flex items-center gap-2.5">
                    <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                      TaskFlow Board
                    </h1>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border border-fuchsia-200 bg-fuchsia-50 text-fuchsia-600">
                      Public
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tasks & deliverables · {filteredTasks.length} of{" "}
                    {tasks.length} shown
                  </p>
                </div>
              </div>

              {/* Right Pill Controls */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowFiltersPanel((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                    showFiltersPanel
                      ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Filter size={13} />
                  Filter
                </button>

                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="appearance-none pl-7 pr-7 py-1.5 rounded-full text-xs font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 focus:outline-none cursor-pointer"
                  >
                    <option value="newest">Sorted by: Newest</option>
                    <option value="priority">Sorted by: Priority</option>
                    <option value="title">Sorted by: Title</option>
                  </select>
                  <ArrowUpDown
                    size={12}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  />
                  <ChevronDown
                    size={12}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  />
                </div>

                <div className="inline-flex items-center bg-slate-100 p-0.5 rounded-full border border-slate-200/70">
                  <button
                    type="button"
                    onClick={() => setViewMode("kanban")}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition ${
                      viewMode === "kanban"
                        ? "bg-white text-slate-900 shadow-2xs"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <LayoutGrid size={12} />
                    Board
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition ${
                      viewMode === "list"
                        ? "bg-white text-slate-900 shadow-2xs"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <List size={12} />
                    Table
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => openQuickCreate("Todo")}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#EC4899] to-[#F43F97] hover:brightness-105 shadow-sm shadow-pink-500/25 transition"
                >
                  <Plus size={14} />
                  Add new task
                </button>
              </div>
            </div>

            {/* Expandable Detailed Filters Bar */}
            {showFiltersPanel && (
              <div className="pt-1">
                <TaskFiltersBar
                  filters={filters}
                  onChange={setFilters}
                  onReset={() => setFilters(DEFAULT_FILTERS)}
                />
              </div>
            )}
          </div>

          {/* Board / Table Canvas */}
          <main className="flex-1 px-5 sm:px-7 pb-6 overflow-x-auto">
            {viewMode === "kanban" ? (
              <TaskKanbanBoard
                tasks={filteredTasks}
                onMoveTask={(taskId, newStatus) =>
                  updateTaskStatus(taskId, newStatus)
                }
                onOpenTask={(taskId) => setSelectedTaskId(taskId)}
                onQuickCreate={openQuickCreate}
              />
            ) : (
              <TaskTableView
                tasks={filteredTasks}
                onOpenTask={(taskId) => setSelectedTaskId(taskId)}
              />
            )}
          </main>
        </div>
      </div>

      {/* Modals */}
      <CreateTaskModal
        isOpen={isCreateOpen}
        defaultStatus={createDefaultStatus}
        existingTasks={tasks}
        onClose={() => setIsCreateOpen(false)}
        onCreate={(payload) => createTask(payload)}
      />

      <TaskDetailModal
        task={selectedTask}
        allTasks={tasks}
        onClose={() => setSelectedTaskId(null)}
        onStatusChange={updateTaskStatus}
        onPriorityChange={updateTaskPriority}
        onAssigneeChange={updateTaskAssignee}
        onAddComment={addComment}
        onLinkParent={linkParentTask}
        onDeleteTask={deleteTask}
      />
    </div>
  );
}
