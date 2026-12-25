# Turborepo template

A full-stack TypeScript monorepo starter: a Next.js app, an Express API and a WebSocket server that share one PostgreSQL database through Prisma 8.

## What's inside

| Path                         | Package                   | What it is                                                                      | Port |
| ---------------------------- | ------------------------- | ------------------------------------------------------------------------------- | ---- |
| `apps/web`                   | `web`                     | [Next.js](https://nextjs.org) app                                               | 3000 |
| `apps/ws-server`             | `ws-server`               | WebSocket server using [ws](https://github.com/websockets/ws)                   | 3001 |
| `apps/http-server`           | `http-server`             | [Express](https://expressjs.com) API                                            | 3002 |
| `packages/prisma`            | `@repo/db`                | [Prisma 8](https://www.prisma.io) schema, migrations and shared database client |      |
| `packages/ui`                | `@repo/ui`                | Shared React components                                                         |      |
| `packages/eslint-config`     | `@repo/eslint-config`     | Shared ESLint configs                                                           |      |
| `packages/typescript-config` | `@repo/typescript-config` | Shared `tsconfig.json` files                                                    |      |

[Turborepo](https://turborepo.dev) runs the tasks and [pnpm workspaces](https://pnpm.io/workspaces) link the packages.

## Requirements

- Node.js 24.11 or later 24.x, or 26+
- pnpm 11
- PostgreSQL 18, either local or hosted (for example [Neon](https://neon.tech)). For versions 15 to 17, see [Using an older PostgreSQL](#using-an-older-postgresql).

## Getting started

**1. Get the code.** Click **Use this template** on GitHub, or clone it:

```sh
git clone https://github.com/mansavigarg/turborepo-template.git my-app
cd my-app
```

**2. Install dependencies.**

```sh
pnpm install
```

**3. Set your database URL.** Create the first `.env`:

```sh
cp packages/prisma/.env.example packages/prisma/.env
```

Put your connection string in `packages/prisma/.env`, then copy the file to each app. Every app reads the `.env` in its own folder.

```sh
cp packages/prisma/.env apps/web/.env
cp packages/prisma/.env apps/http-server/.env
cp packages/prisma/.env apps/ws-server/.env
```

**4. Create the tables.**

```sh
pnpm db:migrate
```

**5. Start everything.**

```sh
pnpm dev
```

## Try it

Create a user:

```sh
curl -X POST http://localhost:3002/signup \
  -H "Content-Type: application/json" \
  -d '{"username":"alice","password":"secret"}'
```

Open <http://localhost:3000> to see the first user in the database.

Connect to the WebSocket server and send a username to check whether it exists:

```sh
npx wscat -c ws://localhost:3001
> alice
< {"username":"alice","exists":true}
```

## Commands

Run these from the root of the repo.

| Command                      | What it does                                        |
| ---------------------------- | --------------------------------------------------- |
| `pnpm dev`                   | Start all apps and restart them on changes          |
| `pnpm build`                 | Build all apps                                      |
| `pnpm check-types`           | Type-check every package                            |
| `pnpm lint`                  | Lint `web` and `@repo/ui`                           |
| `pnpm format`                | Format the code with Prettier                       |
| `pnpm db:emit`               | Regenerate the database types after a schema change |
| `pnpm db:plan --name <name>` | Create a migration from your schema changes         |
| `pnpm db:migrate`            | Apply migrations to the database                    |
| `pnpm db:studio`             | Browse the database in your browser                 |

To run a task for one app, add a filter: `pnpm dev --filter=web`.

## Working with the database

The schema is in `packages/prisma/src/prisma/contract.prisma`. After you change it:

```sh
pnpm db:emit
pnpm db:plan --name add-email
pnpm db:migrate
```

Commit the generated `contract.json`, `contract.d.ts` and `migrations/` files.

Any app that depends on `@repo/db` can query the database:

```ts
import { client } from "@repo/db/client";

const user = await client.orm.public.User.where({ username: "alice" }).first();
```

### Coming from Prisma 6 or 7

Prisma 8 works differently from most tutorials:

| Prisma 6 and 7                              | This template                                   |
| ------------------------------------------- | ----------------------------------------------- |
| `schema.prisma`                             | `contract.prisma`                               |
| `prisma generate`                           | `pnpm db:emit`                                  |
| `prisma migrate dev`                        | `pnpm db:plan`, then `pnpm db:migrate`          |
| `client.user.create({ data: { ... } })`     | `client.orm.public.User.create({ ... })`        |
| `client.user.findFirst({ where: { ... } })` | `client.orm.public.User.where({ ... }).first()` |

### Using an older PostgreSQL

In `contract.prisma`, change `+postgres18` to your version, such as `+postgres17`. Then run `pnpm db:emit` before you create the tables.

## Adding an app or package

1. Create a folder in `apps/` or `packages/` with its own `package.json`.
2. Add the shared packages it needs, for example `"@repo/db": "workspace:*"` in `dependencies`.
3. Extend the shared TypeScript config with `"extends": "@repo/typescript-config/base.json"`.
4. Run `pnpm install`.

## Before you deploy

- Set `DATABASE_URL` in each app's environment. `.env` files are ignored by Git.
- Set `PORT` to change the port of `http-server` or `ws-server`.
- The `/signup` route is a minimal example. It hashes passwords, but there is no login, session handling or rate limiting.
