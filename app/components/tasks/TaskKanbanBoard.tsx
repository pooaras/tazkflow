"use client";

import React, { useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  closestCorners,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  Calendar,
  Flag,
  MoreHorizontal,
  Paperclip,
  Plus,
  Tag,
} from "lucide-react";
import { TaskItem, TaskPriority, TaskStatus } from "../../types/task";
import { formatTaskDate } from "../../utils/taskUtils";

interface ColumnConfig {
  id: TaskStatus;
  title: string;
}

const BOARD_COLUMNS: ColumnConfig[] = [
  { id: "Todo", title: "Backlog" },
  { id: "In Progress", title: "In Progress" },
  { id: "Done", title: "Done" },
  { id: "In Review", title: "Review" },
];

function getPriorityTabStyle(priority: TaskPriority) {
  if (priority === "High") {
    return {
      tabBg: "bg-gradient-to-b from-[#FEECEE] to-white",
      text: "text-[#D9435E]",
      flag: "fill-[#D9435E] text-[#D9435E]",
      label: "HIGH PRIORITY",
      curveFillFrom: "#FEECEE",
    };
  }
  if (priority === "Medium") {
    return {
      tabBg: "bg-gradient-to-b from-[#FEF4E6] to-white",
      text: "text-[#D9822B]",
      flag: "fill-[#D9822B] text-[#D9822B]",
      label: "MEDIUM PRIORITY",
      curveFillFrom: "#FEF4E6",
    };
  }
  return {
    tabBg: "bg-gradient-to-b from-[#E6FAF3] to-white",
    text: "text-[#1D9E6C]",
    flag: "fill-[#1D9E6C] text-[#1D9E6C]",
    label: "LOW PRIORITY",
    curveFillFrom: "#E6FAF3",
  };
}

