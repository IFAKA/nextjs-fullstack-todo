import type { Todo } from "./db/schema";

// API Mode configuration
export type ApiMode = "trpc" | "java";

const API_MODE: ApiMode = (process.env.NEXT_PUBLIC_API_MODE as ApiMode) || "trpc";
const JAVA_API_URL = process.env.NEXT_PUBLIC_JAVA_API_URL || "http://localhost:8080/api";

// Java API client for REST endpoints
class JavaApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<T> {
    const res = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
      credentials: "include",
    });

    if (!res.ok) {
      throw new Error(`API error: ${res.status}`);
    }

    return res.json();
  }

  todos = {
    list: () => this.request<Todo[]>("/todos"),
    create: (data: { title: string }) =>
      this.request<{ id: number }>("/todos", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    toggle: (id: number) =>
      this.request<{ success: boolean }>(`/todos/${id}/toggle`, {
        method: "PATCH",
      }),
    delete: (id: number) =>
      this.request<{ success: boolean }>(`/todos/${id}`, {
        method: "DELETE",
      }),
  };
}

export const javaApi = new JavaApiClient(JAVA_API_URL);
export const apiMode = API_MODE;
export const isJavaMode = API_MODE === "java";
export const isTrpcMode = API_MODE === "trpc";
