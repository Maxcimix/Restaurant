import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { generateToken, comparePassword } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ message: "Email y contraseña requeridos" }, { status: 400 })
    }

    const result = await query(
      `SELECT u.id, u.email, u.first_name, u.last_name, u.password_hash, r.name as role 
       FROM users u 
       JOIN roles r ON u.role_id = r.id 
       WHERE u.email = $1 AND u.is_active = true`,
      [email],
    )

    if (result.rows.length === 0) {
      return NextResponse.json({ message: "Credenciales inválidas" }, { status: 401 })
    }

    const user = result.rows[0]
    const passwordMatch = await comparePassword(password, user.password_hash)

    if (!passwordMatch) {
      return NextResponse.json({ message: "Credenciales inválidas" }, { status: 401 })
    }

    // Generate JWT token
    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
    })

    return NextResponse.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
      },
    })
  } catch (error) {
    console.error("[Auth] Login error:", error)
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 })
  }
}
