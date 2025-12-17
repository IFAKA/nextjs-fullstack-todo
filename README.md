# Todo App

A full-stack todo app with authentication that supports **two API modes**:
- **tRPC Mode**: Full Next.js stack with NextAuth + Drizzle (recommended)
- **REST Mode**: Connect to external REST API (Java/Spring Boot) with JWT

## Tech Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS + shadcn/ui
- tRPC + SuperJSON (fullstack mode)
- Drizzle ORM + SQLite/Turso
- NextAuth (GitHub OAuth)
- JWT authentication (REST mode)

---

## API Mode Switching

This app can work with either its own Next.js backend (tRPC) or an external REST API (like Java Spring Boot).

### Configuration

Set in `.env`:
```env
# "trpc" = Next.js fullstack (default)
# "rest" = External REST API with JWT
NEXT_PUBLIC_API_MODE="trpc"

# Only needed for REST mode
NEXT_PUBLIC_API_URL="http://localhost:8080/api"
```

### Architecture

```
src/lib/api/
├── config.ts                 # API_MODE switch
├── types.ts                  # Shared types (Todo, User, AuthSession)
├── adapters/
│   └── unified.ts            # useTodoAPI() - handles both modes
└── auth/
    ├── jwt.ts                # JWT utilities (getToken, setToken)
    └── unified.ts            # useAuthAPI() - handles both modes

src/hooks/
├── use-todos.ts              # Calls useTodoAPI() internally
└── use-auth.ts               # Calls useAuthAPI() internally
```

### How It Works

Both hooks are always defined (React rules), but only the active one makes network calls:

```typescript
// In unified.ts
trpcQuery = trpc.todo.getAll.useQuery({ enabled: API_MODE === "trpc" });
restQuery = useQuery({ enabled: API_MODE === "rest" });
```

### Mode Comparison

| | tRPC Mode | REST Mode |
|---|---|---|
| **Backend** | Same Next.js server | External (Java, etc.) |
| **Auth** | NextAuth + DB sessions | JWT in localStorage |
| **Security** | HTTP-only cookies ✅ | XSS vulnerable ⚠️ |
| **Login** | OAuth (GitHub) | Email/password |
| **Setup** | Zero config | Requires API URL |

### REST API Requirements

If using REST mode, your backend must implement:

| Method | Endpoint | Body | Response |
|--------|----------|------|----------|
| POST | `/auth/login` | `{ email, password }` | `{ token, user }` |
| POST | `/auth/register` | `{ name, email, password }` | `{ token, user }` |
| GET | `/todos` | - | `Todo[]` |
| POST | `/todos` | `{ title }` | `Todo` |
| PATCH | `/todos/:id/toggle` | - | `Todo` |
| DELETE | `/todos/:id` | - | - |

All `/todos` endpoints require `Authorization: Bearer <token>` header.

---

## Reference Guide

This is a **reference guide** for common patterns - not a step-by-step tutorial. In a real timed assessment:

1. **You won't know the requirements until the timer starts**
2. **Adapt these patterns to whatever you're asked to build**
3. **Use this as a cheat sheet for syntax/setup you'd otherwise Google**

### Typical Time Allocation (3 hour assessment)

| Phase | Time | Notes |
|-------|------|-------|
| Read requirements + plan | 10-15m | Don't skip this |
| Project setup | 15-20m | Next.js, deps, shadcn |
| Database schema | 15-20m | Based on requirements |
| Auth (if needed) | 20-25m | Often optional |
| Core API/logic | 30-40m | The main feature |
| UI components | 40-50m | Keep it simple |
| Integration + debug | 20-30m | Wire everything up |
| Buffer | 15-20m | Things always go wrong |

---

## Setup Reference

### Create Next.js app
```bash
npx create-next-app@latest todo-app
# Select: TypeScript, Tailwind, App Router, src/ directory
cd todo-app
```

### Install dependencies
```bash
# Database
npm install drizzle-orm @libsql/client
npm install -D drizzle-kit dotenv

# Auth
npm install next-auth@beta @auth/drizzle-adapter

# API
npm install @trpc/server @trpc/client @trpc/react-query @tanstack/react-query superjson zod

# UI
npx shadcn@latest init -d
npx shadcn@latest add button input card checkbox sonner -y
```

### Move shadcn to src (if needed)
```bash
mv components src/
mv lib src/
```

### Fix tsconfig paths
```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

---

## Database Reference

### Create schema
```typescript
// src/lib/schema.ts
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("user", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: integer("emailVerified", { mode: "timestamp_ms" }),
  image: text("image"),
});

export const accounts = sqliteTable("account", {
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  provider: text("provider").notNull(),
  providerAccountId: text("providerAccountId").notNull(),
  refresh_token: text("refresh_token"),
  access_token: text("access_token"),
  expires_at: integer("expires_at"),
  token_type: text("token_type"),
  scope: text("scope"),
  id_token: text("id_token"),
  session_state: text("session_state"),
});

export const sessions = sqliteTable("session", {
  sessionToken: text("sessionToken").primaryKey(),
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  expires: integer("expires", { mode: "timestamp_ms" }).notNull(),
});

