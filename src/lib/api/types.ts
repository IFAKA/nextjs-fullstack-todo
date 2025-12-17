// Shared types for both API implementations

export interface Todo {
  id: number;
  title: string;
  completed: boolean;
  createdAt: Date;
  userId: string;
}

export interface User {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
}

export interface AuthSession {
  user: User;
  token?: string; // JWT token for REST API
}

// API interface - both tRPC and REST implementations must satisfy this
export interface TodoAPI {
  getAll: () => Promise<Todo[]>;
  create: (title: string) => Promise<Todo>;
  toggle: (id: number) => Promise<Todo>;
  delete: (id: number) => Promise<void>;
}

export interface AuthAPI {
  getSession: () => Promise<AuthSession | null>;
  signIn: (provider?: string) => Promise<void>;
  signOut: () => Promise<void>;
}
