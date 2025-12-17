import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { todos } from "@/lib/db/schema";
import type { CreateTodoInput } from "@/lib/validators/todo";

export const todoService = {
  async list(userId: string) {
    return db.query.todos.findMany({
      where: eq(todos.userId, userId),
      orderBy: (todos, { desc }) => [desc(todos.createdAt)],
    });
  },

  async create(userId: string, input: CreateTodoInput) {
    const [todo] = await db
      .insert(todos)
      .values({
        title: input.title,
        userId,
      })
      .returning({ id: todos.id });
    return { id: todo.id };
  },

  async toggle(userId: string, todoId: number) {
    const todo = await db.query.todos.findFirst({
      where: eq(todos.id, todoId),
    });

    if (!todo || todo.userId !== userId) {
      throw new Error("Todo not found");
    }

    await db
      .update(todos)
      .set({ completed: !todo.completed })
      .where(eq(todos.id, todoId));

    return { success: true };
  },

  async delete(userId: string, todoId: number) {
    const todo = await db.query.todos.findFirst({
      where: eq(todos.id, todoId),
    });

    if (!todo || todo.userId !== userId) {
      throw new Error("Todo not found");
    }

    await db.delete(todos).where(eq(todos.id, todoId));
    return { success: true };
  },
};
