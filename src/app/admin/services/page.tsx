"use client";                          // Admin services page ( add, edit, hide and delete salon services

import { Loader2, Pencil, Plus, Scissors, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useToast } from "@/components/Toast";                         // pop up messages
import { EmptyState, Modal } from "@/components/ui";
import { api, RequestError, type FieldErrors } from "@/lib/client";      // helper for th calling the API
import { CATEGORIES, CATEGORY_LABELS, type Category } from "@/lib/constants";
import { formatPrice } from "@/lib/time";
import type { Service } from "@/lib/types";

// Default values for a new service form
const EMPTY = { name: "", description: "", category: "HAIR" as Category, durationMin: 30, price: 0, isActive: true };

export default function AdminServicesPage() {
  const toast = useToast();
  const [services, setServices] = useState<Service[] | null>(null);
  const [filter, setFilter] = useState<Category | "">("");
  const [editing, setEditing] = useState<Service | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);

  // Get all service from the server including hidden ones
  const load = useCallback(() => {
    api<{ services: Service[] }>("/api/services?includeInactive=true")
      .then((r) => setServices(r.services))
      .catch((e) => toast("error", e.message));
  }, [toast]);
  useEffect(load, [load]);                               // Load the services once when the page opens

  function openForm(s?: Service) {                  // Opens the popup - with the service's details for editing / empty for a new one
    setEditing(s ?? null);
    setForm(s ? { name: s.name, description: s.description, category: s.category, durationMin: s.durationMin, price: s.price, isActive: s.isActive } : EMPTY);
    setErrors({});
    setOpen(true);
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      if (editing) await api(`/api/services/${editing.id}`, { method: "PUT", body: form });
      else await api("/api/services", { method: "POST", body: form });
      toast("success", editing ? "Service updated" : "Service added");
      setOpen(false);
      load();
    } catch (err) {
      if (err instanceof RequestError) setErrors(err.fields);
      toast("error", (err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function remove() {                // Delete the selected service
    if (!deleteTarget) return;
    try {
      const r = await api<{ message: string }>(`/api/services/${deleteTarget.id}`, { method: "DELETE" });
      toast("success", r.message);
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast("error", (err as Error).message);
    }
  }

  async function toggle(s: Service) {               // Shows/ hides a service on the website
    try {
      await api(`/api/services/${s.id}`, { method: "PUT", body: { isActive: !s.isActive } });
      load();
    } catch (err) {
      toast("error", (err as Error).message);
    }
  }

  const shown = services?.filter((s) => !filter || s.category === filter);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Manage</p>
          <h1 className="mt-2 font-display text-5xl font-semibold">Services</h1>
        </div>
        <button className="btn-dark" onClick={() => openForm()}>
          <Plus className="h-4 w-4" /> Add service
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto">
        {(["", ...CATEGORIES] as const).map((c) => (
          <button
            key={c || "all"}
            onClick={() => setFilter(c)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm transition ${filter === c ? "border-ink bg-ink text-white" : "border-blush-200 hover:border-blush-400"}`}
          >
            {c ? CATEGORY_LABELS[c] : "All"}
          </button>
        ))}
      </div>

      {!shown ? (
        <div className="h-64 animate-pulse rounded-3xl bg-blush-50" />
      ) : shown.length === 0 ? (
        <EmptyState icon={<Scissors className="h-7 w-7" />} title="No services" text="Add your first service to the menu." />
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-blush-200">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-blush-50 text-xs tracking-wider text-muted uppercase">
              <tr>
                <th className="px-5 py-4 font-medium">Service</th>
                <th className="px-5 py-4 font-medium">Category</th>
                <th className="px-5 py-4 font-medium">Duration</th>
                <th className="px-5 py-4 font-medium">Price</th>
                <th className="px-5 py-4 font-medium">Visible</th>
                <th className="px-5 py-4 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blush-100">
              {shown.map((s) => (
                <tr key={s.id} className={s.isActive ? "" : "opacity-50"}>
                  <td className="px-5 py-4">
                    <p className="font-medium">{s.name}</p>
                    <p className="line-clamp-1 max-w-xs text-xs text-muted">{s.description}</p>
                  </td>
                  <td className="px-5 py-4">{CATEGORY_LABELS[s.category]}</td>
                  <td className="px-5 py-4">{s.durationMin} min</td>
                  <td className="px-5 py-4">{formatPrice(s.price)}</td>
                  <td className="px-5 py-4">
                    <button
                      onClick={() => toggle(s)}
                      role="switch"
                      aria-checked={s.isActive}
                      className={`relative h-6 w-11 rounded-full transition ${s.isActive ? "bg-emerald-500" : "bg-neutral-300"}`}
                    >
                      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${s.isActive ? "left-[22px]" : "left-0.5"}`} />
                    </button>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1">
                      <button className="btn-ghost p-2" onClick={() => openForm(s)} aria-label="Edit">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button className="btn-ghost p-2 text-red-600 hover:bg-red-50" onClick={() => setDeleteTarget(s)} aria-label="Delete">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Edit service" : "New service"}>
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2" noValidate>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="s-name">Name</label>
            <input id="s-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            {errors.name && <p className="field-error">{errors.name}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="s-desc">Description</label>
            <textarea id="s-desc" rows={3} className="input resize-none" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            {errors.description && <p className="field-error">{errors.description}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="s-cat">Category</label>
            <select id="s-cat" className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Category })}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="s-dur">Duration (min)</label>
            <input id="s-dur" type="number" min={15} step={15} className="input" value={form.durationMin} onChange={(e) => setForm({ ...form, durationMin: Number(e.target.value) })} />
            {errors.durationMin && <p className="field-error">{errors.durationMin}</p>}
          </div>
          <div>
            <label className="label" htmlFor="s-price">Price (Rs.)</label>
            <input id="s-price" type="number" min={0} step={100} className="input" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
            {errors.price && <p className="field-error">{errors.price}</p>}
          </div>
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input type="checkbox" className="h-4 w-4 accent-ink" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
            Show on the website
          </label>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" className="btn-outline" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button className="btn-dark" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete service?">
        <p className="text-muted">
          <strong className="text-ink">{deleteTarget?.name}</strong> will be removed. If it already has bookings, it will be
          hidden instead so booking history stays correct.
        </p>
        <div className="mt-8 flex justify-end gap-2">
          <button className="btn-outline" onClick={() => setDeleteTarget(null)}>
            Cancel
          </button>
          <button className="btn bg-red-600 text-white hover:bg-red-700" onClick={remove}>
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}
