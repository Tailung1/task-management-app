import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pool from "./pool.js";

const __filename = fileURLToPath(import.meta.url);

const __dirname = path.dirname(__filename);

const migrationsDir = path.join(__dirname, "migrations");

async function migrate() {
  const client = await pool.connect();

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS migrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL,
        applied_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);

    const files = (await fs.readdir(migrationsDir)).filter((file) => file.endsWith(".sql")).sort();

    for (const file of files) {
      const result = await client.query("SELECT 1 FROM migrations WHERE name = $1", [file]);

      if (result.rows.length > 0) {
        continue;
      }

      const sql = await fs.readFile(path.join(migrationsDir, file), "utf8");

      await client.query("BEGIN");

      try {
        await client.query(sql);

        await client.query("INSERT INTO migrations (name) VALUES ($1)", [file]);

        await client.query("COMMIT");

        console.log(`Applied: ${file}`);
      } catch (error) {
        console.error(`Migration failed: ${file}`, error);
        await client.query("ROLLBACK");
        throw error;
      }
    }
  } finally {
    client.release();
  }
}

migrate()
  .catch((error: unknown) => {
    console.error("Database migrations failed", error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
