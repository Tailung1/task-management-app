import { useState } from "react";
import { Check, ChevronDown, EllipsisVertical, X } from "lucide-react";
import { useModalContext } from "../../../contexts/ModalContext";
import type { TaskDetailsModalProps } from "../task.types";
import { useUpdateTask, useUpdateTaskStatus } from "../task.queries";

export default function TaskDetailsModal({ task, board }: TaskDetailsModalProps) {
  const { setActiveModal } = useModalContext();
  const [subtasks, setSubtasks] = useState(task.subtasks);
  const updateTaskMutation = useUpdateTask(board.id);
  const updateTaskStatusMutation = useUpdateTaskStatus(board.id);
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [showTaskMenu, setShowTaskMenu] = useState(false);

  const currentColumn = board.columns.find((column) => column.id === task.columnId);

  const completedCount = subtasks.filter((subtask) => subtask.isCompleted).length;

  const toggleSubtask = (id: string) => {
    if (updateTaskMutation.isPending) return;

    const updatedSubtasks = subtasks.map((subtask) =>
      subtask.id === id ? { ...subtask, isCompleted: !subtask.isCompleted } : subtask,
    );
    setSubtasks(updatedSubtasks);
    updateTaskMutation.mutate(
      {
        taskId: task.id,
        data: {
          title: task.title,
          description: task.description ?? null,
          subtasks: updatedSubtasks,
        },
      },
      {
        onError: () => setSubtasks(subtasks),
      },
    );
  };

  const handleTaskStatusUpdate = (columnId: string) => {
    updateTaskStatusMutation.mutate(
      { taskId: task.id, columnId },
      { onSuccess: () => setActiveModal(null) },
    );
  };

  return (
    <div className='w-full max-w-lg rounded-lg bg-white p-6 shadow-xl dark:bg-[#2B2C37]'>
      <div className='flex items-start justify-between gap-4'>
        <div>
          <h2 className='text-lg font-bold text-[#20212C] dark:text-white'>{task.title}</h2>

          <p className='mt-1 text-sm text-gray-500 dark:text-gray-400'>From {board.name}</p>
        </div>

        <div className='relative flex items-center gap-1'>
          <button
            type='button'
            aria-label='Close task details'
            onClick={() => setActiveModal(null)}
            className='text-gray-500 transition hover:text-gray-800 dark:text-gray-400 dark:hover:text-white'
          >
            <X size={27} aria-hidden='true' />
          </button>
          <button
            type='button'
            aria-label='Task options'
            aria-expanded={showTaskMenu}
            aria-controls={showTaskMenu ? "task-options-menu" : undefined}
            onClick={() => setShowTaskMenu((current) => !current)}
            className='text-gray-500 transition hover:text-gray-800 dark:text-gray-400 dark:hover:text-white'
          >
            <EllipsisVertical size={27} aria-hidden='true' />
          </button>

          {showTaskMenu && (
            <div
              id='task-options-menu'
              className='absolute right-0 top-full z-20 mt-2 w-36 overflow-hidden rounded-md bg-white py-1 shadow-lg dark:bg-[#20212C]'
            >
              <button
                onClick={() => setActiveModal("edit-task")}
                type='button'
                className='w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-white dark:hover:bg-[#2B2C37]'
              >
                Edit task
              </button>

              <button
                onClick={() => setActiveModal("delete-task")}
                type='button'
                className='w-full px-4 py-2 text-left text-sm text-red-500 hover:bg-gray-100 dark:hover:bg-[#2B2C37]'
              >
                Delete task
              </button>
            </div>
          )}
        </div>
      </div>

      <div className='mt-6'>
        <p className='mb-3 text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400'>
          Subtasks ({completedCount} of {subtasks.length})
        </p>

        {task.description && (
          <p className='mb-4 text-sm text-gray-500 dark:text-gray-400'>{task.description}</p>
        )}

        {updateTaskMutation.isError && (
          <p className='mb-3 text-sm text-red-500' role='alert'>
            {updateTaskMutation.error.message}
          </p>
        )}

        <div className='space-y-2'>
          {subtasks.map((subtask) => {
            const isCompleted = subtask.isCompleted;

            return (
              <button
                key={subtask.id}
                type='button'
                aria-pressed={isCompleted}
                onClick={() => toggleSubtask(subtask.id)}
                className='flex w-full items-center gap-3 rounded bg-[#F4F4F5] px-3 py-3 text-left transition hover:bg-[#EDEDED] dark:bg-[#20212C] dark:hover:bg-[#262735]'
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border ${
                    isCompleted
                      ? "border-[#E66A4E] bg-[#E66A4E]"
                      : "border-gray-300 bg-white dark:border-gray-600 dark:bg-[#2B2C37]"
                  }`}
                >
                  {isCompleted && (
                    <Check size={12} strokeWidth={3} className='text-white' aria-hidden='true' />
                  )}
                </span>

                <span
                  className={`text-sm font-medium ${
                    isCompleted ? "text-gray-400 line-through" : "text-[#20212C] dark:text-white"
                  }`}
                >
                  {subtask.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className='relative mt-6'>
        <p className='mb-2 text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400'>
          Current Status
        </p>

        <button
          type='button'
          aria-expanded={showStatusMenu}
          aria-controls={showStatusMenu ? "task-status-menu" : undefined}
          onClick={() => setShowStatusMenu((current) => !current)}
          className='flex w-full items-center justify-between rounded border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-[#20212C] dark:border-gray-600 dark:bg-[#2B2C37] dark:text-white'
        >
          {currentColumn?.name ?? "Unknown column"}

          <ChevronDown
            size={18}
            aria-hidden='true'
            className={`transition-transform ${showStatusMenu ? "rotate-180" : ""}`}
          />
        </button>

        {showStatusMenu && (
          <div
            id='task-status-menu'
            className='absolute left-0 right-0 bottom-0 z-10 rounded-md border border-gray-200 bg-white shadow-lg dark:border-gray-600 dark:bg-[#2B2C37]'
          >
            {board.columns.map((column: { id: string; name: string }) => (
              <button
                key={column.id}
                type='button'
                aria-pressed={column.id === task.columnId}
                disabled={column.id === task.columnId || updateTaskStatusMutation.isPending}
                onClick={() => handleTaskStatusUpdate(column.id)}
                className={`block w-full px-4 py-3 text-left text-sm transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:bg-[#20212C] ${
                  column.id === task.columnId
                    ? "font-semibold text-[#E66A4E]"
                    : "text-[#20212C] dark:text-white"
                }`}
              >
                {column.name}
              </button>
            ))}
          </div>
        )}
        {updateTaskStatusMutation.isError && (
          <p className='mt-3 text-sm text-red-500' role='alert'>
            {updateTaskStatusMutation.error.message}
          </p>
        )}
      </div>
    </div>
  );
}
