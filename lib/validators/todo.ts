import { z } from "zod";

export const createTodoSchema = z.object({
  title: z.string().min(1, "Title is required"),
});

export const todoIdSchema = z.object({
  id: z.number(),
});

export type CreateTodoInput = z.infer<typeof createTodoSchema>;
export type TodoIdInput = z.infer<typeof todoIdSchema>;
