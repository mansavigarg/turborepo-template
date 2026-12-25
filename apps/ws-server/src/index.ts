import { WebSocketServer } from "ws";
import { client } from "@repo/db/client";

const PORT = Number(process.env.PORT) || 3001;
const wss = new WebSocketServer({ port: PORT });

wss.on("connection", (ws) => {
  console.log("Client connected");

  ws.on("error", console.error);

  // Example: send a username, get back whether that user exists.
  ws.on("message", async (message) => {
    const username = message.toString();
    try {
      const user = await client.orm.public.User.where({ username }).first();
      ws.send(JSON.stringify({ username, exists: user !== null }));
    } catch (err) {
      console.error("Failed to look up user:", err);
      ws.send(JSON.stringify({ error: "Something went wrong" }));
    }
  });

  ws.on("close", () => {
    console.log("Client disconnected");
  });
});

wss.on("listening", () => {
  console.log(`WebSocket server is running on port ${PORT}`);
});
