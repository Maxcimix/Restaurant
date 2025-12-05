import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const waiter_id = searchParams.get("waiter_id")

    let sql = "SELECT * FROM orders WHERE 1=1"
    const params: any[] = []

    if (status) {
      sql += " AND status = $" + (params.length + 1)
      params.push(status)
    }

    if (waiter_id) {
      sql += " AND waiter_id = $" + (params.length + 1)
      params.push(waiter_id)
    }

    sql += " ORDER BY created_at DESC LIMIT 50"

    const result = await query(sql, params)
    return NextResponse.json(result.rows)
  } catch (error) {
    console.error("[Orders] GET error:", error)
    return NextResponse.json({ message: "Error al obtener órdenes" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { table_id, waiter_id, items, notes, source } = await request.json()

    if (!items || items.length === 0) {
      return NextResponse.json({ message: "La orden debe tener al menos un item" }, { status: 400 })
    }

    const orderNumber = `ORD-${Date.now().toString().slice(-6)}`

    // Calculate totals
    const subtotal = items.reduce((sum: number, item: any) => sum + item.price * item.quantity, 0)
    const tax = subtotal * 0.08
    const total = subtotal + tax

    const result = await query(
      `INSERT INTO orders (order_number, table_id, waiter_id, subtotal, tax, total, status, source, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, order_number`,
      [orderNumber, table_id, waiter_id, subtotal, tax, total, "pending", source, notes],
    )

    const orderId = result.rows[0].id

    // Insert order items
    for (const item of items) {
      await query(
        `INSERT INTO order_items (order_id, menu_item_id, quantity, price)
         VALUES ($1, $2, $3, $4)`,
        [orderId, item.menu_item_id, item.quantity, item.price],
      )
    }

    return NextResponse.json({ orderId, orderNumber: result.rows[0].order_number }, { status: 201 })
  } catch (error) {
    console.error("[Orders] POST error:", error)
    return NextResponse.json({ message: "Error al crear orden" }, { status: 500 })
  }
}
