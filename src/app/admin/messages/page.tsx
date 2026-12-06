"use client";

import {Inbox, Mail, MailOpen, Phone, Trash2 } from "lucide-react";
import {useCallback, useEffect, useState } from "react";
import {useToast} from "@/components/Toast";
import { EmptyState } from "@/components/ui";
import { api } from "@/lib/client";
import { formatDateTime } from "@/lib/time";
import type {ContactMessage} from "@/lib/types";

export default function AdminMessagesPage() {
  const toast = useToast();
  const   [messages, setMessages] = useState<ContactMessage[] | null>(null);
  const [unreadOnly, setUnreadOnly] = useState(false);

  const load = useCallback(() => {
    api<{ messages: ContactMessage[] }>(`/api/messages${unreadOnly ? "?unread=true" : ""}`)
      .then((r) => setMessages(r.messages))
      .catch((e) => toast("error", e.message));
  }, [unreadOnly, toast]);
  useEffect(load, [load]);

  async function markRead(m: ContactMessage) {
    try {
      await api(`/api/messages/${m.id}`, { method: "PATCH", body: { isRead: !m.isRead } });
      load();
    } catch (err) {
      toast("error", (err as Error).message);
    }
  }

  async function remove(m: ContactMessage) {
    try {
      await api(`/api/messages/${m.id}`, { method: "DELETE" });
      toast("success", "Message deleted");
      load();
    } catch (err) {
      toast("error", (err as Error).message);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Inbox</p>
          <h1 className="mt-2 font-display text-5xl font-semibold">Messages</h1>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-ink" checked={unreadOnly} onChange={(e) => setUnreadOnly(e.target.checked)} />
          Unread only
        </label>
      </div>

      {!messages ? (
        <div className="h-64 animate-pulse rounded-3xl bg-blush-50" />
      ) : messages.length === 0 ? (
        <EmptyState icon={<Inbox className="h-7 w-7" />} title="Inbox zero" text="Messages from the Contact page will appear here." />
      ) : (
        <div className="space-y-3">
          {messages.map((m) => (
            <article key={m.id} className={`card p-6 ${m.isRead ? "" : "border-blush-400 ring-1 ring-blush-300"}`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="flex items-center gap-2 font-medium">
                    {!m.isRead && <span className="h-2 w-2 rounded-full bg-blush-500" />} {m.subject}
                  </h3>
                  <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                    <span>{m.name}</span>
                    <a href={`mailto:${m.email}`} className="flex items-center gap-1 hover:text-ink">
                      <Mail className="h-3 w-3" /> {m.email}
                    </a>
                    {m.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="h-3 w-3" /> {m.phone}
                      </span>
                    )}
                    <span>{formatDateTime(m.createdAt)}</span>
                  </p>
                </div>
                <div className="flex gap-1">
                  <button className="btn-ghost btn-sm" onClick={() => markRead(m)}>
                    {m.isRead ? <Mail className="h-4 w-4" /> : <MailOpen className="h-4 w-4" />} {m.isRead ? "Mark unread" : "Mark read"}
                  </button>
                  <button className="btn-ghost p-2 text-red-600 hover:bg-red-50" onClick={() => remove(m)} aria-label="Delete">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="mt-4 text-sm whitespace-pre-line text-ink/80">{m.message}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
