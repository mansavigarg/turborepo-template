import {client } from "@repo/db/client";

export default async function Home() {

    const user = await client.orm.public.User.first();
  return (
    <div >
      {user ?.username}
      {user ?.password}
    </div>
  );
}
