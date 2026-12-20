import { useQueryClient } from "@tanstack/react-query";
import { useModalContext } from "../../../../contexts/ModalContext";
import type { Board } from "../../board.types";
import { boardKeys, useDeleteBoard } from "../../board.queries";
import { useNavigate } from "react-router-dom";
import { getBoardPath } from "../../board.routing";

export default function DeleteBoardModal({ board }: { board: Board }) {
  const { setActiveModal } = useModalContext();
  const deleteBoard = useDeleteBoard();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  function handleDelete(id: string) {
    if (deleteBoard.isPending) return;

    deleteBoard.mutate(id, {
      onSuccess: () => {
        setActiveModal(null);

        const boards = queryClient.getQueryData<Board[]>(boardKeys.list()) ?? [];
        const nextBoard = boards.find((board) => board.id !== id);

        if (nextBoard) {
          navigate(getBoardPath(nextBoard), { replace: true });
        } else {
          navigate("/");
        }
      },
    });
  }

  return (
    <div className='w-full max-w-130 rounded-xl bg-white p-6 shadow-2xl dark:bg-[#2B2C37]'>
      <h2 className='mb-6 text-lg font-bold text-[#EA5555]'>Delete this board?</h2>

      <p className='mb-6 text-sm leading-relaxed text-[#828FA3]'>
        Are you sure you want to delete this board? This action will remove all columns and tasks
        within it. This action cannot be undone.
      </p>

      {deleteBoard.isError && (
        <p className='mb-4 text-sm text-red-500' role='alert'>
          {deleteBoard.error.message}
        </p>
      )}

      <div className='flex flex-col gap-3'>
        <button
          type='button'
          onClick={() => handleDelete(board.id)}
          disabled={deleteBoard.isPending}
          className='w-full cursor-pointer rounded-full bg-[#EA5555] py-3 text-sm font-bold text-white transition-colors hover:bg-[#FF6B6B] disabled:cursor-not-allowed disabled:opacity-60'
        >
          {deleteBoard.isPending ? "Deleting..." : "Delete"}
        </button>

        <button
          type='button'
          onClick={() => setActiveModal(null)}
          disabled={deleteBoard.isPending}
          className='w-full cursor-pointer rounded-full bg-[#E4E4E7] py-3 text-sm font-bold text-[#20212C] transition-colors hover:bg-[#D4D4D8] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#4B4C5C] dark:text-white dark:hover:bg-[#5A5B6B]'
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
