"use client";

import { useCallback, useEffect, useState } from "react";
import { CURRENT_USER, INITIAL_TASKS, TEAM_MEMBERS } from "../constants/tasks";
import {
  TaskAttachment,
  TaskComment,
  TaskItem,
  TaskPriority,
  TaskStatus,
} from "../types/task";

const STORAGE_KEY = "tazkflow_tasks_v1";

export interface CreateTaskPayload {
  title: string;
  description: string;
  category: string;
  priority: TaskPriority;
  status?: TaskStatus;
  assigneeId: string | null;
  parentTaskId?: string | null;
  attachments?: TaskAttachment[];
}

export function useTasks() {
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as TaskItem[];
        if (Array.isArray(parsed)) {
          setTasks(parsed);
        }
      }
    } catch (err) {
      console.error("Failed to load tasks from localStorage", err);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (err) {
      console.error("Failed to save tasks to localStorage", err);
    }
  }, [tasks, isLoaded]);

  const createTask = useCallback((payload: CreateTaskPayload): TaskItem => {
    const now = new Date().toISOString();
    const numericId = Math.floor(1000 + Math.random() * 9000);
    const assignee = payload.assigneeId
      ? TEAM_MEMBERS.find((m) => m.id === payload.assigneeId) ?? null
      : null;

    const newTask: TaskItem = {
      id: `TSK-${numericId}`,
      title: payload.title.trim(),
      description: payload.description.trim(),
      status: payload.status || "Todo",
      priority: payload.priority,
      category: payload.category || "General",
      assignee,
      reporter: CURRENT_USER,
      createdAt: now,
      updatedAt: now,
      parentTaskId: payload.parentTaskId || null,
      attachments: payload.attachments || [],
      comments: [
        {
          id: `c-${Date.now()}`,
          author: CURRENT_USER.name,
          authorRole: CURRENT_USER.role,
          message: payload.description.trim(),
          createdAt: now,
          attachments: payload.attachments || [],
        },
      ],
    };

    setTasks((prev) => [newTask, ...prev]);
    return newTask;
  }, []);

  const updateTaskStatus = useCallback(
    (taskId: string, status: TaskStatus, note?: string) => {
      const now = new Date().toISOString();
      setTasks((prev) =>
        prev.map((task) => {
          if (task.id !== taskId) return task;
          const systemComment: TaskComment = {
            id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            author: CURRENT_USER.name,
            authorRole: CURRENT_USER.role,
            message: note?.trim()
              ? `Status changed to ${status}: ${note.trim()}`
              : `Status changed from ${task.status} to ${status}`,
            createdAt: now,
            systemEvent: true,
          };
          return {
            ...task,
            status,
            updatedAt: now,
            comments: [...task.comments, systemComment],
          };
        })
      );
    },
    []
  );

  const updateTaskPriority = useCallback((taskId: string, priority: TaskPriority) => {
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, priority, updatedAt: now } : task))
    );
  }, []);

  const updateTaskAssignee = useCallback((taskId: string, assigneeId: string | null) => {
    const now = new Date().toISOString();
    const assignee = assigneeId
      ? TEAM_MEMBERS.find((m) => m.id === assigneeId) ?? null
      : null;

    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, assignee, updatedAt: now } : task))
    );
  }, []);

  const addComment = useCallback(
    (taskId: string, message: string, attachments: TaskAttachment[] = []) => {
      if (!message.trim() && attachments.length === 0) return;
      const now = new Date().toISOString();
      const newComment: TaskComment = {
        id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        author: CURRENT_USER.name,
        authorRole: CURRENT_USER.role,
        message: message.trim(),
        createdAt: now,
        attachments,
      };

      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskId
            ? {
                ...task,
                updatedAt: now,
                comments: [...task.comments, newComment],
              }
            : task
        )
      );
    },
    []
  );

  const linkParentTask = useCallback((taskId: string, parentTaskId: string | null) => {
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, parentTaskId: parentTaskId || null, updatedAt: now } : task
      )
    );
  }, []);

  const deleteTask = useCallback((taskId: string) => {
    setTasks((prev) =>
      prev
        .filter((task) => task.id !== taskId)
        .map((task) =>
          task.parentTaskId === taskId ? { ...task, parentTaskId: null } : task
        )
    );
  }, []);

  return {
    tasks,
    isLoaded,
    createTask,
    updateTaskStatus,
    updateTaskPriority,
    updateTaskAssignee,
    addComment,
    linkParentTask,
    deleteTask,
  };
}
