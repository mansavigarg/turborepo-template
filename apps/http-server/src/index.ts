import express from "express";
import { client } from "@repo/db/client";

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello from http-server!");
});

app.post("/signup", async (req, res) => {
  const { username, password } = req.body ?? {};
  if (typeof username !== "string" || typeof password !== "string") {
    res.status(400).json({ message: "username and password are required" });
    return;
  }

  const user = await client.orm.public.User.create({ username, password });
  res.status(201).json({ id: user.id, username: user.username });
});

const PORT =  3002;
app.listen(PORT, () => {
  console.log(`HTTP server is running on port ${PORT}`);
});