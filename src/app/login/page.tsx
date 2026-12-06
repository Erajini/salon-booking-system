// Login page
import type { Metadata } from "next";
import AuthShell from "@/components/AuthShell";
import LoginForm from "./LoginForm";

// Browser tab title
export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;          // This fo the page to go backto after logging in
  return (
    <AuthShell title="Welcome back" text="Log in to book and manage your appointments.">
      <LoginForm next={next?.startsWith("/") && !next.startsWith("//") ? next : "/"} />
    </AuthShell>
  );
}
