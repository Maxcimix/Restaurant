"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import apiClient from "@/lib/api-client"

interface Table {
  id: string
  table_number: number
  capacity: number
  status: string
}

interface MenuItem {
  id: string
  name: string
  price: number
  category: string
}

export default function WaiterDashboard() {
  const router = useRouter()
  const [tables, setTables] = useState<Table[]>([])
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [selectedTable, setSelectedTable] = useState<Table | null>(null)
  const [selectedItems, setSelectedItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      router.push("/login")
      return
    }

    const loadData = async () => {
      try {
        const [tablesRes, menuRes] = await Promise.all([apiClient.get("/tables"), apiClient.get("/menu")])
        setTables(tablesRes.data)
        setMenuItems(menuRes.data)
      } catch (error) {
        console.error("Error loading data:", error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [router])

  const handleLogout = () => {
    localStorage.clear()
    router.push("/login")
  }

  const handleAddItem = (item: MenuItem) => {
    const existingItem = selectedItems.find((i) => i.id === item.id)
    if (existingItem) {
      existingItem.quantity += 1
      setSelectedItems([...selectedItems])
    } else {
      setSelectedItems([...selectedItems, { ...item, quantity: 1 }])
    }
  }

  const handleCreateOrder = async () => {
    if (!selectedTable || selectedItems.length === 0) {
      alert("Selecciona una mesa y al menos un item")
      return
    }

    try {
      const waiter_id = localStorage.getItem("userId")
      const response = await apiClient.post("/orders", {
        table_id: selectedTable.id,
        waiter_id,
        items: selectedItems.map((item) => ({
          menu_item_id: item.id,
          quantity: item.quantity,
          price: item.price,
        })),
        source: "waiter",
      })

      alert(`Orden creada: ${response.data.orderNumber}`)
      setSelectedItems([])
      setSelectedTable(null)
    } catch (error) {
      console.error("Error creating order:", error)
      alert("Error al crear la orden")
    }
  }

  if (loading) {
    return <div className="p-8">Cargando...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Panel Mesero</h1>
          <Button onClick={handleLogout} variant="outline">
            Cerrar Sesión
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-8">
          {/* Tables section */}
          <div>
            <h2 className="text-xl font-bold mb-4">Mesas</h2>
            <div className="space-y-2">
              {tables.map((table) => (
                <button
                  key={table.id}
                  onClick={() => setSelectedTable(table)}
                  className={`w-full p-4 rounded-lg border-2 text-left transition ${
                    selectedTable?.id === table.id
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  } ${table.status === "occupied" ? "bg-orange-100" : ""}`}
                >
                  <div className="font-bold">Mesa {table.table_number}</div>
                  <div className="text-sm text-gray-600">Cap: {table.capacity}</div>
                  <div className="text-xs text-gray-500">{table.status}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Menu section */}
          <div>
            <h2 className="text-xl font-bold mb-4">Menú</h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleAddItem(item)}
                  className="w-full p-3 bg-white border rounded-lg hover:bg-gray-50 text-left transition"
                >
                  <div className="font-medium">{item.name}</div>
                  <div className="text-sm text-gray-600">${Number(item.price).toFixed(2)}</div>
                  <div className="text-xs text-gray-500">{item.category}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Order summary */}
          <div>
            <h2 className="text-xl font-bold mb-4">Orden</h2>
            <Card>
              <CardContent className="pt-6">
                {selectedTable && (
                  <div className="mb-4 p-3 bg-blue-50 rounded">
                    <div className="font-bold">Mesa {selectedTable.table_number}</div>
                  </div>
                )}

                <div className="space-y-2 max-h-64 overflow-y-auto mb-4">
                  {selectedItems.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm pb-2 border-b">
                      <span>
                        {item.name} x{item.quantity}
                      </span>
                      <span>${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                {selectedItems.length > 0 && (
                  <>
                    <div className="border-t pt-2 font-bold flex justify-between mb-4">
                      <span>Total:</span>
                      <span>
                        ${selectedItems.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)}
                      </span>
                    </div>
                    <Button onClick={handleCreateOrder} className="w-full">
                      Crear Orden
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
