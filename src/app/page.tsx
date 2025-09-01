'use client';

import { useState, useEffect } from 'react';
import { Task } from '@/types/task';
import Calendar from '@/components/Calendar';
import Confetti from '@/components/Confetti';
import { useTasks } from '@/hooks/useTasks';

export default function Home() {
  const {
    tasks,
    loading,
    error,
    createTask,
    deleteTask: removeTask,
    toggleTask,
    updateTaskPriority,
  } = useTasks();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);
  const [editingTask, setEditingTask] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !dueDate) {
      return;
    }

    try {
      await createTask({
        title: title.trim(),
        description: description.trim() || undefined,
        dueDate,
        priority: 'medium',
      });
      setTitle('');
      setDescription('');
      setDueDate('');
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  const handleToggleTask = async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (task && !task.completed) {
      setShowConfetti(true);
    }
    await toggleTask(id);
  };

  const handleDeleteTask = async (id: string) => {
    await removeTask(id);
  };

  const handleUpdateTaskPriority = async (id: string, priority: 'high' | 'medium' | 'low') => {
    await updateTaskPriority(id, priority);
    setEditingTask(null);
  };

  const getPriorityColor = (priority: 'high' | 'medium' | 'low') => {
    switch (priority) {
      case 'high':
        return 'text-red-600 bg-red-50 dark:bg-red-950/20 dark:text-red-400';
      case 'medium':
        return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-950/20 dark:text-yellow-400';
      case 'low':
        return 'text-green-600 bg-green-50 dark:bg-green-950/20 dark:text-green-400';
      default:
        return 'text-gray-600 bg-gray-50 dark:bg-gray-950/20 dark:text-gray-400';
    }
  };

  const getPriorityIcon = (priority: 'high' | 'medium' | 'low') => {
    switch (priority) {
      case 'high':
        return (
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.293l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z" clipRule="evenodd" />
          </svg>
        );
      case 'medium':
        return (
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
          </svg>
        );
      case 'low':
        return (
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v3.586L7.707 9.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 10.586V7z" clipRule="evenodd" />
          </svg>
        );
    }
  };

  // Close priority editor when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      setEditingTask(null);
    };

    if (editingTask) {
      document.addEventListener('click', handleClickOutside);
    }

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [editingTask]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-blue-950">
      <div className="max-w-6xl mx-auto p-4 md:p-6">
        <Confetti 
          isActive={showConfetti} 
          onComplete={() => setShowConfetti(false)} 
        />
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Task Manager
          </h1>
          <p className="text-muted-foreground">
            Stay organized and celebrate your wins
          </p>
        </div>
        
        {/* Task Creation Form */}
        <div className="mb-6">
          <div className="bg-card/80 backdrop-blur-sm border border-border rounded-xl p-6 shadow-lg">
            <h2 className="text-xl font-semibold mb-4 text-card-foreground">Create New Task</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex-1 min-w-0">
                  <label htmlFor="title" className="block text-sm font-medium mb-2 text-card-foreground">
                    Task Title
                  </label>
                  <input
                    type="text"
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full p-3 bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all duration-200 text-foreground placeholder:text-muted-foreground"
                    placeholder="What needs to be done?"
                    required
                  />
                </div>
                
                <div className="w-full sm:w-48 flex-shrink-0">
                  <label htmlFor="dueDate" className="block text-sm font-medium mb-2 text-card-foreground">
                    Due Date
                  </label>
                  <input
                    type="date"
                    id="dueDate"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full p-3 bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all duration-200 text-foreground"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label htmlFor="description" className="block text-sm font-medium mb-2 text-card-foreground">
                  Description (Optional)
                </label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full p-3 bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all duration-200 text-foreground placeholder:text-muted-foreground resize-none"
                  placeholder="Add more details about this task..."
                />
              </div>
              
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="w-full sm:w-auto flex-shrink-0 bg-primary text-primary-foreground px-6 py-3 rounded-lg hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 whitespace-nowrap"
                >
                  Add Task
                </button>
              </div>
            </form>
          </div>
        </div>

      {/* Task List */}
      <div className="mb-8">
        <div className="bg-card/80 backdrop-blur-sm border border-border rounded-xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-card-foreground">Your Tasks</h2>
            <span className="bg-secondary text-secondary-foreground px-3 py-1 rounded-full text-sm font-medium">
              {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
            </span>
          </div>
          
          {tasks.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-3 bg-muted rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-base font-medium text-muted-foreground mb-1">No tasks yet</h3>
              <p className="text-sm text-muted-foreground">Create your first task above to get started!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {tasks
                .sort((a, b) => {
                  const priorityOrder = { high: 3, medium: 2, low: 1 };
                  return priorityOrder[b.priority] - priorityOrder[a.priority];
                })
                .map((task) => (
                <div 
                  key={task.id} 
                  className={`
                    group p-4 border border-border rounded-lg transition-all duration-200 hover:shadow-md relative
                    ${task.completed 
                      ? 'bg-muted/50 border-muted' 
                      : 'bg-card hover:bg-accent/50'
                    }
                  `}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start space-x-3 flex-1 min-w-0">
                      <div className="relative flex-shrink-0 mt-1">
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => handleToggleTask(task.id)}
                          className="w-4 h-4 rounded border-2 border-border text-primary focus:ring-2 focus:ring-ring transition-all duration-200"
                        />
                        {task.completed && (
                          <svg className="w-2.5 h-2.5 absolute top-0.5 left-0.5 text-primary" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                      <div 
                        className="flex-1 min-w-0 cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingTask(editingTask === task.id ? null : task.id);
                        }}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                          <h3 className={`font-medium transition-all duration-200 break-words ${
                            task.completed 
                              ? 'line-through text-muted-foreground' 
                              : 'text-card-foreground group-hover:text-primary'
                          }`}>
                            {task.title}
                          </h3>
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium self-start sm:self-auto flex-shrink-0 ${getPriorityColor(task.priority)}`}>
                            {getPriorityIcon(task.priority)}
                            {task.priority}
                          </span>
                        </div>
                        {task.description && (
                          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                            {task.description}
                          </p>
                        )}
                        <p className="text-sm text-muted-foreground mt-1">
                          Due: {new Date(task.dueDate).toLocaleDateString('en-US', { 
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950 p-2 rounded-lg transition-all duration-200 flex-shrink-0"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                  
                  {/* Priority Selection Dropdown */}
                  {editingTask === task.id && (
                    <div 
                      className="mt-3 p-3 bg-accent/50 rounded-lg border border-border"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <p className="text-sm font-medium text-card-foreground mb-2">Set Priority:</p>
                      <div className="flex flex-wrap gap-2">
                        {(['high', 'medium', 'low'] as const).map((priority) => (
                          <button
                            key={priority}
                            onClick={() => handleUpdateTaskPriority(task.id, priority)}
                            className={`
                              flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 flex-shrink-0
                              ${task.priority === priority 
                                ? getPriorityColor(priority) + ' ring-2 ring-current ring-opacity-20' 
                                : 'text-muted-foreground bg-muted hover:bg-accent'
                              }
                            `}
                          >
                            {getPriorityIcon(priority)}
                            {priority.charAt(0).toUpperCase() + priority.slice(1)}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Calendar Section */}
      <div>
        <Calendar tasks={tasks} />
      </div>
      </div>
    </div>
  );
}
