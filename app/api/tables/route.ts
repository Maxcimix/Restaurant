import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const result = await query("SELECT * FROM restaurant_tables ORDER BY table_number")
    return NextResponse.json(result.rows)
  } catch (error) {
    console.error("[Tables] GET error:", error)
    return NextResponse.json({ message: "Error al obtener mesas" }, { status: 500 })
  }
}
