import { toast } from "sonner";
import { useTodoAPI } from "@/lib/api/adapters/unified";

export function useTodos() {
  const api = useTodoAPI();

  return {
    todos: api.todos,
    isLoading: api.isLoading,
    create: (data: { title: string }) => {
      api.create(data.title).catch((err: Error) => {
        toast.error("Failed to create todo", { description: err.message });
      });
    },
    toggle: (data: { id: number }) => {
      api.toggle(data.id).catch((err: Error) => {
        toast.error("Failed to update todo", { description: err.message });
      });
    },
    delete: (data: { id: number }) => {
      api.delete(data.id).catch((err: Error) => {
        toast.error("Failed to delete todo", { description: err.message });
      });
    },
    isCreating: api.isCreating,
  };
}
