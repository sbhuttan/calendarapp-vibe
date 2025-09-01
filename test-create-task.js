// Test script to debug the createTask issue
import { TaskService } from './src/lib/taskService.js';

const testTask = {
  title: 'Test Task',
  description: 'This is a test task description',
  dueDate: '2025-09-01',
  completed: false,
  priority: 'medium',
  createdAt: new Date()
};

console.log('Testing createTask...');
TaskService.createTask(testTask)
  .then(result => {
    console.log('Task created successfully:', result);
  })
  .catch(error => {
    console.error('Error creating task:', error);
  });
