import type { Server as SocketIOServer, Socket } from "socket.io"
import { query } from "../db"

export const setupOrderHandlers = (io: SocketIOServer) => {
  io.on("connection", (socket: Socket) => {
    socket.on("order:create", async (orderData) => {
      try {
        console.log(`[Order] New order from ${socket.data.user.role}:`, orderData)

        // Broadcast to kitchen role
        io.to("kitchen").emit("order:created", orderData)

        // Acknowledge to sender
        socket.emit("order:created:ack", { success: true, orderId: orderData.id })
      } catch (error) {
        console.error("[Order] Error creating order:", error)
        socket.emit("order:error", { message: "Error creating order" })
      }
    })

    socket.on("order:updateStatus", async (data) => {
      try {
        const { orderId, newStatus } = data
        console.log(`[Order] Status update for ${orderId}: ${newStatus}`)

        // Get the order to get details
        const result = await query("SELECT * FROM orders WHERE id = $1", [orderId])
        if (result.rows.length === 0) {
          socket.emit("order:error", { message: "Order not found" })
          return
        }

        const order = result.rows[0]

        // Broadcast status update to all relevant users
        io.emit("order:statusChanged", {
          orderId,
          newStatus,
          source: order.source,
          waiter_id: order.waiter_id,
        })

        // If ready, notify specific waiter
        if (newStatus === "ready_for_pickup" && order.waiter_id) {
          io.to(`user:${order.waiter_id}`).emit("order:ready", {
            orderId,
            orderNumber: order.order_number,
          })
        }
      } catch (error) {
        console.error("[Order] Error updating status:", error)
        socket.emit("order:error", { message: "Error updating order" })
      }
    })

    socket.on("user:joinRole", (role) => {
      socket.join(role)
      console.log(`[Socket] User joined room: ${role}`)
    })

    socket.on("user:joinUser", (userId) => {
      socket.join(`user:${userId}`)
      console.log(`[Socket] User joined personal room: user:${userId}`)
    })
  })
}
