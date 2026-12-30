import { createContext, useContext, useState } from "react";

export type ModalType =
  | "create-board"
  | "edit-board"
  | "delete-board"
  | "create-column"
  | "create-task"
  | "edit-task"
  | "show-task-details"
  | "delete-task";

type ModalContextType = {
  activeModal: ModalType | null;
  setActiveModal: React.Dispatch<React.SetStateAction<ModalType | null>>;
  activeTaskId: string | null;
  setActiveTaskId: React.Dispatch<React.SetStateAction<string | null>>;
};

const ModalContext = createContext<ModalContextType | null>(null);

export default function ModalProvider({ children }: { children: React.ReactNode }) {
  const [activeModal, setActiveModal] = useState<ModalType | null>(null);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

  return (
    <ModalContext.Provider value={{ activeModal, setActiveModal, activeTaskId, setActiveTaskId }}>
      {children}
    </ModalContext.Provider>
  );
}

export const useModalContext = () => {
  const context = useContext(ModalContext);

  if (!context) {
    throw new Error("useModalContext must be used inside ModalProvider");
  }

  return context;
};
