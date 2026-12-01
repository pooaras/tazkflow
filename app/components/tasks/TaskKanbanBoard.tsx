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
  CheckCircle2,
  Clock,
  Eye,
  Inbox,
  Link2,
  MessageSquare,
} from "lucide-react";
import { TaskItem, TaskStatus } from "../../types/task";
import { formatTaskDate } from "../../utils/taskUtils";
import { PriorityBadge } from "./TaskBadges";

interface ColumnConfig {
  id: TaskStatus;
  title: string;
  topBorderColor: string;
  iconBg: string;
  iconColor: string;
  icon: React.ReactNode;
}

const BOARD_COLUMNS: ColumnConfig[] = [
  {
    id: "Todo",
    title: "Todo",
    topBorderColor: "border-t-4 border-t-slate-400",
    iconBg: "bg-slate-100",
    iconColor: "text-slate-600",
    icon: <Inbox size={15} />,
  },
  {
    id: "In Progress",
    title: "In Progress",
    topBorderColor: "border-t-4 border-t-blue-500",
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
    icon: <Clock size={15} />,
  },
  {
    id: "In Review",
    title: "In Review",
    topBorderColor: "border-t-4 border-t-amber-500",
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
    icon: <Eye size={15} />,
  },
  {
    id: "Done",
    title: "Done",
    topBorderColor: "border-t-4 border-t-emerald-500",
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
    icon: <CheckCircle2 size={15} />,
  },
];

function DroppableKanbanColumn({
  column,
  count,
  children,
}: {
  column: ColumnConfig;
  count: number;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <div
      ref={setNodeRef}
      className={`bg-white rounded-2xl border ${column.topBorderColor} transition-all duration-200 flex flex-col h-full min-h-[520px] shadow-2xs overflow-hidden ${
        isOver
          ? "border-blue-500 ring-2 ring-blue-400/40 shadow-md bg-blue-50/10"
          : "border-slate-200/90"
      }`}
    >
      <div className="sticky top-0 z-10 bg-white px-4 py-3 flex items-center justify-between border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div
            className={`w-7 h-7 rounded-lg ${column.iconBg} flex items-center justify-center ${column.iconColor} shrink-0`}
          >
            {column.icon}
          </div>
          <span className="text-xs sm:text-[13px] font-bold text-slate-800 tracking-tight">
            {column.title}
          </span>
          <span className="bg-slate-100 text-slate-600 text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center justify-center min-w-[20px]">
            {count}
          </span>
        </div>
      </div>

      <div className="p-3 space-y-3 flex-1 bg-slate-50/40 flex flex-col justify-start">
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
  const reporterInitial = task.reporter.name.trim().charAt(0).toUpperCase();

  return (
    <div
      onClick={() => !isOverlay && onOpenTask?.(task.id)}
      className={`bg-white rounded-2xl border p-3.5 transition-all space-y-2.5 group ${
        isOverlay
          ? "border-blue-400 shadow-[0_22px_45px_rgba(15,23,42,0.18)] rotate-[1.5deg] scale-[1.03] cursor-grabbing ring-2 ring-blue-500/50 pointer-events-none"
          : "border-slate-200/80 shadow-[0_2px_8px_rgba(15,23,42,0.06)] hover:shadow-[0_4px_16px_rgba(15,23,42,0.1)] hover:border-blue-300 cursor-grab active:cursor-grabbing"
      }`}
    >
      {/* Top row: Task ID Pill + Priority */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-[10px] font-semibold text-[#2563eb] bg-[#eff6ff] px-2 py-0.5 rounded-md truncate">
            #{task.id}
          </span>
          {task.parentTaskId && (
            <span
              className="inline-flex items-center gap-0.5 text-[10px] font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md"
              title={`Linked to #${task.parentTaskId}`}
            >
              <Link2 size={10} />
              {task.parentTaskId}
            </span>
          )}
        </div>
        <div className="shrink-0">
          <PriorityBadge priority={task.priority} compact />
        </div>
      </div>

      {/* Title */}
      <h4 className="text-xs sm:text-[13px] font-bold text-slate-900 leading-snug group-hover:text-blue-600 transition-colors line-clamp-1">
        {task.title}
      </h4>

      {/* Description snippet */}
      {task.description && (
        <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed font-normal">
          {task.description}
        </p>
      )}

      {/* Reporter */}
      <div className="flex items-center gap-2 min-w-0 pt-0.5">
        <div
          className={`w-5 h-5 rounded-full ${
            task.reporter.avatarColor || "bg-emerald-500"
          } text-white flex items-center justify-center text-[10px] font-bold shrink-0`}
        >
          {reporterInitial}
        </div>
        <span className="text-xs font-semibold text-slate-700 truncate">
          {task.reporter.name}
        </span>
        <span className="ml-auto text-[10px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md shrink-0">
          {task.category}
        </span>
      </div>

      {/* Assignee */}
      <div className="flex items-center justify-between text-xs pt-1.5 border-t border-slate-100 gap-2">
        <span className="text-slate-500 font-normal shrink-0">Assignee</span>
        <span
          className={`text-xs truncate max-w-[150px] text-right ${
            task.assignee ? "text-slate-800 font-semibold" : "text-slate-400 italic"
          }`}
        >
          {task.assignee ? task.assignee.name : "Unassigned"}
        </span>
      </div>

      {/* Footer: Date & Comment count */}
      <div className="flex items-center justify-between text-xs text-slate-400 pt-1.5 border-t border-slate-100">
        <div className="flex items-center gap-1.5">
          <Calendar size={13} className="text-slate-400" />
          <span className="text-slate-500 text-[11px]">
            {formatTaskDate(task.createdAt, false)}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <MessageSquare size={13} className="text-slate-400" />
          <span className="text-slate-500 text-[11px]">{task.comments.length}</span>
        </div>
      </div>
    </div>
  );
}

interface TaskKanbanBoardProps {
  tasks: TaskItem[];
  onMoveTask: (taskId: string, newStatus: TaskStatus) => void;
  onOpenTask: (taskId: string) => void;
}

export default function TaskKanbanBoard({
  tasks,
  onMoveTask,
  onOpenTask,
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
