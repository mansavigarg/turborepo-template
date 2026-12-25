import { client } from "@repo/db/client";

// Query the database on every request instead of once at build time.
export const dynamic = "force-dynamic";

export default async function Home() {
  const user = await client.orm.public.User.first();

  return (
    <main>
      <h1>Turborepo template</h1>
      <p>
        {user
          ? `First user in the database: ${user.username}`
          : "Connected to the database. No users yet."}
      </p>
    </main>
  );
}
