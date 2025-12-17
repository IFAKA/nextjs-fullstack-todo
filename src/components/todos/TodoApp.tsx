"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTodos } from "@/hooks/use-todos";
import { TodoForm } from "./TodoForm";
import { TodoList } from "./TodoList";

export function TodoApp() {
  const { todos, isLoading, create, toggle, delete: deleteTodo, isCreating } = useTodos();

  if (isLoading) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="py-8 text-center text-muted-foreground">
          Loading...
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>My Todos</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <TodoForm onSubmit={create} isSubmitting={isCreating} />
        <TodoList todos={todos} onToggle={toggle} onDelete={deleteTodo} />
      </CardContent>
    </Card>
  );
}
