import type {Metadata } from "next";
import AuthShell from "@/components/AuthShell";
import RegisterForm from "./RegisterForm";

export const metadata: Metadata = {title: "Create account" };

export default async function RegisterPage({searchParams }: {searchParams: Promise<{ next?: string }> }) {
  const {next } = await searchParams;
  return (
    <AuthShell title="Create account" text="Join us to book appointments online in seconds.">
      <RegisterForm next={next?.startsWith("/") ? next : "/book"} />
    </AuthShell>
  );
}
