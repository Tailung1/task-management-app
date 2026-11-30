import { useState, type SubmitEvent } from "react";
import { ChevronDown, Plus, X } from "lucide-react";
import type { CreateTaskModalProps, SubtaskInput } from "./../task.types";
import type { BoardColumn } from "../../column/column.types";
import { useCreateTask } from "./../task.queries";
import { useModalContext } from "../../../contexts/ModalContext";

export default function CreateTaskModal({ boardId, boardColumns }: CreateTaskModalProps) {
  const statusOptions = boardColumns;
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [selectedColumn, setSelectedColumn] = useState<BoardColumn | null>(null);
  const [subtasks, setSubtasks] = useState<SubtaskInput[]>([]);
  const [titleError, setTitleError] = useState("");
  const [subtaskErrors, setSubtaskErrors] = useState<string[]>([]);
  const [statusError, setStatusError] = useState<boolean>(false);
  const [showStatusMenu, setShowStatusMenu] = useState<boolean>(false);

  const { setActiveModal } = useModalContext();
  const createTaskMutation = useCreateTask(boardId);

  function addSubtask() {
    setSubtasks((current) => [...current, { title: "", isCompleted: false }]);
    setSubtaskErrors((current) => [...current, ""]);
  }

  function updateSubtask(index: number, value: string) {
    setSubtasks((current) =>
      current.map((subtask, i) => (i === index ? { ...subtask, title: value } : subtask)),
    );
    setSubtaskErrors((current) => current.map((error, i) => (i === index ? "" : error)));
  }

  function removeSubtask(index: number) {
    setSubtasks((current) => current.filter((_, i) => i !== index));
    setSubtaskErrors((current) => current.filter((_, i) => i !== index));
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (createTaskMutation.isPending) return;

    setTitleError(title.trim() ? "" : "Can't be empty");
    setSubtaskErrors(subtasks.map((subtask) => (subtask.title.trim() ? "" : "Can't be empty")));
    setStatusError(!selectedColumn);

    if (!title.trim() || !selectedColumn || subtasks.some((subtask) => !subtask.title.trim())) {
      return;
    }

    createTaskMutation.mutate(
      {
        columnId: selectedColumn.id,
        data: {
          title: title.trim(),
          description: description.trim() || null,
          subtasks: subtasks.map((subtask) => ({
            ...subtask,
            title: subtask.title.trim(),
          })),
          position: selectedColumn.tasks.length,
        },
      },
      {
        onSuccess: () => setActiveModal(null),
      },
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className='w-full max-w-130 rounded-xl bg-white p-6 shadow-2xl dark:bg-[#2B2C37]'
    >
      <h2 className='mb-6 text-lg font-bold text-[#20212C] dark:text-white'>Add New Task</h2>

      {/* Title */}
      <div className='mb-5'>
        <label htmlFor='task-title' className='mb-2 block text-xs font-bold text-[#828FA3]'>
          Title
        </label>

        <div className='relative'>
          <input
            id='task-title'
            value={title}
            maxLength={255}
            onChange={(e) => {
              setTitle(e.target.value);
              setTitleError("");
            }}
            placeholder='e.g. Take coffee break'
            aria-invalid={Boolean(titleError)}
            aria-describedby={titleError ? "task-title-error" : undefined}
            className={`h-11 w-full rounded-md border bg-transparent px-4 pr-28 text-sm text-[#20212C] outline-none transition dark:text-white ${
              titleError
                ? "border-[#EA5555] focus:border-[#EA5555] focus:ring-1 focus:ring-[#EA5555]"
                : "border-[#D9D9D9] focus:border-[#635FC7] focus:ring-1 focus:ring-[#635FC7] dark:border-[#4B4C5C]"
            }`}
          />
          {titleError && (
            <span
              id='task-title-error'
              role='alert'
              className='pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#EA5555]'
            >
              {titleError}
            </span>
          )}
        </div>
      </div>

      {/* Description */}
      <div className='mb-5'>
        <label htmlFor='task-description' className='mb-2 block text-xs font-bold text-[#828FA3]'>
          Description
        </label>

        <textarea
          id='task-description'
          value={description}
          maxLength={10000}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g. It's always good to take a break..."
          rows={4}
          className='w-full resize-none rounded-md border border-[#D9D9D9] bg-transparent px-4 py-3 text-sm text-[#20212C] outline-none transition focus:border-[#635FC7] focus:ring-1 focus:ring-[#635FC7] dark:border-[#4B4C5C] dark:text-white'
        />
      </div>

      {/* Subtasks */}
      <div className='mb-5'>
        <p className='mb-2 text-xs font-bold text-[#828FA3]'>Subtasks</p>

        <div className='flex flex-col gap-3 max-h-25 overflow-y-auto scrollbar scrollbar-gutter:stable'>
          {subtasks.map((subtask, index) => (
            <div key={index} className='flex items-center gap-2'>
              <div className='relative flex-1'>
                <input
                  value={subtask.title}
                  maxLength={255}
                  onChange={(e) => updateSubtask(index, e.target.value)}
                  placeholder='e.g. Make a cup of coffee'
                  aria-label={`Subtask ${index + 1}`}
                  aria-invalid={Boolean(subtaskErrors[index])}
                  aria-describedby={subtaskErrors[index] ? `subtask-error-${index}` : undefined}
                  className={`h-11 w-full rounded-md border bg-transparent px-4 pr-28 text-sm text-[#20212C] outline-none transition dark:text-white ${
                    subtaskErrors[index]
                      ? "border-[#EA5555] focus:border-[#EA5555] focus:ring-1 focus:ring-[#EA5555]"
                      : "border-[#D9D9D9] focus:border-[#635FC7] focus:ring-1 focus:ring-[#635FC7] dark:border-[#4B4C5C]"
                  }`}
                />

                {subtaskErrors[index] && (
                  <span
                    id={`subtask-error-${index}`}
                    role='alert'
                    className='pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#EA5555]'
                  >
                    {subtaskErrors[index]}
                  </span>
                )}
              </div>

              <button
                type='button'
                onClick={() => removeSubtask(index)}
                className='cursor-pointer pr-2 text-[#828FA3] transition-colors hover:text-[#EA5555]'
                aria-label={`Remove subtask ${index + 1}`}
              >
                <X size={20} />
              </button>
            </div>
          ))}
        </div>

        <button
          type='button'
          onClick={addSubtask}
          className='mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#635FC7]/10 py-2.5 text-sm font-bold text-[#635FC7] transition-colors hover:bg-[#635FC7]/20'
        >
          <Plus size={18} />
          Add New Subtask
        </button>
      </div>

      {/* Status */}
      <div className='relative mb-6'>
        <p id='task-status-label' className='mb-2 text-xs font-bold text-[#828FA3]'>
          Status
        </p>

        <button
          type='button'
          aria-labelledby='task-status-label task-status-value'
          aria-expanded={showStatusMenu}
          aria-controls={showStatusMenu ? "task-status-menu" : undefined}
          aria-invalid={Boolean(statusError)}
          onClick={() => setShowStatusMenu((current) => !current)}
          className={`flex h-11 w-full cursor-pointer items-center justify-between rounded-md border bg-transparent px-4 text-left text-sm outline-none transition focus:ring-1 dark:text-white ${
            statusError
              ? "border-[#EA5555] focus:border-[#EA5555] focus:ring-[#EA5555]"
              : "border-[#D9D9D9] focus:border-[#635FC7] focus:ring-[#635FC7] dark:border-[#4B4C5C]"
          }`}
        >
          <span id='task-status-value' className={selectedColumn ? "" : "text-[#828FA3]"}>
            {selectedColumn?.name ?? "Select status"}
          </span>
          <ChevronDown
            size={18}
            aria-hidden='true'
            className={`text-[#635FC7] transition-transform dark:text-[#A8A4FF] ${
              showStatusMenu ? "rotate-180" : ""
            }`}
          />
        </button>

        {showStatusMenu && (
          <div
            id='task-status-menu'
            role='group'
            aria-label='Task status options'
            className='absolute left-0 right-0 top-full z-10 mt-2 overflow-hidden rounded-md bg-white py-1 shadow-lg dark:bg-[#20212C]'
          >
            {statusOptions?.map((option) => (
              <button
                key={option.id}
                type='button'
                aria-pressed={selectedColumn?.id === option.id}
                onClick={() => {
                  setSelectedColumn(option);
                  setStatusError(false);
                  setShowStatusMenu(false);
                }}
                className={`w-full px-4 py-2 text-left text-sm transition hover:bg-gray-100 dark:hover:bg-[#2B2C37] ${
                  selectedColumn?.id === option.id
                    ? "font-semibold text-[#635FC7] dark:text-[#A8A4FF]"
                    : "text-[#20212C] dark:text-white"
                }`}
              >
                {option.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <button
        type='submit'
        disabled={createTaskMutation.isPending}
        className='w-full cursor-pointer rounded-full bg-[#635FC7] py-3 text-sm font-bold text-white transition-colors hover:bg-[#7A75E0] disabled:cursor-not-allowed disabled:opacity-60'
      >
        {createTaskMutation.isPending ? "Creating..." : "Create Task"}
      </button>
      {createTaskMutation.isError && (
        <p className='mt-3 text-sm text-red-500' role='alert'>
          {createTaskMutation.error.message}
        </p>
      )}
    </form>
  );
}
