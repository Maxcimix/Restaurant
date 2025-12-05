export type UserRole = "admin" | "cashier" | "waiter" | "kitchen" | "customer"

export interface User {
  id: string
  email: string
  first_name: string
  last_name: string
  role: UserRole
  is_active: boolean
}

export interface Order {
  id: string
  order_number: string
  table_id?: string
  customer_id?: string
  waiter_id?: string
  cashier_id?: string
  total: number
  status: OrderStatus
  payment_status: "pending" | "completed" | "failed"
  source: "app" | "waiter" | "kiosk"
  created_at: string
}

export type OrderStatus =
  | "pending"
  | "sent_to_kitchen"
  | "in_preparation"
  | "ready_for_pickup"
  | "delivered"
  | "completed"
  | "cancelled"

export interface OrderItem {
  id: string
  order_id: string
  menu_item_id: string
  quantity: number
  price: number
  status: "pending" | "in_preparation" | "completed"
}

export interface MenuItem {
  id: string
  name: string
  description: string
  price: number
  category: string
  is_available: boolean
  preparation_time: number
}
