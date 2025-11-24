import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';

import { db } from './firebase';
import type { Task, TaskDraft } from '../types/task';

const userTasksCollection = (userId: string) =>
  collection(db, 'users', userId, 'tasks');

// Helper function to convert Firestore Timestamp to Date or ISO string
const convertTimestamp = (timestamp: any): Date | null => {
  if (!timestamp) return null;
  if (timestamp instanceof Timestamp) {
    return timestamp.toDate();
  }
  if (timestamp?.toDate && typeof timestamp.toDate === 'function') {
    return timestamp.toDate();
  }
  if (timestamp instanceof Date) {
    return timestamp;
  }
  return null;
};

// Helper function to convert Firestore data to Task format
const convertTaskData = (docData: any, docId: string): Task => {
  const data = docData;
  const createdAt = convertTimestamp(data.createdAt);
  
  return {
    id: docId,
    title: data.title || '',
    description: data.description || '',
    category: data.category || 'Personal',
    dueDate: data.dueDate || new Date().toISOString(),
    status: data.status || 'pending',
    priority: data.priority || 'medium',
    createdAt: createdAt || new Date(),
  };
};

export const subscribeToTasks = (
  userId: string,
  onChange: (tasks: Task[]) => void,
  onError: (error: Error) => void,
) => {
  if (!userId) {
    onError(new Error('User ID is required'));
    return () => {};
  }

  try {
    const tasksQuery = query(
      userTasksCollection(userId),
      orderBy('createdAt', 'desc'),
    );

    return onSnapshot(
      tasksQuery,
      snapshot => {
        try {
          const tasks = snapshot.docs.map(docSnapshot => {
            const data = docSnapshot.data();
            return convertTaskData(data, docSnapshot.id);
          });

          onChange(tasks);
        } catch (err) {
          console.error('Error converting tasks:', err);
          onError(err instanceof Error ? err : new Error('Failed to convert tasks'));
        }
      },
      err => {
        console.error('Firestore subscription error:', err);
        onError(err instanceof Error ? err : new Error('Failed to subscribe to tasks'));
      },
    );
  } catch (err) {
    console.error('Error setting up subscription:', err);
    onError(err instanceof Error ? err : new Error('Failed to set up subscription'));
    return () => {};
  }
};

export const subscribeToTask = (
  userId: string,
  taskId: string,
  onChange: (task: Task | null) => void,
  onError: (error: Error) => void,
) => {
  if (!userId || !taskId) {
    onError(new Error('User ID and Task ID are required'));
    return () => {};
  }

  try {
    const taskRef = doc(db, 'users', userId, 'tasks', taskId);
    return onSnapshot(
      taskRef,
      snapshot => {
        try {
          if (!snapshot.exists()) {
            onChange(null);
            return;
          }

          const data = snapshot.data();
          const task = convertTaskData(data, snapshot.id);
          onChange(task);
        } catch (err) {
          console.error('Error converting task:', err);
          onError(err instanceof Error ? err : new Error('Failed to convert task'));
        }
      },
      err => {
        console.error('Firestore subscription error:', err);
        onError(err instanceof Error ? err : new Error('Failed to subscribe to task'));
      },
    );
  } catch (err) {
    console.error('Error setting up subscription:', err);
    onError(err instanceof Error ? err : new Error('Failed to set up subscription'));
    return () => {};
  }
};

export const createTask = async (userId: string, task: TaskDraft) => {
  if (!userId) {
    throw new Error('User ID is required');
  }

  if (!task.title || !task.title.trim()) {
    throw new Error('Task title is required');
  }

  try {
    // Ensure all required fields are present
    const payload = {
      title: task.title.trim(),
      description: task.description?.trim() || '',
      category: task.category || 'Personal',
      dueDate: task.dueDate || new Date().toISOString(),
      status: task.status || 'pending',
      priority: task.priority || 'medium',
      createdAt: serverTimestamp(),
    };

    console.log('Creating task with payload:', payload);
    const docRef = await addDoc(userTasksCollection(userId), payload);
    console.log('Task created with ID:', docRef.id);
    return docRef;
  } catch (error) {
    console.error('Error creating task:', error);
    throw error instanceof Error
      ? error
      : new Error('Failed to create task. Please check your Firestore rules and connection.');
  }
};

export const updateTask = async (
  userId: string,
  taskId: string,
  updates: Partial<TaskDraft>,
) => {
  if (!userId || !taskId) {
    throw new Error('User ID and Task ID are required');
  }

  try {
    // Clean up the updates object
    const cleanUpdates: any = {};
    
    if (updates.title !== undefined) {
      cleanUpdates.title = updates.title.trim();
    }
    if (updates.description !== undefined) {
      cleanUpdates.description = updates.description.trim();
    }
    if (updates.category !== undefined) {
      cleanUpdates.category = updates.category;
    }
    if (updates.dueDate !== undefined) {
      cleanUpdates.dueDate = updates.dueDate;
    }
    if (updates.status !== undefined) {
      cleanUpdates.status = updates.status;
    }
    if (updates.priority !== undefined) {
      cleanUpdates.priority = updates.priority;
    }

    console.log('Updating task:', taskId, 'with:', cleanUpdates);
    const taskRef = doc(db, 'users', userId, 'tasks', taskId);
    await updateDoc(taskRef, cleanUpdates);
    console.log('Task updated successfully');
  } catch (error) {
    console.error('Error updating task:', error);
    throw error instanceof Error
      ? error
      : new Error('Failed to update task. Please check your Firestore rules and connection.');
  }
};

export const deleteTask = async (userId: string, taskId: string) => {
  if (!userId || !taskId) {
    throw new Error('User ID and Task ID are required');
  }

  try {
    console.log('Deleting task:', taskId);
    const taskRef = doc(db, 'users', userId, 'tasks', taskId);
    await deleteDoc(taskRef);
    console.log('Task deleted successfully');
  } catch (error) {
    console.error('Error deleting task:', error);
    throw error instanceof Error
      ? error
      : new Error('Failed to delete task. Please check your Firestore rules and connection.');
  }
};

