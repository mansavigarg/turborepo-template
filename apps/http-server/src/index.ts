import { randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";
import express from "express";
import { client } from "@repo/db/client";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello from http-server!");
});

app.post("/signup", async (req, res) => {
  const { username, password } = req.body ?? {};
  if (
    typeof username !== "string" ||
    typeof password !== "string" ||
    !username ||
    !password
  ) {
    res.status(400).json({ message: "username and password are required" });
    return;
  }

  const existing = await client.orm.public.User.where({ username }).first();
  if (existing) {
    res.status(409).json({ message: "username is already taken" });
    return;
  }

  const user = await client.orm.public.User.create({
    username,
    password: await hashPassword(password),
  });
  res.status(201).json({ id: user.id, username: user.username });
});

const PORT = Number(process.env.PORT) || 3002;
app.listen(PORT, () => {
  console.log(`HTTP server is running on port ${PORT}`);
});
