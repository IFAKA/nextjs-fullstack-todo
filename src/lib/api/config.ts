// API Configuration
// Change this to switch between Next.js fullstack (tRPC) and external REST API (Java)

export type ApiMode = "trpc" | "rest";

// ============================================================
// CHANGE THIS VALUE TO SWITCH API MODES
// ============================================================
// "trpc" - Use Next.js fullstack with tRPC + NextAuth (default)
// "rest" - Use external REST API (Java Spring Boot) with JWT
// ============================================================
export const API_MODE: ApiMode = (process.env.NEXT_PUBLIC_API_MODE as ApiMode) || "trpc";

// REST API configuration (only used when API_MODE is "rest")
export const REST_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api",
  // Add any additional REST API configuration here
};

// Helper to check current mode
export const isTrpcMode = () => API_MODE === "trpc";
export const isRestMode = () => API_MODE === "rest";
