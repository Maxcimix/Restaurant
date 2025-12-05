"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem("token")
    const role = localStorage.getItem("role")

    if (token) {
      switch (role) {
        case "waiter":
          router.push("/dashboard/waiter")
          break
        case "kitchen":
          router.push("/dashboard/kitchen")
          break
        case "cashier":
          router.push("/dashboard/cashier")
          break
        case "admin":
          router.push("/dashboard/admin")
          break
        default:
          router.push("/login")
      }
    } else {
      router.push("/login")
    }
  }, [router])

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Restaurant Management</h1>
        <p className="text-gray-500 mt-2">Cargando...</p>
      </div>
    </div>
  )
}
