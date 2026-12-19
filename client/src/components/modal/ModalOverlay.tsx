import { useEffect, useId, useRef, type ReactNode } from "react";
import { useModalContext } from "../../contexts/ModalContext";

export default function ModalOverlay({ children }: { children: ReactNode }) {
  const { setActiveModal } = useModalContext();
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const title = dialog.querySelector("h1, h2");
    const previousTitleId = title?.id;
    if (title) {
      title.id ||= titleId;
      dialog.setAttribute("aria-labelledby", title.id);
    }

    const getFocusableElements = () =>
      Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0);

    const focusableElements = getFocusableElements();
    (focusableElements[0] ?? dialog).focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveModal(null);
        return;
      }

      if (event.key !== "Tab") return;

      const elements = getFocusableElements();
      if (!elements.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last || !dialog.contains(document.activeElement))
      ) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (title && !previousTitleId && title.id === titleId) title.removeAttribute("id");
      if (previouslyFocused?.isConnected) previouslyFocused.focus();
    };
  }, [setActiveModal, titleId]);

  const handleModalOff = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      setActiveModal(null);
    }
  };

  return (
    <div
      onClick={handleModalOff}
      className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]'
    >
      <div
        ref={dialogRef}
        role='dialog'
        aria-modal='true'
        aria-label='Dialog'
        tabIndex={-1}
        className='w-full max-w-130'
      >
        {children}
      </div>
    </div>
  );
}
