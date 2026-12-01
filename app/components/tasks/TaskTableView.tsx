"use client";

import React, { useState } from "react";
import { Check, Copy, Eye, Link2, MessageSquare } from "lucide-react";
import { TaskItem } from "../../types/task";
import { formatTaskDate } from "../../utils/taskUtils";
import { PriorityBadge, StatusBadge } from "./TaskBadges";

interface TaskTableViewProps {
  tasks: TaskItem[];
  onOpenTask: (taskId: string) => void;
}

export default function TaskTableView({ tasks, onOpenTask }: TaskTableViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="py-3.5 px-4">Task ID</th>
              <th className="py-3.5 px-4">Title</th>
              <th className="py-3.5 px-4">Category</th>
              <th className="py-3.5 px-4">Priority</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Assignee</th>
              <th className="py-3.5 px-4">Created</th>
              <th className="py-3.5 px-4 text-center">Comments</th>
              <th className="py-3.5 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {tasks.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="py-12 text-center text-sm text-slate-400"
                >
                  No tasks match the current filters.
                </td>
              </tr>
            ) : (
              tasks.map((task) => (
                <tr
                  key={task.id}
                  onClick={() => onOpenTask(task.id)}
                  className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                >
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                        #{task.id}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => handleCopy(e, task.id)}
                        className="text-slate-400 hover:text-slate-700 p-1 rounded"
                        title="Copy Task ID"
                      >
                        {copiedId === task.id ? (
                          <Check size={13} className="text-emerald-600" />
                        ) : (
                          <Copy size={13} />
                        )}
                      </button>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 max-w-[280px]">
                    <div className="font-semibold text-slate-900 truncate">
                      {task.title}
                    </div>
                    {task.parentTaskId && (
                      <div className="inline-flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
                        <Link2 size={11} />
                        Subtask of #{task.parentTaskId}
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
                      {task.category}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <PriorityBadge priority={task.priority} />
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <StatusBadge status={task.status} />
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap text-xs font-medium text-slate-700">
                    {task.assignee ? (
                      task.assignee.name
                    ) : (
                      <span className="text-slate-400 italic">Unassigned</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-500">
                    {formatTaskDate(task.createdAt, false)}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <MessageSquare size={13} />
                      {task.comments.length}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenTask(task.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
                    >
                      <Eye size={13} />
                      Open
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
