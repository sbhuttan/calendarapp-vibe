export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate: string;
  completed: boolean;
  createdAt: Date;
  priority: 'high' | 'medium' | 'low';
}
