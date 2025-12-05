import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const result = await query(
      `SELECT mi.id, mi.name, mi.description, mi.price, mc.name as category, 
              mi.is_available, mi.preparation_time
       FROM menu_items mi
       JOIN menu_categories mc ON mi.category_id = mc.id
       WHERE mi.is_out_of_stock = false
       ORDER BY mc.position, mi.name`,
    )

    return NextResponse.json(result.rows)
  } catch (error) {
    console.error("[Menu] GET error:", error)
    return NextResponse.json({ message: "Error al obtener menú" }, { status: 500 })
  }
}
