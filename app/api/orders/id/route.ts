import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { status } = await request.json()
    const { id } = params

    const timestampField = {
      sent_to_kitchen: "sent_to_kitchen_at",
      ready_for_pickup: "ready_at",
      delivered: "delivered_at",
      completed: "completed_at",
    }[status]

    let sql = "UPDATE orders SET status = $1"
    const params_arr = [status, id]

    if (timestampField) {
      sql += `, ${timestampField} = NOW()`
    }

    sql += " WHERE id = $2 RETURNING *"

    const result = await query(sql, params_arr)

    if (result.rows.length === 0) {
      return NextResponse.json({ message: "Orden no encontrada" }, { status: 404 })
    }

    return NextResponse.json(result.rows[0])
  } catch (error) {
    console.error("[Orders PATCH] error:", error)
    return NextResponse.json({ message: "Error al actualizar orden" }, { status: 500 })
  }
}
