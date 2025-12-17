import { router, protectedProcedure } from "../init";
import { todoService } from "@/lib/services/todo";
import { createTodoSchema, todoIdSchema } from "@/lib/validators/todo";

export const todoRouter = router({
  list: protectedProcedure.query(({ ctx }) => {
    return todoService.list(ctx.user.id);
  }),

  create: protectedProcedure
    .input(createTodoSchema)
    .mutation(({ ctx, input }) => {
      return todoService.create(ctx.user.id, input);
    }),

  toggle: protectedProcedure
    .input(todoIdSchema)
    .mutation(({ ctx, input }) => {
      return todoService.toggle(ctx.user.id, input.id);
    }),

  delete: protectedProcedure
    .input(todoIdSchema)
    .mutation(({ ctx, input }) => {
      return todoService.delete(ctx.user.id, input.id);
    }),
});