export const todos = sqliteTable("todos", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  completed: integer("completed", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
});
```

### Create db client
```typescript
// src/lib/db.ts
import { drizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import * as schema from "./schema";

const client = createClient({
  url: process.env.DATABASE_URL!,
  authToken: process.env.DATABASE_AUTH_TOKEN,
});

export const db = drizzle(client, { schema });
```

### Create drizzle config
```typescript
// drizzle.config.ts
import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config();

export default defineConfig({
  schema: "./src/lib/schema.ts",
  dialect: "turso",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
    authToken: process.env.DATABASE_AUTH_TOKEN,
  },
});
```

### Add .env
```env
DATABASE_URL=libsql://your-db.turso.io
DATABASE_AUTH_TOKEN=your-token
AUTH_SECRET=generate-a-secret
AUTH_GITHUB_ID=your-github-client-id
AUTH_GITHUB_SECRET=your-github-client-secret
```

### Push schema
```bash
npx drizzle-kit push
```

---

## Auth Reference

### Create auth config
```typescript
// src/lib/auth.ts
import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "./db";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: DrizzleAdapter(db),
  providers: [GitHub],
  pages: { signIn: "/login" },
  callbacks: {
    session: ({ session, user }) => ({
      ...session,
      user: { ...session.user, id: user.id },
    }),
  },
});
```

### Create auth route
```typescript
// src/app/api/auth/[...nextauth]/route.ts
import { handlers } from "@/lib/auth";
export const { GET, POST } = handlers;
```

---

## API Reference (tRPC)

### Create tRPC server
```typescript
// src/lib/trpc.ts
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { db } from "./db";
import { auth } from "./auth";

export const createContext = async () => {
  const session = await auth();
  return { db, user: session?.user };
};

type Context = Awaited<ReturnType<typeof createContext>>;

const t = initTRPC.context<Context>().create({ transformer: superjson });

const isAuthed = t.middleware(({ ctx, next }) => {
  if (!ctx.user?.id) throw new TRPCError({ code: "UNAUTHORIZED" });
  return next({ ctx: { ...ctx, user: ctx.user as { id: string } } });
});

export const router = t.router;
export const publicProcedure = t.procedure;
export const protectedProcedure = t.procedure.use(isAuthed);
```

### Create todo router
```typescript
// src/lib/routers/todo.ts
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { todos } from "../schema";
import { router, protectedProcedure } from "../trpc";

export const todoRouter = router({
  getAll: protectedProcedure.query(({ ctx }) =>
    ctx.db.select().from(todos).where(eq(todos.userId, ctx.user.id))
  ),
  create: protectedProcedure
    .input(z.object({ title: z.string().min(1) }))
    .mutation(({ ctx, input }) =>
      ctx.db.insert(todos).values({ title: input.title, userId: ctx.user.id })
    ),
  toggle: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const [todo] = await ctx.db.select().from(todos)
        .where(and(eq(todos.id, input.id), eq(todos.userId, ctx.user.id)));
      if (todo) {
        await ctx.db.update(todos)
          .set({ completed: !todo.completed })
          .where(eq(todos.id, input.id));
      }
    }),
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(({ ctx, input }) =>
      ctx.db.delete(todos).where(and(eq(todos.id, input.id), eq(todos.userId, ctx.user.id)))
    ),
});
```

### Create app router
```typescript
// src/lib/routers/index.ts
import { router } from "../trpc";
import { todoRouter } from "./todo";

export const appRouter = router({ todo: todoRouter });
export type AppRouter = typeof appRouter;
```

### Create API route
```typescript
// src/app/api/trpc/[trpc]/route.ts
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "@/lib/routers";
import { createContext } from "@/lib/trpc";

const handler = (req: Request) =>
  fetchRequestHandler({
    endpoint: "/api/trpc",
    req,
    router: appRouter,
    createContext,
  });

export { handler as GET, handler as POST };
```

### Create tRPC client
```typescript
// src/lib/trpc-client.tsx
"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { httpBatchLink } from "@trpc/client";
import { createTRPCReact } from "@trpc/react-query";
import { useState, type ReactNode } from "react";
import superjson from "superjson";
import type { AppRouter } from "./routers";

export const trpc = createTRPCReact<AppRouter>();

export function TRPCProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  const [trpcClient] = useState(() =>
    trpc.createClient({
      links: [httpBatchLink({ url: "/api/trpc", transformer: superjson })],
    })
  );

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </trpc.Provider>
  );
}
```

---

## UI Reference

### Create hook
```typescript
// src/hooks/use-todos.ts
import { trpc } from "@/lib/trpc-client";

export function useTodos() {
  const utils = trpc.useUtils();
  const query = trpc.todo.getAll.useQuery();
  const invalidate = () => utils.todo.getAll.invalidate();

  const create = trpc.todo.create.useMutation({ onSuccess: invalidate });
  const toggle = trpc.todo.toggle.useMutation({ onSuccess: invalidate });
  const del = trpc.todo.delete.useMutation({ onSuccess: invalidate });

  return {
    todos: query.data ?? [],
    isLoading: query.isLoading,
    create: create.mutate,
    toggle: toggle.mutate,
    delete: del.mutate,
  };
}
```

### Create components
```typescript
// src/components/todos/TodoApp.tsx
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useTodos } from "@/hooks/use-todos";

