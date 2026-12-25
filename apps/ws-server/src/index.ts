import { WebSocketServer } from "ws";
import { client } from "@repo/db/client";

const PORT = 3001;
const wss = new WebSocketServer({ port: PORT });

wss.on("connection", async (ws) => {
  console.log("Client connected");

  ws.on("message", (message) => {
    console.log(`Received message: ${message}`);
    ws.send(`Server received: ${message}`);
  });

  ws.on("close", () => {
    console.log("Client disconnected");
  });

  try {
    await client.orm.public.User.create({
      username: Math.random().toString(),
      password: Math.random().toString(),
    });
  } catch (err) {
    console.error("Failed to create user:", err);
  }
});

wss.on("listening", () => {
  console.log(`WebSocket server is running on port ${PORT}`);
});