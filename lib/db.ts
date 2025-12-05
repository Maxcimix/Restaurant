import { Pool } from "pg"

const pool = new Pool({
  host: process.env.DB_HOST || "postgres",
  port: Number.parseInt(process.env.DB_PORT || "5432"),
  database: process.env.DB_NAME || "restaurant_pwa",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "postgres123",
})

pool.on("error", (err) => {
  console.error("[Database] Unexpected error:", err)
})

export const query = (text: string, params?: any[]) => {
  return pool.query(text, params)
}

export default pool
