import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { todos } from "../schema";
import { router, protectedProcedure } from "../trpc";
import { TRPCError } from "@trpc/server";

export const todoRouter = router({
  getAll: protectedProcedure.query(({ ctx: { db, user } }) =>
    db.select().from(todos).where(eq(todos.userId, user.id)).orderBy(todos.createdAt)
  ),

  create: protectedProcedure
    .input(z.object({ title: z.string().min(1) }))
    .mutation(({ ctx: { db, user }, input }) =>
      db.insert(todos).values({ title: input.title, userId: user.id })
    ),

  toggle: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx: { db, user }, input }) => {
      const [todo] = await db.select().from(todos).where(and(eq(todos.id, input.id), eq(todos.userId, user.id)));
      if (!todo) throw new TRPCError({ code: "NOT_FOUND" });
      await db.update(todos).set({ completed: !todo.completed }).where(eq(todos.id, input.id));
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(({ ctx: { db, user }, input }) =>
      db.delete(todos).where(and(eq(todos.id, input.id), eq(todos.userId, user.id)))
    ),
});
