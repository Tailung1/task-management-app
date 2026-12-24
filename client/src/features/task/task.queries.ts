import { useMutation, useQueryClient } from "@tanstack/react-query";
import { boardKeys } from "../board/board.queries";
import type { Board } from "../board/board.types";
import { createTask, updateTask, deleteTask, updateTaskStatus } from "./task.api";
import type {
  CreateTaskVariables,
  UpdateTaskVariables,
  DeleteTaskVariables,
  UpdateTaskStatusVariables,
} from "./task.types";

export const useCreateTask = (boardId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTaskVariables) => createTask(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: boardKeys.detail(boardId) });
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
    mutationFn: (input: UpdateTaskStatusVariables) => updateTaskStatus(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: boardKeys.detail(boardId) });
    },
  });
};

export const useDeleteTask = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId }: DeleteTaskVariables) => deleteTask(taskId),
    onSuccess: (_, { boardId }) => {
      queryClient.invalidateQueries({ queryKey: boardKeys.detail(boardId) });
    },
  });
};
