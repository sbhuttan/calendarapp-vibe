import { Task } from '@/types/task';
import { supabase } from './supabase';

// Database operations for tasks
export class TaskService {
  static async getAllTasks(): Promise<Task[]> {
    try {
      console.log('Fetching tasks from Supabase...');
      
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase error:', error);
        console.log('Falling back to localStorage...');
        return this.getTasksFromLocalStorage();
      }

      console.log('Tasks fetched from Supabase:', data);
      return data?.map((task: {
        id: string;
        title: string;
        description?: string;
        due_date: string;
        completed: boolean;
        priority: string;
        created_at: string;
      }) => ({
        id: task.id,
        title: task.title,
        description: task.description,
        dueDate: task.due_date,
        completed: task.completed,
        priority: task.priority as 'high' | 'medium' | 'low',
        createdAt: new Date(task.created_at)
      })) || [];
    } catch (error) {
      console.error('Error fetching tasks:', error);
      console.log('Falling back to localStorage...');
      return this.getTasksFromLocalStorage();
    }
  }

  private static getTasksFromLocalStorage(): Task[] {
    try {
      const stored = localStorage.getItem('tasks');
      if (stored) {
        const tasks: Task[] = JSON.parse(stored);
        return tasks.map((task) => ({
          ...task,
          createdAt: new Date(task.createdAt)
        }));
      }
      return [];
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return [];
    }
  }

  static async createTask(task: Omit<Task, 'id'>): Promise<Task> {
    try {
      console.log('Creating task in Supabase:', task);
      
      const { data, error } = await supabase
        .from('tasks')
        .insert({
          title: task.title,
          description: task.description,
          due_date: task.dueDate,
          completed: task.completed,
          priority: task.priority,
        })
        .select()
        .single();

      if (error) {
        console.error('Supabase error:', error);
        console.log('Falling back to localStorage...');
        return this.createTaskInLocalStorage(task);
      }

      console.log('Task created in Supabase:', data);
      return {
        id: data.id,
        title: data.title,
        description: data.description,
        dueDate: data.due_date,
        completed: data.completed,
        priority: data.priority as 'high' | 'medium' | 'low',
        createdAt: new Date(data.created_at)
      };
    } catch (error) {
      console.error('Error creating task:', error);
      console.log('Falling back to localStorage...');
      return this.createTaskInLocalStorage(task);
    }
  }

  private static async createTaskInLocalStorage(task: Omit<Task, 'id'>): Promise<Task> {
    const newTask: Task = {
      ...task,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };

    const existing = await this.getTasksFromLocalStorage();
    const updated = [...existing, newTask];
    localStorage.setItem('tasks', JSON.stringify(updated));

    return newTask;
  }

  static async updateTask(id: string, updates: Partial<Task>): Promise<Task> {
    try {
      console.log('Updating task in Supabase:', id, updates);
      
      const updateData: Record<string, unknown> = {};
      if (updates.title) updateData.title = updates.title;
      if (updates.description !== undefined) updateData.description = updates.description;
      if (updates.dueDate) updateData.due_date = updates.dueDate;
      if (updates.completed !== undefined) updateData.completed = updates.completed;
      if (updates.priority) updateData.priority = updates.priority;

      const { data, error } = await supabase
        .from('tasks')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Supabase error:', error);
        console.log('Falling back to localStorage...');
        return this.updateTaskInLocalStorage(id, updates);
      }

      console.log('Task updated in Supabase:', data);
      return {
        id: data.id,
        title: data.title,
        description: data.description,
        dueDate: data.due_date,
        completed: data.completed,
        priority: data.priority as 'high' | 'medium' | 'low',
        createdAt: new Date(data.created_at)
      };
    } catch (error) {
      console.error('Error updating task:', error);
      console.log('Falling back to localStorage...');
      return this.updateTaskInLocalStorage(id, updates);
    }
  }

  private static async updateTaskInLocalStorage(id: string, updates: Partial<Task>): Promise<Task> {
    const existing = await this.getTasksFromLocalStorage();
    const taskIndex = existing.findIndex(task => task.id === id);
    
    if (taskIndex === -1) {
      throw new Error('Task not found');
    }

    const updatedTask = { ...existing[taskIndex], ...updates };
    existing[taskIndex] = updatedTask;
    localStorage.setItem('tasks', JSON.stringify(existing));

    return updatedTask;
  }

  static async deleteTask(id: string): Promise<void> {
    try {
      console.log('Deleting task from Supabase:', id);
      
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Supabase error:', error);
        console.log('Falling back to localStorage...');
        this.deleteTaskFromLocalStorage(id);
        return;
      }

      console.log('Task deleted from Supabase');
    } catch (error) {
      console.error('Error deleting task:', error);
      console.log('Falling back to localStorage...');
      this.deleteTaskFromLocalStorage(id);
    }
  }

  private static deleteTaskFromLocalStorage(id: string): void {
    try {
      const existing = JSON.parse(localStorage.getItem('tasks') || '[]');
      const filtered = existing.filter((task: Task) => task.id !== id);
      localStorage.setItem('tasks', JSON.stringify(filtered));
    } catch (error) {
      console.error('Error deleting task from localStorage:', error);
    }
  }
}
