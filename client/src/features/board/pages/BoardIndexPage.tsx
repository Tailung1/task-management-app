import { Navigate } from "react-router-dom";
import { useBoards } from "../board.queries";
import NoBoardState from "./NoBoardState";

export default function BoardIndexPage() {
  const { data: boards, isPending, isError, error } = useBoards();

  if (isPending) {
    return (
      <p className='m-auto text-sm text-gray-500' role='status'>
        Loading boards...
      </p>
    );
  }

  if (isError) {
    return (
      <p className='m-auto text-sm text-red-500' role='alert'>
        {error.message}
      </p>
    );
  }

  const firstBoard = boards[0];
  if (!firstBoard) {
    return <NoBoardState />;
  }

  const boardName = encodeURIComponent(
    firstBoard.name.trim().replace(/\s+/g, "-").toLowerCase(),
  );

  return <Navigate to={`/board/${firstBoard.id}/${boardName}`} replace />;
}
