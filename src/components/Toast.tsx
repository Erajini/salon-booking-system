"use client";

import {CircleCheck, CircleX } from "lucide-react";
import {createContext, useCallback, useContext, useState, type ReactNode } from "react";

type Toast = { id: number; type: "success" | "error"; text: string };
const ToastContext = createContext<(type: Toast["type"], text: string) => void>(() => {});

export function useToast(  ) {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const push = useCallback((type: Toast["type"], text: string) => {
    const id = Date.now( ) + Math.random();
    setToasts((t) => [...t, { id, type, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className="animate-fade-up pointer-events-auto flex items-start gap-3 rounded-2xl border border-blush-200 bg-white p-4 text-sm shadow-xl"
          >
            {t.type === "success" ? (
              <CircleCheck className="h-5 w-5 shrink-0 text-emerald-600" />
            ) : (
              <CircleX className="h-5 w-5 shrink-0 text-red-600" />
            )}
            <p>{t.text}</p>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
