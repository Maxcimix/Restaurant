import io, { type Socket } from "socket.io-client"

let socket: Socket | null = null

export const initSocket = (token: string, wsUrl = "http://localhost:3001") => {
  if (socket?.connected) {
    return socket
  }

  socket = io(wsUrl, {
    auth: { token },
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
  })

  socket.on("connect", () => {
    console.log("[Socket] Connected")
    // Join role-based and user-based rooms
    const role = localStorage.getItem("role")
    const userId = localStorage.getItem("userId")

    if (role) socket.emit("user:joinRole", role)
    if (userId) socket.emit("user:joinUser", userId)
  })

  socket.on("disconnect", () => {
    console.log("[Socket] Disconnected")
  })

  socket.on("connect_error", (error) => {
    console.error("[Socket] Connection error:", error)
  })

  return socket
}

export const getSocket = () => socket

export const emitOrderCreate = (orderData: any) => {
  if (socket?.connected) {
    socket.emit("order:create", orderData)
  }
}

export const emitOrderStatusUpdate = (orderId: string, newStatus: string) => {
  if (socket?.connected) {
    socket.emit("order:updateStatus", { orderId, newStatus })
  }
}

export const onOrderCreated = (callback: (order: any) => void) => {
  if (socket) {
    socket.on("order:created", callback)
  }
}

export const onOrderStatusChanged = (callback: (data: any) => void) => {
  if (socket) {
    socket.on("order:statusChanged", callback)
  }
}

export const onOrderReady = (callback: (data: any) => void) => {
  if (socket) {
    socket.on("order:ready", callback)
  }
}

export const offOrderCreated = () => {
  if (socket) socket.off("order:created")
}

export const offOrderStatusChanged = () => {
  if (socket) socket.off("order:statusChanged")
}

export const offOrderReady = () => {
  if (socket) socket.off("order:ready")
}
