"use client";

import {  Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {useState, type FormEvent } from "react";
import {api, RequestError, type FieldErrors } from "@/lib/client";

export default function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const[email, setEmail] = useState("");
  const[password, setPassword] = useState("");
  const[errors, setErrors] = useState<FieldErrors>({});
  const [error, setError ] = useState("");
  const [loading, setLoading ] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setErrors( {});
    try {
      const { user } = await api<{ user: { role: string } }>("/api/auth/login", {
        method: "POST",
        body: { email, password },
      });
      router.push(user.role === "ADMIN" && next === "/" ? "/admin" : next);
      router.refresh();
    } catch (err) {
      if (err instanceof RequestError) setErrors(err.fields);
      setError((err as Error).message);
      setLoading(false);
    }
  }

  return (
    <>
      <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>
        <button className="btn-dark w-full py-3.5" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Log in
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        New here?{" "}
        <Link href={`/register?next=${encodeURIComponent(next)}`} className="font-medium text-blush-600 hover:underline">
          Create an account
        </Link>
      </p>
      <div className="mt-8 rounded-2xl border border-dashed border-blush-300 bg-white p-4 text-xs text-muted">
        <p className="mb-1 font-medium text-ink">Demo accounts</p>
        <p>Customer: customer@salon.lk / Customer@123</p>
        <p>Admin: admin@salon.lk / Admin@123</p>
      </div>
    </>
  );
}
