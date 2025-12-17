import { router, publicProcedure } from "../init";
import { todoRouter } from "./todo";

export const appRouter = router({
  health: publicProcedure.query(() => ({ status: "ok" })),
  todos: todoRouter,
});

export type AppRouter = typeof appRouter;
