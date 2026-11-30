import pool from "../pool.js";
import type { QueryResultRow } from "pg";

interface BoardDetailsRow extends QueryResultRow {
  board_id: string;
  board_name: string;
  column_id: string | null;
  column_name: string | null;
  task_id: string | null;
  task_title: string | null;
  task_description: string | null;
  task_status: string | null;
  subtask_id: string | null;
  subtask_title: string | null;
  subtask_is_completed: boolean | null;
}

export const findBoardsByUserId = async (userId: string) => {
  const result = await pool.query(
    `
      SELECT
      id,
      name
      FROM boards
      WHERE user_id = $1
      ORDER BY created_at DESC;
    `,
    [userId],
  );
  return result.rows;
};

export const findBoardDetailsById = async (boardId: string, userId: string) => {
  const result = await pool.query<BoardDetailsRow>(
    `
      SELECT
        b.id AS board_id,
        b.name AS board_name,
        c.id AS column_id,
        c.name AS column_name,
        t.id AS task_id,
        t.title AS task_title,
        t.description AS task_description,
        c.name AS task_status,
        s.id AS subtask_id,
        s.title AS subtask_title,
        s.is_completed AS subtask_is_completed
      FROM boards b
      LEFT JOIN columns c ON c.board_id = b.id
      LEFT JOIN tasks t ON t.column_id = c.id
      LEFT JOIN subtasks s ON s.task_id = t.id
      WHERE b.id = $1 AND b.user_id = $2
      ORDER BY c.position ASC, t.position ASC, s.position ASC;
    `,
    [boardId, userId],
  );

  if (result.rows.length === 0) {
    return null;
  }

  const board = {
    id: result.rows[0].board_id,
    name: result.rows[0].board_name,
    columns: [] as {
      id: string;
      name: string;
      tasks: {
        id: string;
        columnId: string;
        title: string;
        description: string;
        status: string;
        subtasks: { id: string; title: string; isCompleted: boolean }[];
      }[];
    }[],
  };
  const columnsById = new Map<string, (typeof board.columns)[number]>();
  const tasksById = new Map<string, (typeof board.columns)[number]["tasks"][number]>();

  for (const row of result.rows) {
    if (!row.column_id || !row.column_name) {
      continue;
    }

    let column = columnsById.get(row.column_id);
    if (!column) {
      column = { id: row.column_id, name: row.column_name, tasks: [] };
      columnsById.set(row.column_id, column);
      board.columns.push(column);
    }

    if (!row.task_id || row.task_title === null || row.task_status === null) {
      continue;
    }

    let task = tasksById.get(row.task_id);
    if (!task) {
      task = {
        id: row.task_id,
        title: row.task_title,
        columnId: row.column_id,
        description: row.task_description ?? "",
        status: row.task_status,
        subtasks: [],
      };
      tasksById.set(row.task_id, task);
      column.tasks.push(task);
    }

    if (row.subtask_id && row.subtask_title !== null) {
      task.subtasks.push({
        id: row.subtask_id,
        title: row.subtask_title,
        isCompleted: row.subtask_is_completed ?? false,
      });
    }
  }

  return board;
};

export const createBoard = async (userId: string, name: string, columnNames: string[]) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const boardResult = await client.query(
      `
        INSERT INTO boards (user_id, name)
        VALUES ($1, $2)
        RETURNING id, name;
      `,
      [userId, name],
    );
    const board = boardResult.rows[0];

    for (const [position, columnName] of columnNames.entries()) {
      await client.query(
        `
          INSERT INTO columns (board_id, name, position)
          VALUES ($1, $2, $3);
        `,
        [board.id, columnName, position],
      );
    }

    await client.query("COMMIT");
    return board;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const updateBoard = async (
  boardId: string,
  userId: string,
  name: string,
  columns?: { id?: string; name: string }[],
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const boardResult = await client.query(
      `
        UPDATE boards
        SET name = $1, updated_at = NOW()
        WHERE id = $2 AND user_id = $3
        RETURNING id, name;
      `,
      [name, boardId, userId],
    );

    if (boardResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return { status: "not-found" as const };
    }

    if (columns !== undefined) {
      const currentColumnsResult = await client.query<{ id: string }>(
        "SELECT id FROM columns WHERE board_id = $1 FOR UPDATE;",
        [boardId],
      );
      const currentColumnIds = new Set(currentColumnsResult.rows.map((column) => column.id));
      const requestedColumnIds = columns.flatMap((column) => (column.id ? [column.id] : []));

      if (requestedColumnIds.some((id) => !currentColumnIds.has(id))) {
        await client.query("ROLLBACK");
        return { status: "invalid-columns" as const };
      }

      await client.query(
        "DELETE FROM columns WHERE board_id = $1 AND NOT (id = ANY($2::uuid[]));",
        [boardId, requestedColumnIds],
      );

      for (const [position, column] of columns.entries()) {
        if (column.id) {
          await client.query(
            `
              UPDATE columns
              SET name = $1, position = $2, updated_at = NOW()
              WHERE id = $3 AND board_id = $4;
            `,
            [column.name, position, column.id, boardId],
          );
        } else {
          await client.query(
            "INSERT INTO columns (board_id, name, position) VALUES ($1, $2, $3);",
            [boardId, column.name, position],
          );
        }
      }
    }

    await client.query("COMMIT");
    return { status: "updated" as const, board: boardResult.rows[0] };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const deleteBoard = async (boardId: string, userId: string) => {
  const result = await pool.query(
    `
      DELETE FROM boards
      WHERE id = $1 AND user_id = $2
      RETURNING id;
    `,
    [boardId, userId],
  );

  return result.rows[0] ?? null;
};
