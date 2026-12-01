import { TaskItem, TaskPriority, TaskStatus, TeamMember } from "../types/task";

export const TASK_CATEGORIES: string[] = [
  "General",
  "Engineering",
  "Design",
  "Bug",
  "Feature",
  "Operations",
  "Documentation",
];

export const TASK_STATUSES: TaskStatus[] = [
  "Todo",
  "In Progress",
  "In Review",
  "Done",
  "Archived",
];

export const TASK_PRIORITIES: TaskPriority[] = ["Low", "Medium", "High"];

export const TEAM_MEMBERS: TeamMember[] = [
  { id: "u-1", name: "Alex Rivera", role: "Product Lead", avatarColor: "bg-blue-600" },
  { id: "u-2", name: "Maya Chen", role: "Frontend Engineer", avatarColor: "bg-emerald-600" },
  { id: "u-3", name: "Jordan Patel", role: "Backend Engineer", avatarColor: "bg-violet-600" },
  { id: "u-4", name: "Samira Khan", role: "UI/UX Designer", avatarColor: "bg-amber-600" },
];

export const CURRENT_USER: TeamMember = TEAM_MEMBERS[0];

export const INITIAL_TASKS: TaskItem[] = [
  {
    id: "TSK-1001",
    title: "Design Kanban board drag-and-drop interactions",
    description:
      "Implement smooth drag-and-drop status transitions across Todo, In Progress, In Review, and Done columns with clear visual drop targets.",
    status: "In Progress",
    priority: "High",
    category: "Design",
    assignee: TEAM_MEMBERS[3],
    reporter: TEAM_MEMBERS[0],
    createdAt: "2026-11-28T09:30:00.000Z",
    updatedAt: "2026-11-30T14:15:00.000Z",
    parentTaskId: null,
    attachments: [],
    comments: [
      {
        id: "c-1",
        author: "Alex Rivera",
        authorRole: "Product Lead",
        message: "Make sure the drag overlay tilts slightly and highlights the target column.",
        createdAt: "2026-11-29T11:00:00.000Z",
      },
      {
        id: "c-2",
        author: "Samira Khan",
        authorRole: "UI/UX Designer",
        message: "Added ring highlight and smooth card elevation on drag.",
        createdAt: "2026-11-30T14:15:00.000Z",
      },
    ],
  },
  {
    id: "TSK-1002",
    title: "Add multi-criteria filter bar with date presets",
    description:
      "Support filtering tasks by search query, status, priority, category, assignee, and date presets (Today, This Week, This Month, Custom).",
    status: "Todo",
    priority: "Medium",
    category: "Feature",
    assignee: TEAM_MEMBERS[1],
    reporter: TEAM_MEMBERS[0],
    createdAt: "2026-11-29T08:00:00.000Z",
    updatedAt: "2026-11-29T08:00:00.000Z",
    parentTaskId: null,
    attachments: [],
    comments: [
      {
        id: "c-3",
        author: "Alex Rivera",
        authorRole: "Product Lead",
        message: "Keep the filter count badge visible on the Filters button.",
        createdAt: "2026-11-29T08:00:00.000Z",
      },
    ],
  },
  {
    id: "TSK-1003",
    title: "Fix attachment preview modal scroll locking",
    description:
      "Prevent background page scrolling when the task detail modal or attachment preview is open on smaller viewports.",
    status: "In Review",
    priority: "High",
    category: "Bug",
    assignee: TEAM_MEMBERS[2],
    reporter: TEAM_MEMBERS[1],
    createdAt: "2026-11-26T12:00:00.000Z",
    updatedAt: "2026-12-01T08:30:00.000Z",
    parentTaskId: "TSK-1001",
    attachments: [],
    comments: [
      {
        id: "c-4",
        author: "Jordan Patel",
        authorRole: "Backend Engineer",
        message: "Updated modal container overflow and tested on mobile & desktop.",
        createdAt: "2026-12-01T08:30:00.000Z",
      },
    ],
  },
  {
    id: "TSK-1004",
    title: "Set up local persistence for task comments & subtasks",
    description:
      "Persist tasks, comments, and parent-child task links in localStorage so changes survive page reloads.",
    status: "Done",
    priority: "Low",
    category: "Engineering",
    assignee: TEAM_MEMBERS[1],
    reporter: TEAM_MEMBERS[0],
    createdAt: "2026-11-24T10:00:00.000Z",
    updatedAt: "2026-11-27T16:45:00.000Z",
    parentTaskId: null,
    attachments: [],
    comments: [
      {
        id: "c-5",
        author: "Maya Chen",
        authorRole: "Frontend Engineer",
        message: "Done! Added useTasks hook with localStorage sync.",
        createdAt: "2026-11-27T16:45:00.000Z",
      },
    ],
  },
];
