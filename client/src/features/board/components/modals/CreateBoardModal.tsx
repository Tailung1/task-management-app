import { useState, type SubmitEvent } from "react";
import { useModalContext } from "../../../../contexts/ModalContext";
import { Plus, X, GripVertical } from "lucide-react";
import { useCreateBoard } from "../../board.queries";
import { useNavigate } from "react-router-dom";
import type { BoardSummary } from "../../board.types";
import { getBoardPath } from "../../board.routing";

export default function CreateBoardModal() {
  const { setActiveModal } = useModalContext();
  const createBoard = useCreateBoard();
  const [boardName, setBoardName] = useState("");
  const [columns, setColumns] = useState(["Todo", "Doing", "Done"]);
  const navigate = useNavigate();

  function addColumn() {
    if (columns.length >= 50) return;
    setColumns((current) => [...current, ""]);
  }

  function updateColumn(index: number, value: string) {
    setColumns((current) => current.map((column, i) => (i === index ? value : column)));
  }

  function removeColumn(index: number) {
    setColumns((current) => current.filter((_, i) => i !== index));
  }
  function onSuccess(createdBoard: BoardSummary) {
    setActiveModal(null);
    navigate(getBoardPath(createdBoard));
  }

  function handleCreateBoard(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = boardName.trim();
    const columnNames = columns.map((column) => column.trim()).filter(Boolean);

    if (!name || createBoard.isPending) {
      return;
    }

    createBoard.mutate({ name, columns: columnNames }, { onSuccess });
  }

  return (
    <form
      onSubmit={handleCreateBoard}
      className='w-full max-w-130 overflow-hidden rounded-xl bg-white dark:bg-[#2B2C37]'
    >
      {/* Header */}
      <div className='flex items-start justify-between px-7 pt-7'>
        <div>
          <h2 className='text-xl font-bold tracking-tight text-[#20212C] dark:text-white'>
            Add New Board
          </h2>

          <p className='mt-1 text-sm text-gray-500 dark:text-[#828FA3]'>
            Create a board and set up its columns.
          </p>
        </div>

        <button
          onClick={() => setActiveModal(null)}
          type='button'
          className='rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-[#3E3F4E] dark:hover:text-white'
        >
          <X size={19} />
        </button>
      </div>

      {/* Content */}
      <div className='px-7 py-7'>
        <div>
          <label htmlFor='new-board-name' className='mb-2 block text-xs font-bold text-[#828FA3]'>
            BOARD NAME
          </label>

          <input
            id='new-board-name'
            value={boardName}
            maxLength={255}
            onChange={(e) => setBoardName(e.target.value)}
            placeholder='e.g. Website Redesign'
            className='
                h-11 w-full rounded-md border
                border-[#D9D9D9]
                bg-transparent px-4
                text-sm text-[#20212C]
                outline-none transition
                placeholder:text-[#828FA3]
                focus:border-[#E66A4E]
                focus:ring-1 focus:ring-[#E66A4E]
                dark:border-[#4B4C5C]
                dark:text-white
                dark:focus:border-[#F39A7E]
                dark:focus:ring-[#F39A7E]
              '
          />
        </div>

        {/* Columns */}
        <div className='mt-7'>
          <div className='mb-3 flex items-center justify-between'>
            <label className='text-xs font-bold text-[#828FA3]'>BOARD COLUMNS</label>

            <span className='text-xs text-[#828FA3]'>{columns.length} / 50</span>
          </div>

          <div className='space-y-2.5 max-h-30 pr-2 overflow-y-auto scrollbar [scrollbar-gutter:stable]'>
            {columns.map((column, index) => (
              <div
                key={index}
                className='
                    group flex items-center gap-2
                    rounded-md border
                    border-[#E4E4E7]
                    bg-[#FAFAFA]
                    p-1.5
                    transition
                    focus-within:border-[#E66A4E]
                    dark:border-[#454653]
                    dark:bg-[#20212C]
                    dark:focus-within:border-[#F39A7E]
                  '
              >
                <button
                  type='button'
                  className='cursor-grab  px-1.5 text-[#828FA3] opacity-0 transition group-hover:opacity-100'
                  aria-label='Reorder column'
                >
                  <GripVertical size={17} />
                </button>

                <input
                  value={column}
                  maxLength={255}
                  aria-label={`Column name ${index + 1}`}
                  onChange={(e) => updateColumn(index, e.target.value)}
                  placeholder={`Column ${index + 1}`}
                  className='
                      min-w-0 flex-1
                      bg-transparent
                      px-1
                      py-2
                      text-sm
                      text-[#20212C]
                      outline-none
                      placeholder:text-[#828FA3]
                      dark:text-white
                    '
                />

                <button
                  type='button'
                  onClick={() => removeColumn(index)}
                  className='
                      rounded-md p-2
                      text-[#828FA3]
                      transition
                      hover:bg-[#E66A4E]/10
                      hover:text-[#E66A4E]
                      dark:hover:bg-[#E66A4E]/10
                      dark:hover:text-[#F39A7E]
                    '
                  aria-label={`Remove ${column || "column"}`}
                >
                  <X size={17} />
                </button>
              </div>
            ))}
          </div>

          {/* Add column */}
          <button
            type='button'
            onClick={addColumn}
            disabled={columns.length >= 50}
            className='
                mt-3 flex w-full items-center justify-center
                gap-2 rounded-md
                border border-dashed
                border-[#D9D9D9]
                py-2.5
                text-sm font-bold
                text-[#E66A4E]
                transition
                hover:border-[#E66A4E]
                hover:bg-[#E66A4E]/5
                dark:border-[#4B4C5C]
                dark:text-[#F39A7E]
                dark:hover:border-[#F39A7E]
                dark:hover:bg-[#E66A4E]/10
                disabled:cursor-not-allowed disabled:opacity-60
              '
          >
            <Plus size={16} />
            Add New Column
          </button>
        </div>
        {createBoard.isError && (
          <p className='mt-3 text-sm text-red-500' role='alert'>
            {createBoard.error.message}
          </p>
        )}
      </div>

      <div className='bg-[#F8F8F8] px-7 py-5 dark:bg-[#20212C]'>
        <button
          type='submit'
          disabled={!boardName.trim() || createBoard.isPending}
          className='
              w-full rounded-full
              bg-[#E66A4E]
              py-3
              text-sm font-bold text-white
              transition
              hover:bg-[#F39A7E]
              active:scale-[0.99]
              disabled:cursor-not-allowed disabled:opacity-60
            '
        >
          {createBoard.isPending ? "Creating..." : "Create New Board"}
        </button>
      </div>
    </form>
  );
}
