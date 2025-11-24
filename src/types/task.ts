export type TaskStatus = 'pending' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

import type { Timestamp } from 'firebase/firestore';

export interface Task {
  id: string;
  title: string;
  description: string;
  category: string;
  dueDate: string;
  status: TaskStatus;
  priority?: TaskPriority;
  createdAt?: Date | Timestamp | null;
}

export interface TaskDraft
  extends Omit<Task, 'id' | 'createdAt'> {}

