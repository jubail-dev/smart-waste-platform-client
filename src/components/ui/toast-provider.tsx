"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";

type ToastType = "success" | "error" | "warning" | "info";
type ToastItem = { id: number; type: ToastType; title: string; description?: string };
type ConfirmRequest = { title: string; message: string; confirmLabel: string; cancelLabel: string; danger: boolean };

let toastId = 0;

export function notify(type: ToastType, title: string, description?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("ecocycle:toast", { detail: { id: ++toastId, type, title, description } }));
}

export function confirmAction(message: string, options?: Partial<ConfirmRequest>): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  return new Promise((resolve) => {
    window.dispatchEvent(new CustomEvent("ecocycle:confirm", {
      detail: {
        request: {
          title: options?.title || "Are you sure?",
          message,
          confirmLabel: options?.confirmLabel || "Confirm",
          cancelLabel: options?.cancelLabel || "Cancel",
          danger: options?.danger ?? true,
        },
        resolve,
      },
    }));
  });
}

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmation, setConfirmation] = useState<ConfirmRequest | null>(null);
  const [resolveConfirmation, setResolveConfirmation] = useState<((value: boolean) => void) | null>(null);

  const closeConfirmation = useCallback((confirmed: boolean) => {
    resolveConfirmation?.(confirmed);
    setConfirmation(null);
    setResolveConfirmation(null);
  }, [resolveConfirmation]);

  useEffect(() => {
    const onToast = (event: Event) => {
      const item = (event as CustomEvent<ToastItem>).detail;
      setToasts((current) => [...current, item].slice(-4));
      window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== item.id)), 4600);
    };
    const onConfirm = (event: Event) => {
      const detail = (event as CustomEvent<{ request: ConfirmRequest; resolve: (value: boolean) => void }>).detail;
      setConfirmation(detail.request);
      setResolveConfirmation(() => detail.resolve);
    };
    window.addEventListener("ecocycle:toast", onToast);
    window.addEventListener("ecocycle:confirm", onConfirm);
    return () => {
      window.removeEventListener("ecocycle:toast", onToast);
      window.removeEventListener("ecocycle:confirm", onConfirm);
    };
  }, []);

  useEffect(() => {
    if (!confirmation) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeConfirmation(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmation, closeConfirmation]);

  return (
    <>
      {children}
      <div aria-live="polite" aria-relevant="additions" className="pointer-events-none fixed right-4 top-4 z-[120] flex w-[min(100vw-2rem,390px)] flex-col gap-3">
        {toasts.map((toast) => {
          const styles = {
            success: "border-emerald-200 bg-white text-emerald-950",
            error: "border-rose-200 bg-white text-rose-950",
            warning: "border-amber-200 bg-white text-amber-950",
            info: "border-sky-200 bg-white text-sky-950",
          }[toast.type];
          const icon = { success: "✓", error: "!", warning: "⚠", info: "i" }[toast.type];
          const iconStyle = {
            success: "bg-emerald-100 text-emerald-700",
            error: "bg-rose-100 text-rose-700",
            warning: "bg-amber-100 text-amber-700",
            info: "bg-sky-100 text-sky-700",
          }[toast.type];
          return (
            <div key={toast.id} className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-4 shadow-[0_18px_55px_-22px_rgba(15,23,42,0.38)] backdrop-blur-xl animate-in slide-in-from-top-2 fade-in duration-200 ${styles}`}>
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base font-bold ${iconStyle}`}>{icon}</span>
              <div className="min-w-0 flex-1 pt-0.5">
                <p className="text-sm font-bold">{toast.title}</p>
                {toast.description && <p className="mt-1 text-xs leading-5 opacity-75">{toast.description}</p>}
              </div>
              <button type="button" aria-label="Dismiss notification" onClick={() => setToasts((current) => current.filter((item) => item.id !== toast.id))} className="rounded-lg px-1 text-lg leading-none opacity-50 transition hover:bg-slate-100 hover:opacity-100">×</button>
            </div>
          );
        })}
      </div>
      {confirmation && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[3px]" onMouseDown={(event) => { if (event.target === event.currentTarget) closeConfirmation(false); }}>
          <section role="alertdialog" aria-modal="true" aria-labelledby="ecocycle-confirm-title" className="w-full max-w-md rounded-3xl border border-white/70 bg-white p-6 shadow-[0_30px_100px_-25px_rgba(15,23,42,0.55)]">
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-bold ${confirmation.danger ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-700"}`}>{confirmation.danger ? "!" : "✓"}</div>
            <h2 id="ecocycle-confirm-title" className="mt-5 text-lg font-bold tracking-tight text-slate-950">{confirmation.title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{confirmation.message}</p>
            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => closeConfirmation(false)} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">{confirmation.cancelLabel}</button>
              <button type="button" onClick={() => closeConfirmation(true)} className={`rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-sm transition ${confirmation.danger ? "bg-rose-600 hover:bg-rose-700" : "bg-emerald-600 hover:bg-emerald-700"}`}>{confirmation.confirmLabel}</button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
