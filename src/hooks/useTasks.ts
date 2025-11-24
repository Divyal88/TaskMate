import { useEffect, useState } from 'react';

import { subscribeToTasks } from '../services/firestore';
import type { Task } from '../types/task';

interface UseTasksResult {
  tasks: Task[];
  loading: boolean;
  error: string | null;
}

export const useTasks = (userId?: string | null): UseTasksResult => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setTasks([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const unsubscribe = subscribeToTasks(
      userId,
      nextTasks => {
        setTasks(nextTasks);
        setLoading(false);
      },
      err => {
        setError(err.message);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [userId]);

  return { tasks, loading, error };
};

