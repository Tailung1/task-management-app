import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createBoard, deleteBoard, getBoardDetails, getBoards, updateBoard } from "./board.api";
import type { Board, BoardSummary, CreateBoardInput, UpdateBoardInput } from "./board.types";
import useAuthContext from "../../contexts/AuthContext";

export const boardKeys = {
  all: ["boards"] as const,
  list: () => [...boardKeys.all, "list"] as const,
  detail: (boardId: string) => [...boardKeys.all, "detail", boardId] as const,
};

export function useBoards() {
  const { isAuthenticated } = useAuthContext();
  return useQuery({
    queryKey: boardKeys.list(),
    queryFn: getBoards,
    enabled: isAuthenticated,
    staleTime: Infinity,
  });
}

export function useCreateBoard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateBoardInput) => createBoard(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: boardKeys.list() });
    },
  });
}

export function useBoardDetails(boardId: string | undefined) {
  const { isAuthenticated } = useAuthContext();

  return useQuery({
    queryKey: boardKeys.detail(boardId ?? ""),
    queryFn: () => {
      if (!boardId) {
        throw new Error("A board ID is required to fetch board details");
      }
      return getBoardDetails(boardId);
    },
    enabled: isAuthenticated && Boolean(boardId),
    staleTime: Infinity,
  });
}

export function useUpdateBoard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateBoardInput) => updateBoard(input),
    onSuccess: (updatedBoard) => {
      queryClient.invalidateQueries({
        queryKey: boardKeys.detail(updatedBoard.id),
      });
      queryClient.invalidateQueries({ queryKey: boardKeys.list() });
    },
  });
}

export function useDeleteBoard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteBoard(id),

    onMutate: async (id: string) => {
      // Prevent in-flight fetches from overwriting the optimistic cache update.
      await Promise.all([
        queryClient.cancelQueries({ queryKey: boardKeys.list() }),
        queryClient.cancelQueries({ queryKey: boardKeys.detail(id) }),
      ]);

      const previousBoards = queryClient.getQueryData<BoardSummary[]>(boardKeys.list());
      const previousDetail = queryClient.getQueryData<Board>(boardKeys.detail(id));

      queryClient.setQueryData<BoardSummary[]>(boardKeys.list(), (boards) =>
        boards?.filter((board) => board.id !== id),
      );
      queryClient.removeQueries({ queryKey: boardKeys.detail(id), exact: true });

      // Preserve the previous cache values so onError can restore them if deletion fails.
      return { previousBoards, previousDetail };
    },

    onError: (_error, id, context) => {
      if (context?.previousBoards) {
        queryClient.setQueryData(boardKeys.list(), context.previousBoards);
      }
      if (context?.previousDetail) {
        queryClient.setQueryData(boardKeys.detail(id), context.previousDetail);
      }
    },
  });
}
