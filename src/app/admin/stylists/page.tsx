"use client";                      // Admin stylists page 

import {Loader2, Pencil, Plus, Trash2, Users } from "lucide-react";
import {useCallback, useEffect, useState, type FormEvent } from "react";
import {Avatar } from "@/components/StylistCard";                       // stylist photo, initials
import {useToast } from "@/components/Toast";                         // pop up messages
import {EmptyState, Modal } from "@/components/ui";
import {api, RequestError, type FieldErrors } from "@/lib/client";      // helper for calling the API
import type { Stylist } from "@/lib/types";

const EMPTY = { name: "", title: "", bio: "", imageUrl: "", isActive: true };

export default function AdminStylistsPage() {
  const toast = useToast();
  const [stylists, setStylists] = useState<Stylist[] | null>(null);
  const [editing, setEditing] = useState<Stylist | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Stylist | null>(null);

  const load = useCallback(() => {                                      // Gets all stylists from the server, including inactive ones
    api<{ stylists: Stylist[] }>("/api/stylists?includeInactive=true")
      .then((r) => setStylists(r.stylists))
      .catch((e) => toast("error", e.message));
  }, [toast]);
  useEffect(load, [load]);                             // Load the stylists once whe the page open

  function openForm(s?: Stylist) {                   // Opens the pop-up - with the stylist's details for editing/ empty for a new one
    setEditing(s ?? null);
    setForm(s ? { name: s.name, title: s.title, bio: s.bio, imageUrl: s.imageUrl ?? "", isActive: s.isActive } : EMPTY);
    setErrors({});
    setOpen(true);
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      if (editing) await api(`/api/stylists/${editing.id}`, { method: "PUT", body: form });
      else await api("/api/stylists", { method: "POST", body: form });
      toast("success", editing ? "Stylist updated" : "Stylist added");
      setOpen(false);
      load();
    } catch (err) {
      if (err instanceof RequestError) setErrors(err.fields);
      toast("error", (err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!deleteTarget) return;
    try {
      const r = await api<{ message: string }>(`/api/stylists/${deleteTarget.id}`, { method: "DELETE" });
      toast("success", r.message);
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast("error", (err as Error).message);
    }
  }

  const field = (k: "name" | "title" | "imageUrl", label: string) => (
    <div>
      <label className="label" htmlFor={`st-${k}`}>{label}</label>
      <input id={`st-${k}`} className="input" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
      {errors[k] && <p className="field-error">{errors[k]}</p>}
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Manage</p>
          <h1 className="mt-2 font-display text-5xl font-semibold">Stylists</h1>
        </div>
        <button className="btn-dark" onClick={() => openForm()}>
          <Plus className="h-4 w-4" /> Add stylist
        </button>
      </div>

      {!stylists ? (
        <div className="h-64 animate-pulse rounded-3xl bg-blush-50" />
      ) : stylists.length === 0 ? (
        <EmptyState icon={<Users className="h-7 w-7" />} title="No stylists" text="Add your team so customers can book them." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stylists.map((s) => (
            <article key={s.id} className={`card flex gap-4 p-5 ${s.isActive ? "" : "opacity-50"}`}>
              <Avatar stylist={s} />
              <div className="min-w-0 flex-1">
                <h3 className="font-medium">{s.name}</h3>
                <p className="text-xs text-blush-600">{s.title}</p>
                <p className="mt-1 line-clamp-2 text-xs text-muted">{s.bio}</p>
                {!s.isActive && <p className="mt-2 text-xs font-medium text-muted">Inactive</p>}
              </div>
              <div className="flex flex-col gap-1">
                <button className="btn-ghost p-2" onClick={() => openForm(s)} aria-label="Edit">
                  <Pencil className="h-4 w-4" />
                </button>
                <button className="btn-ghost p-2 text-red-600 hover:bg-red-50" onClick={() => setDeleteTarget(s)} aria-label="Delete">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Edit stylist" : "New stylist"}>
        <form onSubmit={save} className="space-y-4" noValidate>
          {field("name", "Name")}
          {field("title", "Title (e.g. Senior Hair Stylist)")}
          <div>
            <label className="label" htmlFor="st-bio">Short bio</label>
            <textarea id="st-bio" rows={3} className="input resize-none" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          </div>
          {field("imageUrl", "Photo URL (optional)")}
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="h-4 w-4 accent-ink" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
            Available for bookings
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-outline" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button className="btn-dark" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Remove stylist?">
        <p className="text-muted">
          <strong className="text-ink">{deleteTarget?.name}</strong> will be removed. If they have bookings, they will be
          set to inactive instead.
        </p>
        <div className="mt-8 flex justify-end gap-2">
          <button className="btn-outline" onClick={() => setDeleteTarget(null)}>
            Cancel
          </button>
          <button className="btn bg-red-600 text-white hover:bg-red-700" onClick={remove}>
            Remove
          </button>
        </div>
      </Modal>
    </div>
  );
}