function DroppableKanbanColumn({
  column,
  count,
  onQuickCreate,
  children,
}: {
  column: ColumnConfig;
  count: number;
  onQuickCreate: (status: TaskStatus) => void;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <div
      ref={setNodeRef}
      className={`rounded-2xl p-3 transition-all duration-200 flex flex-col min-h-[540px] ${
        isOver
          ? "bg-indigo-50/80 ring-2 ring-indigo-400/50"
          : "bg-white border border-[#EAECEF] shadow-[0_1px_3px_rgba(15,23,42,0.02)]"
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between px-1 pb-3">
        <div className="flex items-center gap-2">
          <h3 className="text-[14px] font-bold text-slate-900 tracking-tight">
            {column.title}
          </h3>
          <span className="text-xs font-semibold text-slate-500 bg-[#F3F4F6] px-2 py-0.5 rounded-full">
            {count}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onQuickCreate(column.id)}
          className="w-7 h-7 rounded-lg bg-[#F9FAFB] border border-dashed border-[#D1D5DB] text-slate-400 hover:text-indigo-600 hover:border-indigo-300 flex items-center justify-center transition"
          title={`Add task to ${column.title}`}
        >
          <Plus size={14} />
        </button>
      </div>

      {/* Cards Stack */}
      <div className="space-y-3 flex-1 flex flex-col justify-start">
        {children}
      </div>
    </div>
  );
}

function DraggableKanbanCard({
  task,
  onOpenTask,
}: {
  task: TaskItem;
  onOpenTask: (taskId: string) => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.id,
    data: { task },
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={{
        opacity: isDragging ? 0.35 : 1,
        touchAction: "none",
      }}
      className="transition-opacity duration-150"
    >
      <TaskCardContent task={task} onOpenTask={onOpenTask} />
    </div>
  );
}

function TaskCardContent({
  task,
  isOverlay = false,
  onOpenTask,
}: {
  task: TaskItem;
  isOverlay?: boolean;
  onOpenTask?: (taskId: string) => void;
}) {
  const person = task.assignee || task.reporter;
  const personInitial = person.name.trim().charAt(0).toUpperCase();
  const attachmentOrCommentCount =
    task.attachments.length > 0 ? task.attachments.length : task.comments.length;
  const tabStyle = getPriorityTabStyle(task.priority);
  const gradId = `tab-grad-${task.id}-${task.priority}`;

  return (
    <div
      onClick={() => !isOverlay && onOpenTask?.(task.id)}
      className={`group relative select-none transition-all ${
        isOverlay
          ? "rotate-[1.5deg] scale-[1.03] cursor-grabbing pointer-events-none drop-shadow-[0_18px_35px_rgba(15,23,42,0.16)]"
          : "cursor-grab active:cursor-grabbing"
      }`}
    >
      {/* Top Folder-Tab Row */}
      <div className="relative z-10 flex items-end justify-between h-[28px]">
        <div className="flex items-stretch h-[29px] -mb-[1px] relative">
          {/* Raised Priority Tab */}
          <div
            className={`inline-flex items-center gap-1.5 pl-3.5 pr-2 h-[29px] rounded-tl-[16px] border-t border-l transition-colors ${
              tabStyle.tabBg
            } ${
              isOverlay
                ? "border-[#E852C1]"
                : "border-[#E6E8F0] group-hover:border-[#E852C1]"
            }`}
          >
            <Flag size={11} className={tabStyle.flag} />
            <span
              className={`text-[10px] font-bold uppercase tracking-wider leading-none ${tabStyle.text}`}
            >
              {tabStyle.label}
            </span>
          </div>

          {/* Smooth Curved S-Shoulder Connecting Tab to Card Body */}
          <svg
            width="24"
            height="29"
            viewBox="0 0 24 29"
            fill="none"
            className="-ml-[1px] shrink-0"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={tabStyle.curveFillFrom} />
                <stop offset="100%" stopColor="#FFFFFF" />
              </linearGradient>
            </defs>
            <path
              d="M 0 0.5 C 10 0.5, 12 27.5, 24 27.5 L 24 29 L 0 29 Z"
              fill={`url(#${gradId})`}
            />
            <path
              d="M 0 0.5 C 10 0.5, 12 27.5, 24 27.5"
              strokeWidth="1"
              className={`transition-colors ${
                isOverlay
                  ? "stroke-[#E852C1]"
                  : "stroke-[#E6E8F0] group-hover:stroke-[#E852C1]"
              }`}
            />
          </svg>
        </div>

        {/* Top-Right More Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenTask?.(task.id);
          }}
          className="mb-1 mr-1.5 p-1 rounded-md text-slate-400 hover:text-slate-700 transition"
          aria-label="Open task details"
        >
          <MoreHorizontal size={15} />
        </button>
      </div>

      {/* Main Card Body */}
      <div
        className={`relative z-0 -mt-[1px] bg-white rounded-b-[16px] rounded-tr-[16px] border px-4 pt-3 pb-3.5 transition-all ${
          isOverlay
            ? "border-[#E852C1]"
            : "border-[#E6E8F0] shadow-[0_1px_3px_rgba(15,23,42,0.03)] group-hover:border-[#E852C1] group-hover:shadow-[0_8px_22px_rgba(232,82,193,0.10)]"
        }`}
      >
        {/* Title */}
        <h4 className="text-[13.5px] font-semibold text-[#111827] leading-snug group-hover:text-indigo-600 transition-colors line-clamp-1">
          {task.title}
        </h4>

        {/* Assignee + Date Row */}
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <div
              className={`w-5 h-5 rounded-full ${
                person.avatarColor || "bg-indigo-600"
              } text-white flex items-center justify-center text-[10px] font-bold shrink-0`}
            >
              {personInitial}
            </div>
            <span className="text-[11.5px] font-medium text-[#374151] truncate">
              {task.assignee ? task.assignee.name : "Unassigned"}
            </span>
          </div>

          <div className="flex items-center gap-1 text-[11px] text-[#6B7280] shrink-0">
            <Calendar size={12} className="text-[#9CA3AF]" />
            <span>{formatTaskDate(task.createdAt, false)}</span>
          </div>
        </div>

        {/* Description Snippet */}
        {task.description && (
          <p className="mt-2.5 text-[11.5px] text-[#6B7280] line-clamp-2 leading-relaxed">
            {task.description}
          </p>
        )}

        {/* Full-bleed subtle divider */}
        <div className="-mx-4 my-3 border-t border-[#F0F1F5]" />

        {/* Footer: Files / Updates & Category Tag */}
        <div className="flex items-center justify-between text-[11.5px] text-[#6B7280]">
          <div className="flex items-center gap-1.5">
            <Paperclip size={13} className="text-[#9CA3AF]" />
            <span>
              {attachmentOrCommentCount}{" "}
              {task.attachments.length > 0 ? "files" : "updates"}
            </span>
          </div>
          <div className="flex items-center gap-1.5 truncate max-w-[140px]">
            <Tag size={12} className="text-[#9CA3AF] shrink-0" />
            <span className="truncate">{task.category}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface TaskKanbanBoardProps {
  tasks: TaskItem[];
  onMoveTask: (taskId: string, newStatus: TaskStatus) => void;
  onOpenTask: (taskId: string) => void;
  onQuickCreate: (status: TaskStatus) => void;
}

export default function TaskKanbanBoard({
  tasks,
  onMoveTask,
  onOpenTask,
  onQuickCreate,
}: TaskKanbanBoardProps) {
  const [activeTask, setActiveTask] = useState<TaskItem | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const task = event.active.data.current?.task as TaskItem | undefined;
    if (task) setActiveTask(task);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const taskId = String(active.id);
    const targetStatus = String(over.id) as TaskStatus;
    const task = tasks.find((t) => t.id === taskId);

    if (task && task.status !== targetStatus) {
      onMoveTask(taskId, targetStatus);
    }
  };

  return (
    <DndContext
      id="tazkflow-kanban-dnd"
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
        {BOARD_COLUMNS.map((col) => {
          const columnTasks = tasks.filter((t) => t.status === col.id);
          return (
            <DroppableKanbanColumn
              key={col.id}
              column={col}
              count={columnTasks.length}
              onQuickCreate={onQuickCreate}
            >
              {columnTasks.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-xs text-slate-400 italic py-10 border border-dashed border-slate-200 rounded-xl">
                  Drop tasks here
                </div>
              ) : (
                columnTasks.map((task) => (
                  <DraggableKanbanCard
                    key={task.id}
                    task={task}
                    onOpenTask={onOpenTask}
                  />
                ))
              )}
            </DroppableKanbanColumn>
          );
        })}
      </div>

      <DragOverlay>
        {activeTask ? <TaskCardContent task={activeTask} isOverlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}