export function TodoApp() {
  const [title, setTitle] = useState("");
  const { todos, isLoading, create, toggle, delete: del } = useTodos();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      create({ title: title.trim() });
      setTitle("");
    }
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>My Todos</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Add todo..."
          />
          <Button type="submit">Add</Button>
        </form>
        <div className="space-y-2">
          {todos.map((todo) => (
            <div key={todo.id} className="flex items-center gap-3 p-2 border rounded">
              <Checkbox
                checked={todo.completed}
                onCheckedChange={() => toggle({ id: todo.id })}
              />
              <span className={todo.completed ? "line-through" : ""}>
                {todo.title}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => del({ id: todo.id })}
                className="ml-auto"
              >
                Delete
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
```

---

## Pages Reference

### Root layout (add Toaster)
```typescript
// src/app/layout.tsx
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
```

### Login page
```typescript
// src/app/(public)/login/page.tsx
import { redirect } from "next/navigation";
import { auth, signIn } from "@/lib/auth";
import { Button } from "@/components/ui/button";

export default async function LoginPage() {
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  return (
    <div className="min-h-screen flex items-center justify-center">
      <form action={async () => {
        "use server";
        await signIn("github", { redirectTo: "/dashboard" });
      }}>
        <Button type="submit">Sign in with GitHub</Button>
      </form>
    </div>
  );
}
```

### Protected layout
```typescript
// src/app/(protected)/layout.tsx
import { redirect } from "next/navigation";
import { auth, signOut } from "@/lib/auth";
import { TRPCProvider } from "@/lib/trpc-client";
import { Button } from "@/components/ui/button";

export default async function ProtectedLayout({ children }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <TRPCProvider>
      <header className="border-b p-4 flex justify-between">
        <span>Todo App</span>
        <form action={async () => {
          "use server";
          await signOut({ redirectTo: "/login" });
        }}>
          <Button variant="outline" size="sm" type="submit">Sign Out</Button>
        </form>
      </header>
      <main className="p-8">{children}</main>
    </TRPCProvider>
  );
}
```

### Dashboard page
```typescript
// src/app/(protected)/dashboard/page.tsx
import { TodoApp } from "@/components/todos/TodoApp";

export default function DashboardPage() {
  return <TodoApp />;
}
```

### Home redirect
```typescript
// src/app/page.tsx
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function Home() {
  const session = await auth();
  redirect(session?.user ? "/dashboard" : "/login");
}
```

---

## Quick Reference

### File Structure
```
src/
├── app/
│   ├── (protected)/
│   │   ├── dashboard/page.tsx
│   │   └── layout.tsx
│   ├── (public)/login/page.tsx
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts
│   │   └── trpc/[trpc]/route.ts
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── auth/
│   │   ├── AuthHeader.tsx          # Unified header (both modes)
│   │   └── ProtectedRoute.tsx      # Client-side route protection
│   ├── providers/
│   │   └── Providers.tsx           # SessionProvider + tRPC + QueryClient
│   ├── todos/
│   │   ├── TodoApp.tsx
│   │   ├── TodoForm.tsx
│   │   ├── TodoItem.tsx
│   │   └── TodoList.tsx
│   └── ui/
├── hooks/
│   ├── use-auth.ts                 # Unified auth hook
│   └── use-todos.ts                # Unified todos hook
└── lib/
    ├── api/
    │   ├── config.ts               # API_MODE configuration
    │   ├── types.ts                # Shared interfaces
    │   ├── adapters/
    │   │   └── unified.ts          # useTodoAPI() - tRPC + REST
    │   └── auth/
    │       ├── jwt.ts              # JWT utilities
    │       └── unified.ts          # useAuthAPI() - NextAuth + JWT
    ├── auth.ts                     # NextAuth configuration
    ├── db.ts                       # Drizzle client
    ├── schema.ts                   # Database schema
    ├── trpc.ts                     # tRPC server setup
    ├── trpc-client.tsx             # tRPC React client
    └── routers/
        ├── index.ts
        └── todo.ts
```

### Commands
```bash
npm run dev       # Start dev server
npm run build     # Build for production
npm run db:push   # Push schema to database
```

---

## Tips for Speed

1. **Copy-paste the schema** - Auth tables are boilerplate
2. **Use shadcn CLI** - `npx shadcn@latest add button input card checkbox -y`
3. **Keep components simple** - Don't over-engineer
4. **Skip optimistic updates** - Use simple invalidation
5. **Test as you go** - Don't wait until the end

## Common Issues

- **Import alias wrong**: Check tsconfig `paths` points to `./src/*`
- **shadcn in wrong folder**: Move to `src/components/ui/`
- **Auth not working**: Check `.env` has all required variables
- **tRPC errors**: Ensure SuperJSON is on both server and client
