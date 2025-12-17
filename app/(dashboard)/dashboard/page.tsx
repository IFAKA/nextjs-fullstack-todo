"use client";

import { trpc } from "@/lib/trpc/client";
import { TodoForm } from "./_components/todo-form";
import { TodoList } from "./_components/todo-list";

export default function DashboardPage() {
  const utils = trpc.useUtils();
  const { data: todos, isLoading } = trpc.todos.list.useQuery();

  const createTodo = trpc.todos.create.useMutation({
    onSuccess: () => utils.todos.list.invalidate(),
  });

  const toggleTodo = trpc.todos.toggle.useMutation({
    onSuccess: () => utils.todos.list.invalidate(),
  });

  const deleteTodo = trpc.todos.delete.useMutation({
    onSuccess: () => utils.todos.list.invalidate(),
  });

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <TodoForm
        onSubmit={(data) => createTodo.mutate(data)}
        isLoading={createTodo.isPending}
      />
      <TodoList
        todos={todos ?? []}
        isLoading={isLoading}
        onToggle={(id) => toggleTodo.mutate({ id })}
        onDelete={(id) => deleteTodo.mutate({ id })}
      />
    </div>
  );
}
