"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import apiClient from "@/lib/api-client"
import {
  initSocket,
  onOrderCreated,
  onOrderStatusChanged,
  emitOrderStatusUpdate,
  offOrderCreated,
  offOrderStatusChanged,
} from "@/lib/socket-client"

interface Order {
  id: string
  order_number: string
  status: string
  source: string
  created_at: string
  table_id?: string
}

export default function KitchenDashboard() {
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      router.push("/login")
      return
    }

    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || "http://localhost:3001"
    initSocket(token, wsUrl)

    loadOrders()

    onOrderCreated((order) => {
      console.log("[Kitchen] New order:", order)
      setOrders((prev) => [order, ...prev])
    })

    onOrderStatusChanged((data) => {
      setOrders((prev) => prev.map((o) => (o.id === data.orderId ? { ...o, status: data.newStatus } : o)))
    })

    return () => {
      offOrderCreated()
      offOrderStatusChanged()
    }
  }, [router])

  const loadOrders = async () => {
    try {
      const response = await apiClient.get("/orders?status=sent_to_kitchen,in_preparation,ready_for_pickup")
      setOrders(response.data)
    } catch (error) {
      console.error("Error loading orders:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateOrderStatus = (orderId: string, newStatus: string) => {
    emitOrderStatusUpdate(orderId, newStatus)
  }

  const handleLogout = () => {
    localStorage.clear()
    router.push("/login")
  }

  if (loading) {
    return <div className="p-8">Cargando...</div>
  }

  const pendingOrders = orders.filter((o) => o.status === "sent_to_kitchen")
  const inProgressOrders = orders.filter((o) => o.status === "in_preparation")
  const readyOrders = orders.filter((o) => o.status === "ready_for_pickup")

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Panel Cocina (KDS)</h1>
          <Button onClick={handleLogout} variant="outline">
            Cerrar Sesión
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-8">
          <div>
            <h2 className="text-xl font-bold mb-4 text-red-600">Pendientes ({pendingOrders.length})</h2>
            <div className="space-y-4">
              {pendingOrders.map((order) => (
                <Card key={order.id} className="border-2 border-red-200">
                  <CardHeader>
                    <CardTitle className="text-lg">{order.order_number}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm text-gray-600 mb-3">
                      {order.source === "waiter" ? "Mesa" : "Autoservicio"}
                    </div>
                    <Button
                      onClick={() => handleUpdateOrderStatus(order.id, "in_preparation")}
                      className="w-full bg-orange-500 hover:bg-orange-600"
                    >
                      Iniciar Preparación
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-4 text-orange-600">En Preparación ({inProgressOrders.length})</h2>
            <div className="space-y-4">
              {inProgressOrders.map((order) => (
                <Card key={order.id} className="border-2 border-orange-200">
                  <CardHeader>
                    <CardTitle className="text-lg">{order.order_number}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button
                      onClick={() => handleUpdateOrderStatus(order.id, "ready_for_pickup")}
                      className="w-full bg-green-500 hover:bg-green-600"
                    >
                      Marcar Listo
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-4 text-green-600">Listo ({readyOrders.length})</h2>
            <div className="space-y-4">
              {readyOrders.map((order) => (
                <Card key={order.id} className="border-2 border-green-200 bg-green-50">
                  <CardHeader>
                    <CardTitle className="text-lg">{order.order_number}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm font-bold text-green-600">LISTO PARA ENTREGAR</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
