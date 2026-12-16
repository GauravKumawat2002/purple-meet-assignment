"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = { titleId: string; onClose: () => void; className?: string; maxWidth?: number; placement?: "center" | "right"; children: ReactNode };

/** Opens a focus-trapping modal with a maximum width in CSS pixels and delegates dismissal. */
export function SurfaceDialog({ titleId, onClose, className = "", maxWidth = 560, placement = "center", children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
      const title = document.getElementById(titleId);
      title?.setAttribute("tabindex", "-1");
      title?.focus({ preventScroll: true });
    }
    return () => dialog?.close();
  }, [titleId]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      style={{ maxWidth }}
      className={"overflow-auto bg-paper p-0 text-ink shadow-xl " + (placement === "right" ? "m-0 ml-auto h-dvh max-h-dvh w-full rounded-l-[20px] " : "m-auto max-h-[calc(100dvh-24px)] w-[calc(100%-24px)] rounded-[20px] ") + className}
      onCancel={(event) => { event.preventDefault(); event.stopPropagation(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div>{children}</div>
    </dialog>
  );
}
