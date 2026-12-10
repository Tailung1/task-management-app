import { Pool } from "pg";
import "dotenv/config";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL must be set.");
}
const isProduction = process.env.NODE_ENV === "production";
const useSSL = process.env.DB_SSL === "true";

const pool = new Pool({
  connectionString,
  ssl: isProduction && useSSL ? { rejectUnauthorized: false } : false,
});

export default pool;
