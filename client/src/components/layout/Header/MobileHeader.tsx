import { useId, useRef, useState } from "react";
import { ChevronDown, EllipsisVertical, LogOut, Plus } from "lucide-react";
import logo from "../../../assets/images/logo.png";
import { useSidebarContext } from "../../../contexts/SidebarContext";
import { useModalContext } from "../../../contexts/ModalContext";
import BoardOptionsMenu from "../../../features/board/components/BoardOptionsMenu";
import { useLocation, useNavigate } from "react-router-dom";
import useActiveBoard from "../../../features/board/hooks/useActiveBoard";
import useAuthContext from "../../../contexts/AuthContext";
import { ApiError } from "../../../api/clientApi";
import { logout } from "../../../features/auth/auth.api";

export default function MobileHeader() {
  const { showSidebar, setShowSidebar } = useSidebarContext();
  const { setActiveModal } = useModalContext();
  const { clearSession, setSessionExpired } = useAuthContext();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const isLoggingOutRef = useRef(false);
  const menuId = useId();
  const activeBoard = useActiveBoard();
  const location = useLocation();
  const navigate = useNavigate();

  const handleModalOpen = () => {
    if (location.pathname === "/") return;
    setActiveModal("create-task");
  };

  async function handleLogout() {
    if (isLoggingOutRef.current) return;

    isLoggingOutRef.current = true;
    setIsLoggingOut(true);
    let logoutFailed = false;

    try {
      await logout();
    } catch (error) {
      logoutFailed = !(error instanceof ApiError && error.status === 401);
    } finally {
      clearSession();
      setSessionExpired(false);
      navigate("/auth/login", {
        replace: true,
        state: logoutFailed ? { logoutFailed: true } : null,
      });
    }
  }

  return (
    <div className='flex w-full min-w-0 items-center justify-between gap-2 p-2'>
      {" "}
      <div className='flex min-w-0 flex-1 items-center gap-2 sm:gap-3'>
        {" "}
        <img className='h-10 w-10 md:hidden' src={logo} alt='logo' />{" "}
        <div
          onClick={() => setShowSidebar(true)}
          className={`flex min-w-0 items-center cursor-pointer gap-1 md:pointer-events-none transition-transform duration-1000 ease ${
            showSidebar ? "md:translate-x-16" : "translate-x-0"
          }`}
        >
          {" "}
          <h3 className='truncate text-lg font-bold'>
            {activeBoard.data?.name ?? "No board selected"}
          </h3>{" "}
          <ChevronDown className='md:hidden' size={20} strokeWidth={2} aria-hidden='true' />{" "}
        </div>{" "}
      </div>{" "}
      <div className='flex shrink-0 items-center gap-0.5 sm:gap-1'>
        {" "}
        <button
          onClick={handleModalOpen}
          type='button'
          className='flex cursor-pointer items-center gap-2 rounded-[30px] bg-[#E66A4E] px-2 py-2.5 text-white hover:bg-[#F39A7E] sm:px-3'
          aria-label='Add New Task'
          title='Add New Task'
        >
          {" "}
          <Plus size={18} strokeWidth={2.5} aria-hidden='true' />{" "}
          <span className='hidden font-bold sm:inline'>Add New Task</span>{" "}
        </button>{" "}
        <div className='relative'>
          {" "}
          <button
            type='button'
            className='flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#828FA3] transition-colors hover:bg-[#F4F7FD] hover:text-[#D95D39] dark:hover:bg-[#20212C] dark:hover:text-[#F39A7E]'
            aria-label='More options'
            aria-expanded={isMenuOpen}
            aria-controls={isMenuOpen ? menuId : undefined}
            onClick={() => setIsMenuOpen((prev) => !prev)}
          >
            {" "}
            <EllipsisVertical size={30} strokeWidth={2} aria-hidden='true' />{" "}
          </button>{" "}
          {isMenuOpen && (
            <BoardOptionsMenu
              id={menuId}
              onEdit={() => {
                setIsMenuOpen(false);
                setActiveModal("edit-board");
              }}
              onDelete={() => {
                setIsMenuOpen(false);
                setActiveModal("delete-board");
              }}
            />
          )}{" "}
        </div>{" "}
        <button
          type='button'
          onClick={handleLogout}
          disabled={isLoggingOut}
          className='flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#828FA3] transition-colors hover:bg-[#F4F7FD] hover:text-[#D95D39] disabled:cursor-wait disabled:opacity-60 dark:hover:bg-[#20212C] dark:hover:text-[#F39A7E]'
          aria-label='Log out'
          title='Log out'
        >
          <LogOut size={20} strokeWidth={2} aria-hidden='true' />
        </button>
      </div>{" "}
    </div>
  );
}
