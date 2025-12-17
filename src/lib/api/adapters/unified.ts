"use client";

// Unified adapter that handles both tRPC and REST modes
// Uses both hooks unconditionally (React rules), but only the active one makes real calls

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_MODE } from "../config";
import { trpc } from "@/lib/trpc-client";
import type { Todo } from "../types";
import { getToken } from "../auth/jwt";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const token = getToken();

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "Request failed" }));
    throw new Error(error.message || `HTTP ${response.status}`);
  }

  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

export function useTodoAPI() {
  const isTrpc = API_MODE === "trpc";
  const isRest = API_MODE === "rest";

  // ============ tRPC hooks (always called, but disabled when not in use) ============
  const trpcUtils = trpc.useUtils();
  const trpcQuery = trpc.todo.getAll.useQuery(undefined, { enabled: isTrpc });
  const trpcCreate = trpc.todo.create.useMutation({
    onSuccess: () => trpcUtils.todo.getAll.invalidate(),
  });
  const trpcToggle = trpc.todo.toggle.useMutation({
    onSuccess: () => trpcUtils.todo.getAll.invalidate(),
  });
  const trpcDelete = trpc.todo.delete.useMutation({
    onSuccess: () => trpcUtils.todo.getAll.invalidate(),
  });

  // ============ REST hooks (always called, but disabled when not in use) ============
  const queryClient = useQueryClient();
  const restQuery = useQuery({
    queryKey: ["todos"],
    queryFn: () => fetchWithAuth("/todos") as Promise<Todo[]>,
    enabled: isRest,
  });
  const restCreate = useMutation({
    mutationFn: (title: string) =>
      fetchWithAuth("/todos", { method: "POST", body: JSON.stringify({ title }) }) as Promise<Todo>,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["todos"] }),
  });
  const restToggle = useMutation({
    mutationFn: (id: number) =>
      fetchWithAuth(`/todos/${id}/toggle`, { method: "PATCH" }) as Promise<Todo>,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["todos"] }),
  });
  const restDelete = useMutation({
    mutationFn: (id: number) =>
      fetchWithAuth(`/todos/${id}`, { method: "DELETE" }) as Promise<void>,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["todos"] }),
  });

  // ============ Return the active adapter's values ============
  if (isTrpc) {
    return {
      todos: (trpcQuery.data ?? []) as Todo[],
      isLoading: trpcQuery.isLoading,
      create: (title: string) => trpcCreate.mutateAsync({ title }),
      toggle: (id: number) => trpcToggle.mutateAsync({ id }),
      delete: (id: number) => trpcDelete.mutateAsync({ id }),
      isCreating: trpcCreate.isPending,
    };
  }

  return {
    todos: restQuery.data ?? [],
    isLoading: restQuery.isLoading,
    create: (title: string) => restCreate.mutateAsync(title),
    toggle: (id: number) => restToggle.mutateAsync(id),
    delete: (id: number) => restDelete.mutateAsync(id),
    isCreating: restCreate.isPending,
  };
}
