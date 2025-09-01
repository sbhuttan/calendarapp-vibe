'use client';

import { useState } from 'react';
import { Task } from '@/types/task';
import TaskDetailsModal from './TaskDetailsModal';
import TaskListModal from './TaskListModal';

interface CalendarProps {
  tasks: Task[];
  onDateClick?: (date: Date) => void;
}

const getPriorityColor = (priority: 'high' | 'medium' | 'low', completed: boolean) => {
  if (completed) {
    return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 line-through';
  }
  
  switch (priority) {
    case 'high':
      return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    case 'medium':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
    case 'low':
      return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
    default:
      return 'bg-primary/10 text-primary dark:bg-primary/20';
  }
};

export default function Calendar({ tasks, onDateClick }: CalendarProps) {
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showTaskListModal, setShowTaskListModal] = useState(false);

  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  // Get first day of the month and number of days
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
  const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);
  const daysInMonth = lastDayOfMonth.getDate();
  const startingDayOfWeek = firstDayOfMonth.getDay();

  // Month names
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Days of week
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Create calendar grid
  const calendarDays = [];
  
  // Add empty cells for days before the first day of the month
  for (let i = 0; i < startingDayOfWeek; i++) {
    calendarDays.push(null);
  }
  
  // Add days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  // Get tasks for a specific date
  const getTasksForDate = (day: number) => {
    const dateString = new Date(currentYear, currentMonth, day).toISOString().split('T')[0];
    return tasks.filter(task => task.dueDate === dateString);
  };

  // Check if a date is today
  const isToday = (day: number) => {
    return day === today.getDate() && 
           currentMonth === today.getMonth() && 
           currentYear === today.getFullYear();
  };

  const handleDateClick = (day: number) => {
    const clickedDate = new Date(currentYear, currentMonth, day);
    const dayTasks = getTasksForDate(day);
    
    if (dayTasks.length > 0) {
      setSelectedDate(clickedDate);
      setShowTaskListModal(true);
    }
    
    if (onDateClick) {
      onDateClick(clickedDate);
    }
  };

  return (
    <div className="bg-card/80 backdrop-blur-sm border border-border rounded-xl p-6 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-card-foreground">
          {monthNames[currentMonth]} {currentYear}
        </h2>
        <div className="flex gap-1">
          <button className="p-1.5 hover:bg-accent rounded-lg transition-colors">
            <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button className="p-1.5 hover:bg-accent rounded-lg transition-colors">
            <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
      
      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1 mb-4">
        {/* Day headers */}
        {daysOfWeek.map(day => (
          <div key={day} className="p-2 text-center font-semibold text-muted-foreground text-xs uppercase tracking-wide">
            {day}
          </div>
        ))}
        
        {/* Calendar days */}
        {calendarDays.map((day, index) => {
          if (day === null) {
            return <div key={index} className="p-1 h-20"></div>;
          }
          
          const dayTasks = getTasksForDate(day);
          const isCurrentDay = isToday(day);
          
          return (
            <div
              key={day}
              onClick={() => handleDateClick(day)}
              className={`
                p-2 h-20 border border-border rounded-lg cursor-pointer transition-all duration-200 hover:shadow-sm hover:scale-[1.02]
                ${isCurrentDay 
                  ? 'bg-primary text-primary-foreground border-primary shadow-md ring-1 ring-ring' 
                  : dayTasks.length > 0 
                    ? 'bg-accent hover:bg-accent/80' 
                    : 'bg-card hover:bg-accent/50'
                }
                flex flex-col
              `}
            >
              <span className={`text-xs font-medium ${
                isCurrentDay 
                  ? 'text-primary-foreground' 
                  : 'text-card-foreground'
              }`}>
                {day}
              </span>
              
              {/* Task indicators */}
              <div className="flex-1 mt-1 space-y-0.5">
                {dayTasks.slice(0, 2).map((task) => (
                  <div
                    key={task.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedTask(task);
                      setShowModal(true);
                    }}
                    className={`
                      text-xs p-1 rounded truncate font-medium transition-all duration-200 cursor-pointer hover:opacity-80
                      ${isCurrentDay && !task.completed
                        ? 'bg-white/20 text-primary-foreground'
                        : getPriorityColor(task.priority, task.completed)
                      }
                    `}
                    title={`${task.title} (${task.priority} priority) - Click for details`}
                  >
                    {task.title}
                  </div>
                ))}
                {dayTasks.length > 2 && (
                  <div className={`text-xs font-medium ${
                    isCurrentDay ? 'text-primary-foreground/80' : 'text-muted-foreground'
                  }`}>
                    +{dayTasks.length - 2}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Legend */}
      <div className="flex flex-wrap gap-6 text-sm">
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 bg-primary rounded-lg shadow-sm"></div>
          <span className="text-muted-foreground font-medium">Today</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 bg-accent border border-border rounded-lg"></div>
          <span className="text-muted-foreground font-medium">Has Tasks</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 bg-green-100 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg"></div>
          <span className="text-muted-foreground font-medium">Completed</span>
        </div>
      </div>

      {/* Task Details Modal */}
      <TaskDetailsModal 
        task={selectedTask}
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setSelectedTask(null);
        }}
      />

      {/* Task List Modal */}
      <TaskListModal 
        date={selectedDate}
        tasks={selectedDate ? getTasksForDate(selectedDate.getDate()) : []}
        isOpen={showTaskListModal}
        onClose={() => {
          setShowTaskListModal(false);
          setSelectedDate(null);
        }}
        onTaskClick={(task) => {
          setShowTaskListModal(false);
          setSelectedTask(task);
          setShowModal(true);
        }}
      />
    </div>
  );
}
