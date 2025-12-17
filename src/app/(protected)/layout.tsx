import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { AuthHeader } from "@/components/auth/AuthHeader";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <div className="min-h-screen">
        <AuthHeader />
        <main className="container mx-auto px-4 py-8">{children}</main>
      </div>
    </ProtectedRoute>
  );
}
