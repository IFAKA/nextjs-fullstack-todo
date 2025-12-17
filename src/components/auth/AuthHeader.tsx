"use client";

import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

export function AuthHeader() {
  const { session, signOut } = useAuth();

  return (
    <header className="border-b">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <span className="font-semibold">Todo App</span>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">
            {session?.user.name || session?.user.email}
          </span>
          <Button variant="outline" size="sm" onClick={() => signOut()}>
            Sign out
          </Button>
        </div>
      </div>
    </header>
  );
}
