"use client";   // Register form ( runs in the browser because it use state and handles user input

import { Loader2} from "lucide-react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import{ useState, type FormEvent } from "react";
import {api, RequestError, type FieldErrors } from "@/lib/client";

export default function RegisterForm({ next }: { next: string }) {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });    // Values typed into the form
  const[errors, setErrors] = useState<FieldErrors>({});   // Error message
  const[error, setError] = useState("");                   // General error message shown at the top
  const[loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value });

  async function submit(e: FormEvent) {     // this runs when the form is submitted
    e.preventDefault();
    setError("");
    setErrors({});
    if (form.password !== form.confirm) {                    // Check that both passwords match before sending
      setErrors({ confirm: "Passwords do not match" });
      return;
    }
    setLoading(true);
    try {
      const { confirm: _c, ...body } = form;
      await api("/api/auth/register", { method: "POST", body });      // Send the new account details to the server
      router.push(next);
      router.refresh();
    } catch (err) {
      if (err instanceof RequestError) setErrors(err.fields);
      setError((err as Error).message);                         //general error message
      setLoading(false);
    }
  }

  const field = (k: keyof typeof form, label: string, type = "text", auto?: string) => (
    <div>
      <label className="label" htmlFor={k}>{label}</label>
      <input id={k} type={type} autoComplete={auto} className="input" value={form[k]} onChange={set(k)} />
      {errors[k] && <p className="field-error">{errors[k]}</p>}
    </div>
  );

  return (
    <>
      <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {field("name", "Full name", "text", "name")}
        <div className="grid gap-4 sm:grid-cols-2">
          {field("email", "Email", "email", "email")}
          {field("phone", "Phone", "tel", "tel")}
        </div>
        {field("password", "Password", "password", "new-password")}
        <p className="-mt-2 text-xs text-muted">At least 8 characters, with a letter and a number.</p>
        {field("confirm", "Confirm password", "password", "new-password")}
        <button className="btn-dark w-full py-3.5" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Create account
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-medium text-blush-600 hover:underline">
          Log in
        </Link>
      </p>
    </>
  );
}
