"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  FileDown,
  Link2,
  Paperclip,
  RotateCcw,
  Send,
  Trash2,
  Unlink,
  X,
} from "lucide-react";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  TEAM_MEMBERS,
} from "../../constants/tasks";
import {
  TaskAttachment,
  TaskItem,
  TaskPriority,
  TaskStatus,
} from "../../types/task";
import { formatFileSize, formatTaskDate } from "../../utils/taskUtils";
import { PriorityBadge, StatusBadge } from "./TaskBadges";

interface TaskDetailModalProps {
  task: TaskItem | null;
  allTasks: TaskItem[];
  onClose: () => void;
  onStatusChange: (taskId: string, status: TaskStatus, note?: string) => void;
  onPriorityChange: (taskId: string, priority: TaskPriority) => void;
  onAssigneeChange: (taskId: string, assigneeId: string | null) => void;
  onAddComment: (
    taskId: string,
    message: string,
    attachments: TaskAttachment[]
  ) => void;
  onLinkParent: (taskId: string, parentTaskId: string | null) => void;
  onDeleteTask: (taskId: string) => void;
}

export default function TaskDetailModal({
  task,
  allTasks,
  onClose,
  onStatusChange,
  onPriorityChange,
  onAssigneeChange,
  onAddComment,
  onLinkParent,
  onDeleteTask,
}: TaskDetailModalProps) {
  const [commentText, setCommentText] = useState("");
  const [commentAttachments, setCommentAttachments] = useState<TaskAttachment[]>([]);
  const [isCopied, setIsCopied] = useState(false);
  const [pendingParentId, setPendingParentId] = useState("");
  const [unlinkConfirm, setUnlinkConfirm] = useState(false);
  const [justLinked, setJustLinked] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (task) {
      const timer = setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [task?.id, task?.comments.length]);

  if (!task) return null;

  const availableParentTasks = allTasks.filter(
    (t) => t.id !== task.id && t.parentTaskId !== task.id
  );
  const linkedParent = task.parentTaskId
    ? allTasks.find((t) => t.id === task.parentTaskId)
    : null;

  const handleCopyId = () => {
    navigator.clipboard.writeText(task.id);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 1800);
  };

  const handleAttachFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const mapped: TaskAttachment[] = files.map((file) => ({
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      size: file.size,
      type: file.type,
      url: URL.createObjectURL(file),
    }));
    setCommentAttachments((prev) => [...prev, ...mapped]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSend = () => {
    if (!commentText.trim() && commentAttachments.length === 0) return;
    onAddComment(task.id, commentText, commentAttachments);
    setCommentText("");
    setCommentAttachments([]);
  };

  const handleLink = () => {
    if (!pendingParentId) return;
    onLinkParent(task.id, pendingParentId);
    setPendingParentId("");
    setJustLinked(true);
    setTimeout(() => setJustLinked(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
              #{task.id}
            </span>
            <button
              type="button"
              onClick={handleCopyId}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-700 px-1.5 py-1 rounded-md hover:bg-slate-100 transition"
              title="Copy Task ID"
            >
              {isCopied ? (
                <>
                  <Check size={13} className="text-emerald-600" />
                  <span className="text-emerald-600 font-medium">Copied</span>
                </>
              ) : (
                <Copy size={13} />
              )}
            </button>
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
          </div>

          <div className="flex items-center gap-2">
            {task.status === "Done" || task.status === "Archived" ? (
              <button
                type="button"
                onClick={() => onStatusChange(task.id, "In Progress", "Task reopened")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg transition"
              >
                <RotateCcw size={13} />
                Reopen
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => {
                onDeleteTask(task.id);
                onClose();
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
              title="Delete Task"
            >
              <Trash2 size={16} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Main Content: 2-Column Layout */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
          {/* Left: Title, Description, Attachments & Comments */}
          <div className="lg:col-span-2 p-6 flex flex-col gap-5 min-h-[420px]">
            <div>
              <h2 className="text-lg font-bold text-slate-900 leading-snug">
                {task.title}
              </h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed whitespace-pre-wrap">
                {task.description}
              </p>
            </div>

            {/* Task-level Attachments */}
            {task.attachments.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Attachments
                </h3>
                <div className="flex flex-wrap gap-2">
                  {task.attachments.map((att) => (
                    <a
                      key={att.id}
                      href={att.url || "#"}
                      download={att.name}
                      className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 hover:bg-slate-100 transition"
                    >
                      <FileDown size={14} className="text-blue-600" />
                      <span className="font-medium truncate max-w-[180px]">
                        {att.name}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {formatFileSize(att.size)}
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Activity & Comments Thread */}
            <div className="flex-1 flex flex-col border border-slate-200 rounded-2xl overflow-hidden bg-slate-50/50">
              <div className="px-4 py-2.5 bg-white border-b border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">
                  Activity & Comments ({task.comments.length})
                </span>
              </div>

              <div className="flex-1 p-4 space-y-3 max-h-[260px] overflow-y-auto">
                {task.comments.map((comment) => (
                  <div
                    key={comment.id}
                    className={`rounded-xl p-3 text-xs ${
                      comment.systemEvent
                        ? "bg-slate-100/80 text-slate-500 italic border border-slate-200/60"
                        : "bg-white border border-slate-200/80 shadow-2xs"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-bold text-slate-800">
                        {comment.author}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {formatTaskDate(comment.createdAt)}
                      </span>
                    </div>
                    <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">
                      {comment.message}
                    </p>
                    {comment.attachments && comment.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {comment.attachments.map((att) => (
                          <a
                            key={att.id}
                            href={att.url || "#"}
                            download={att.name}
                            className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded-md text-[11px] font-medium hover:bg-blue-100"
                          >
                            <FileDown size={12} />
                            {att.name}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Reply Input */}
              <div className="p-3 bg-white border-t border-slate-200 space-y-2">
                {commentAttachments.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {commentAttachments.map((att) => (
                      <span
                        key={att.id}
                        className="inline-flex items-center gap-1.5 px-2 py-1 bg-slate-100 rounded-lg text-[11px] text-slate-700"
                      >
                        {att.name}
                        <button
                          type="button"
                          onClick={() =>
                            setCommentAttachments((prev) =>
                              prev.filter((a) => a.id !== att.id)
                            )
                          }
                          className="text-slate-400 hover:text-rose-600"
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-end gap-2">
                  <textarea
                    rows={2}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                    placeholder="Write a comment... (Enter to send)"
                    className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-blue-500 resize-none"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl border border-slate-200 transition"
                    title="Attach file"
                  >
                    <Paperclip size={15} />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    onChange={handleAttachFiles}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={handleSend}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition"
                  >
                    <Send size={14} />
                    Send
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Metadata & Parent Linking */}
          <div className="p-6 space-y-5 bg-slate-50/40">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Status
              </label>
              <select
                value={task.status}
                onChange={(e) =>
                  onStatusChange(task.id, e.target.value as TaskStatus)
                }
                className="w-full px-3 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-blue-500"
              >
                {TASK_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Priority
              </label>
              <select
                value={task.priority}
                onChange={(e) =>
                  onPriorityChange(task.id, e.target.value as TaskPriority)
                }
                className="w-full px-3 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-blue-500"
              >
                {TASK_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Assignee
              </label>
              <select
                value={task.assignee?.id || ""}
                onChange={(e) =>
                  onAssigneeChange(task.id, e.target.value || null)
                }
                className="w-full px-3 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-blue-500"
              >
                <option value="">Unassigned</option>
                {TEAM_MEMBERS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Parent Task Linking */}
            <div className="pt-3 border-t border-slate-200 space-y-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Parent Task Link
              </label>

              {linkedParent ? (
                <div className="p-2.5 bg-white border border-slate-200 rounded-xl space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-600">
                      <Link2 size={13} />#{linkedParent.id}
                    </span>
                    {!unlinkConfirm ? (
                      <button
                        type="button"
                        onClick={() => setUnlinkConfirm(true)}
                        className="text-[11px] font-medium text-slate-400 hover:text-rose-600 inline-flex items-center gap-1"
                      >
                        <Unlink size={12} />
                        Unlink
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onLinkParent(task.id, null);
                            setUnlinkConfirm(false);
                          }}
                          className="text-[11px] font-semibold text-rose-600 hover:underline"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setUnlinkConfirm(false)}
                          className="text-[11px] text-slate-400 hover:text-slate-600"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-slate-700 font-medium line-clamp-2">
                    {linkedParent.title}
                  </p>
                </div>
              ) : (
                <div className="flex items-center gap-1.5">
                  <select
                    value={pendingParentId}
                    onChange={(e) => setPendingParentId(e.target.value)}
                    className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Link to parent...</option>
                    {availableParentTasks.map((t) => (
                      <option key={t.id} value={t.id}>
                        #{t.id} — {t.title}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!pendingParentId}
                    onClick={handleLink}
                    className="px-2.5 py-1.5 text-xs font-semibold bg-blue-600 disabled:bg-slate-200 text-white rounded-xl transition"
                  >
                    {justLinked ? <Check size={14} /> : "Link"}
                  </button>
                </div>
              )}
            </div>

            {/* Metadata summary */}
            <div className="pt-3 border-t border-slate-200 space-y-2 text-xs text-slate-500">
              <div className="flex justify-between">
                <span>Category</span>
                <span className="font-semibold text-slate-700">{task.category}</span>
              </div>
              <div className="flex justify-between">
                <span>Reporter</span>
                <span className="font-semibold text-slate-700">
                  {task.reporter.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Created</span>
                <span className="font-medium text-slate-700">
                  {formatTaskDate(task.createdAt, false)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Updated</span>
                <span className="font-medium text-slate-700">
                  {formatTaskDate(task.updatedAt, false)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
