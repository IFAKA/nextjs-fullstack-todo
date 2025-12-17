"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";

interface TodoItemProps {
  id: number;
  title: string;
  completed: boolean;
  onToggle: (data: { id: number }) => void;
  onDelete: (data: { id: number }) => void;
}

export function TodoItem({ id, title, completed, onToggle, onDelete }: TodoItemProps) {
  return (
    <div className="flex items-center gap-3 p-3 border rounded-lg">
      <Checkbox
        checked={completed}
        onCheckedChange={() => onToggle({ id })}
      />
      <span className={`flex-1 ${completed ? "line-through text-muted-foreground" : ""}`}>
        {title}
      </span>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onDelete({ id })}
        className="text-destructive hover:text-destructive"
      >
        Delete
      </Button>
    </div>
  );
}
