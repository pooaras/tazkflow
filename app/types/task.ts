export type TaskStatus = "Todo" | "In Progress" | "In Review" | "Done" | "Archived";

export type TaskPriority = "Low" | "Medium" | "High";

export interface TaskAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  url?: string;
}

export interface TaskComment {
  id: string;
  author: string;
  authorRole?: string;
  message: string;
  createdAt: string;
  attachments?: TaskAttachment[];
  systemEvent?: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  avatarColor?: string;
}

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  category: string;
  assignee: TeamMember | null;
  reporter: TeamMember;
  createdAt: string;
  updatedAt: string;
  dueDate?: string;
  parentTaskId?: string | null;
  attachments: TaskAttachment[];
  comments: TaskComment[];
}

export type DateFilterOption =
  | "all"
  | "today"
  | "this_week"
  | "this_month"
  | "last_month"
  | "custom";

export interface TaskFilters {
  search: string;
  category: string;
  status: string;
  priority: string;
  assigneeId: string;
  dateOption: DateFilterOption;
  startDate: string | null;
  endDate: string | null;
}
