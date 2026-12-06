"use client";

import { Loader2, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useToast } from "@/components/Toast";
import { api, RequestError, type FieldErrors } from "@/lib/client";

const EMPTY = { name: "", phone: "", email: "", subject: "", message: "" };

export default function ContactForm() {
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    try {
      const res = await api<{ message: string }>("/api/messages", { method: "POST", body: form });
      toast("success", res.message);
      setForm(EMPTY);
    } catch (err) {
      if (err instanceof RequestError) setErrors(err.fields);
      toast("error", (err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-8 grid gap-4 sm:grid-cols-2" noValidate>
      <div>
        <label className="label" htmlFor="name">Name</label>
        <input id="name" className="input" value={form.name} onChange={set("name")} required />
        {errors.name && <p className="field-error">{errors.name}</p>}
      </div>
      <div>
        <label className="label" htmlFor="phone">Phone (optional)</label>
        <input id="phone" className="input" value={form.phone} onChange={set("phone")} />
        {errors.phone && <p className="field-error">{errors.phone}</p>}
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="email">Email address</label>
        <input id="email" type="email" className="input" value={form.email} onChange={set("email")} required />
        {errors.email && <p className="field-error">{errors.email}</p>}
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="subject">Subject</label>
        <input id="subject" className="input" value={form.subject} onChange={set("subject")} required />
        {errors.subject && <p className="field-error">{errors.subject}</p>}
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="message">Message</label>
        <textarea id="message" rows={5} className="input resize-none" value={form.message} onChange={set("message")} required />
        {errors.message && <p className="field-error">{errors.message}</p>}
      </div>
      <div className="sm:col-span-2">
        <button className="btn-primary w-full sm:w-auto" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Send Message
        </button>
      </div>
    </form>
  );
}
