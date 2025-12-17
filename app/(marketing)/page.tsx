import Link from "next/link";
import { auth } from "@/auth";
import { Button } from "@/components/ui/button";

export default async function HomePage() {
  const session = await auth();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <span className="font-semibold">Todo App</span>
          <div className="flex gap-2">
            {session?.user ? (
              <Button asChild>
                <Link href="/dashboard">Dashboard</Link>
              </Button>
            ) : (
              <Button variant="ghost" asChild>
                <Link href="/login">Sign in</Link>
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-6 px-4">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            Manage your tasks
          </h1>
          <p className="text-lg text-muted-foreground max-w-md mx-auto">
            A simple, fast, and secure todo application built with Next.js.
          </p>
          <div className="flex gap-4 justify-center">
            <Button size="lg" asChild>
              <Link href={session?.user ? "/dashboard" : "/login"}>
                {session?.user ? "Go to Dashboard" : "Get started"}
              </Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
