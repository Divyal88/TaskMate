import type { Task } from './task';

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  TaskDetails: { taskId: string; initialTask?: Task };
};

export type AppTabParamList = {
  Home: undefined;
  Statistics: undefined;
  AddTask: undefined;
  Calendar: undefined;
  Completed: undefined;
  Settings: undefined;
};

