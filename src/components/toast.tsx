"use client";

import { Check, X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

type Toast = {
  id: number;
  title: string;
  detail?: string;
  /** When set, the toast shows a progress bar that fills over this many milliseconds. */
  progressMs?: number;
  /** Shown once the progress bar is full. */
  doneTitle?: string;
  doneDetail?: string;
};

type ToastApi = { show: (toast: Omit<Toast, "id">) => void };

const ToastContext = createContext<ToastApi>({ show: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    setToasts((all) => all.filter((t) => t.id !== id));
  }, []);

  const show = useCallback((toast: Omit<Toast, "id">) => {
    const id = nextId.current++;
    setToasts((all) => [...all.slice(-2), { ...toast, id }]);
  }, []);

  const api = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-3 bottom-28 z-50 flex flex-col items-center gap-2 lg:inset-x-auto lg:right-6 lg:bottom-6 lg:items-end"
      >
        {toasts.map((t) => (
          <ToastCard key={t.id} toast={t} onDone={() => dismiss(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastCard({ toast, onDone }: { toast: Toast; onDone: () => void }) {
  const [progress, setProgress] = useState(toast.progressMs ? 0 : 1);
  const finished = progress >= 1;

  useEffect(() => {
    if (!toast.progressMs) return;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / toast.progressMs!);
      setProgress(p);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [toast.progressMs]);

  useEffect(() => {
    if (!finished) return;
    const timer = setTimeout(onDone, 4200);
    return () => clearTimeout(timer);
  }, [finished, onDone]);

  const title = finished && toast.doneTitle ? toast.doneTitle : toast.title;
  const detail = finished && toast.doneTitle ? toast.doneDetail : toast.detail;

  return (
    <div className="motion-toast pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-3xl bg-ink p-4 text-white shadow-[0_20px_40px_-20px_rgba(2,6,24,.6)]">
      {finished && (
        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-white text-ink">
          <Check aria-hidden className="size-4" strokeWidth={3} />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{title}</p>
        {detail && <p className="mt-0.5 text-sm text-white/75">{detail}</p>}
        {!finished && (
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            aria-label={title}
            className="mt-3 h-2 overflow-hidden rounded-full bg-white/20"
          >
            <div className="h-full rounded-full bg-white" style={{ width: `${progress * 100}%` }} />
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={onDone}
        aria-label="Dismiss"
        className="-m-1 grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
      >
        <X aria-hidden className="size-4" />
      </button>
    </div>
  );
}
