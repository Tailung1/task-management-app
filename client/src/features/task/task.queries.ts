import { useMutation, useQueryClient } from "@tanstack/react-query";
import { boardKeys } from "../board/board.queries";
import type { Board } from "../board/board.types";
import { useModalContext } from "../../contexts/ModalContext";
import { createTask, updateTask, deleteTask, updateTaskStatus } from "./task.api";
import type {
  CreateTaskVariables,
  UpdateTaskVariables,
  DeleteTaskVariables,
  UpdateTaskStatusVariables,
  Task,
} from "./task.types";

export const useCreateTask = (boardId: string) => {
  const queryClient = useQueryClient();
  const { setActiveTaskId } = useModalContext();
  const queryKey = boardKeys.detail(boardId);

  return useMutation({
    onMutate: async (input: CreateTaskVariables) => {
      await queryClient.cancelQueries({ queryKey });

      const previousBoard = queryClient.getQueryData<Board>(queryKey);
      const optimisticTaskId = crypto.randomUUID();

      queryClient.setQueryData<Board>(queryKey, (board) =>
        board
          ? {
              ...board,
              columns: board.columns.map((column) =>
                column.id === input.columnId
                  ? {
                      ...column,
                      tasks: [
                        ...column.tasks,
                        {
                          id: optimisticTaskId,
                          title: input.data.title,
                          description: input.data.description ?? undefined,
                          position: input.data.position,
                          subtasks: input.data.subtasks.map((subtask) => ({
                            ...subtask,
                            id: subtask.id ?? crypto.randomUUID(),
                          })),
                          columnId: input.columnId,
                          status: "todo",
                        },
                      ],
                    }
                  : column,
              ),
            }
          : board,
      );

      return { previousBoard, optimisticTaskId };
    },

    mutationFn: (input: CreateTaskVariables) => createTask(input),

    onSuccess: (createdTask, _input, context) => {
      if (!context) return;

      queryClient.setQueryData<Board>(queryKey, (board) =>
        board
          ? {
              ...board,
              columns: board.columns.map((column) => ({
                ...column,
                tasks: column.tasks.map((task) =>
                  task.id === context.optimisticTaskId
                    ? {
                        ...task,
                        id: createdTask.id,
                        columnId: createdTask.columnId,
                        title: createdTask.title,
                        description: createdTask.description ?? undefined,
                      }
                    : task,
                ),
              })),
            }
          : board,
      );
      setActiveTaskId((taskId) =>
        taskId === context.optimisticTaskId ? createdTask.id : taskId,
      );
    },

    onError: (_error, _input, context) => {
      if (context?.previousBoard) {
        queryClient.setQueryData(queryKey, context.previousBoard);
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });
};

export const useUpdateTask = (boardId: string) => {
  const queryClient = useQueryClient();
  const queryKey = boardKeys.detail(boardId);

  return useMutation({
    onMutate: async (input: UpdateTaskVariables) => {
      await queryClient.cancelQueries({ queryKey });

      const previousBoard = queryClient.getQueryData<Board>(queryKey);
      queryClient.setQueryData<Board>(queryKey, (board) =>
        board
          ? {
              ...board,
              columns: board.columns.map((column) => ({
                ...column,
                tasks: column.tasks.map((task) =>
                  task.id === input.taskId
                    ? {
                        ...task,
                        title: input.data.title,
                        description: input.data.description ?? "",
                        subtasks: input.data.subtasks.map((subtask) => ({
                          ...subtask,
                          id: subtask.id ?? crypto.randomUUID(),
                        })),
                      }
                    : task,
                ),
              })),
            }
          : board,
      );

      return { previousBoard };
    },
    mutationFn: (input: UpdateTaskVariables) => updateTask(input),
    onError: (_error, _input, context) => {
      if (context?.previousBoard) {
        queryClient.setQueryData(queryKey, context.previousBoard);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });
};

export const useUpdateTaskStatus = (boardId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    onMutate: async (input: UpdateTaskStatusVariables) => {
      const queryKey = boardKeys.detail(boardId);
      await queryClient.cancelQueries({ queryKey });

      const previousBoard = queryClient.getQueryData<Board>(queryKey);
      queryClient.setQueryData<Board>(queryKey, (board) => {
        // Returning undefined skips the cache update and preserves existing data.
        if (!board) return board;

        let movedTask: Task | undefined;

        const columns = board.columns.map((column) => {
          const task = column.tasks.find((task) => task.id === input.taskId);

          if (task) {
            movedTask = { ...task, columnId: input.columnId };

            return {
              ...column,
              tasks: column.tasks.filter((task) => task.id !== input.taskId),
            };
          }

          return column;
        });

        if (!movedTask) return board;

        return {
          ...board,
          columns: columns.map((column) =>
            column.id === input.columnId
              ? { ...column, tasks: [...column.tasks, movedTask!] }
              : column,
          ),
        };
      });

      return { previousBoard };
    },

    mutationFn: (input: UpdateTaskStatusVariables) => updateTaskStatus(input),
    onError: (_error, _input, context) => {
      if (context?.previousBoard) {
        queryClient.setQueryData(boardKeys.detail(boardId), context.previousBoard);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: boardKeys.detail(boardId) });
    },
  });
};

export const useDeleteTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    onMutate: async ({ taskId, boardId }: DeleteTaskVariables) => {
      const queryKey = boardKeys.detail(boardId);

      await queryClient.cancelQueries({ queryKey });

      const previousBoard = queryClient.getQueryData<Board>(queryKey);

      queryClient.setQueryData<Board>(queryKey, (board) =>
        board
          ? {
              ...board,
              columns: board.columns.map((column) => ({
                ...column,
                tasks: column.tasks.filter((task) => task.id !== taskId),
              })),
            }
          : board,
      );

      return { previousBoard };
    },

    mutationFn: ({ taskId }: DeleteTaskVariables) => deleteTask(taskId),

    onError: (_error, { boardId }, context) => {
      if (context?.previousBoard) {
        queryClient.setQueryData(boardKeys.detail(boardId), context.previousBoard);
      }
    },

    onSettled: (_, _error, { boardId }) => {
      queryClient.invalidateQueries({ queryKey: boardKeys.detail(boardId) });
    },
  });
};
