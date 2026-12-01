import type { Board } from "../board/board.types";
import type { BoardColumn } from "../column/column.types";

interface Task {
  id: string;
  title: string;
  columnId: string;
  description?: string;
  status: string;
  subtasks: Subtask[];
}
interface TaskStatusObjet {
  id: string;
  name: string;
}

interface Subtask {
  id: string;
  title: string;
  isCompleted: boolean;
}

type SubtaskInput = Omit<Subtask, "id"> & { id?: string };

type CreateTaskInput = {
  title: string;
  description: string | null;
  subtasks: SubtaskInput[];
  position: number;
};

type UpdateTaskInput = {
  title: string;
  description: string | null;
  subtasks: SubtaskInput[];
};

type UpdateTaskVariables = {
  taskId: string;
  data: UpdateTaskInput;
};

type CreateTaskVariables = {
  columnId: string;
  data: CreateTaskInput;
};

type updateTaskStatusVariables = {
  taskId: string;
  columnId: string;
};
type CreatedTask = {
  id: string;
  columnId: string;
  title: string;
  description: string | null;
  position: number;
};

type CreateTaskModalProps = {
  boardId: string;
  boardColumns: BoardColumn[];
};

type TaskDetailsModalProps = {
  task: Task;
  board: Board;
};

type DeleteTaskVariables = {
  taskId: string;
  boardId: string;
};

export type {
  Task,
  TaskStatusObjet,
  Subtask,
  SubtaskInput,
  CreateTaskInput,
  CreateTaskVariables,
  CreatedTask,
  UpdateTaskInput,
  updateTaskStatusVariables,
  UpdateTaskVariables,
  CreateTaskModalProps,
  TaskDetailsModalProps,
  DeleteTaskVariables,
};
