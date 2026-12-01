"use client";

import React, { useMemo, useState } from "react";
import { LayoutGrid, List, Plus } from "lucide-react";
import { useTasks } from "../../hooks/useTasks";
import { TaskFilters } from "../../types/task";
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

  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const filteredTasks = useMemo(
    () => filterTasks(tasks, filters),
    [tasks, filters]
  );

  const selectedTask = useMemo(
    () => tasks.find((t) => t.id === selectedTaskId) ?? null,
    [tasks, selectedTaskId]
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              TazkFlow
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Manage tasks, track progress across stages, and collaborate with your team.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition"
          >
            <Plus size={16} />
            New Task
          </button>
        </header>

        {/* View Toggle Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200">
          <div className="flex items-center -mb-px gap-2">
            <button
              type="button"
              onClick={() => setViewMode("kanban")}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition-all border-b-2 ${
                viewMode === "kanban"
                  ? "border-blue-600 text-blue-600 font-semibold"
                  : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
              }`}
            >
              <LayoutGrid size={16} />
              Board View
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition-all border-b-2 ${
                viewMode === "list"
                  ? "border-blue-600 text-blue-600 font-semibold"
                  : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
              }`}
            >
              <List size={16} />
              Table View
            </button>
          </div>

          <span className="text-xs text-slate-500 font-medium pb-2">
            Showing {filteredTasks.length} of {tasks.length} tasks
          </span>
        </div>

        {/* Filters */}
        <TaskFiltersBar
          filters={filters}
          onChange={setFilters}
          onReset={() => setFilters(DEFAULT_FILTERS)}
        />

        {/* Active View */}
        {viewMode === "kanban" ? (
          <TaskKanbanBoard
            tasks={filteredTasks}
            onMoveTask={(taskId, newStatus) => updateTaskStatus(taskId, newStatus)}
            onOpenTask={(taskId) => setSelectedTaskId(taskId)}
          />
        ) : (
          <TaskTableView
            tasks={filteredTasks}
            onOpenTask={(taskId) => setSelectedTaskId(taskId)}
          />
        )}
      </div>

      {/* Modals */}
      <CreateTaskModal
        isOpen={isCreateOpen}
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
