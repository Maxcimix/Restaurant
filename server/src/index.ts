import express from "express"
import { createServer } from "http"
import { Server as SocketIOServer } from "socket.io"
import cors from "cors"
import dotenv from "dotenv"
import { verifyToken } from "./auth"
import { setupOrderHandlers } from "./handlers/orders"

dotenv.config()

const app = express()
const httpServer = createServer(app)
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  },
})

app.use(cors())
app.use(express.json())

const PORT = process.env.PORT || 3001

io.use((socket, next) => {
  const token = socket.handshake.auth.token
  if (!token) {
    return next(new Error("Authentication token required"))
  }

  const payload = verifyToken(token)
  if (!payload) {
    return next(new Error("Invalid token"))
  }

  socket.data.user = payload
  next()
})

setupOrderHandlers(io)

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "OK", message: "WebSocket server running" })
})

// Connection logging
io.on("connection", (socket) => {
  console.log(`[Socket] User connected: ${socket.data.user.id} (${socket.data.user.role})`)

  // Emit connection confirmation
  socket.emit("connected", { message: "Connected to server" })

  socket.on("disconnect", () => {
    console.log(`[Socket] User disconnected: ${socket.data.user.id}`)
  })
})

httpServer.listen(PORT, () => {
  console.log(`[Server] WebSocket server running on port ${PORT}`)
  console.log(`[Server] Frontend URL: ${process.env.FRONTEND_URL || "http://localhost:3000"}`)
})
