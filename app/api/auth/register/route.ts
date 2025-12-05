import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { hashPassword } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const { email, password, first_name, last_name, role = "waiter" } = await request.json()

    if (!email || !password || !first_name || !last_name) {
      return NextResponse.json({ message: "Todos los campos son requeridos" }, { status: 400 })
    }

    // Get role ID
    const roleResult = await query("SELECT id FROM roles WHERE name = $1", [role])
    if (roleResult.rows.length === 0) {
      return NextResponse.json({ message: "Rol inválido" }, { status: 400 })
    }

    const roleId = roleResult.rows[0].id
    const passwordHash = await hashPassword(password)

    // Create user
    const result = await query(
      `INSERT INTO users (email, password_hash, first_name, last_name, role_id) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING id, email, first_name, last_name`,
      [email, passwordHash, first_name, last_name, roleId],
    )

    return NextResponse.json({ message: "Usuario creado exitosamente", user: result.rows[0] }, { status: 201 })
  } catch (error: any) {
    console.error("[Auth] Register error:", error)

    if (error.code === "23505") {
      return NextResponse.json({ message: "El email ya está registrado" }, { status: 400 })
    }

    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 })
  }
}
