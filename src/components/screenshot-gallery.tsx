"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export type Shot = {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  /** "wide" spans the full row; "half" sits beside another half; "narrow" is a phone screen. */
  size: "wide" | "half" | "narrow";
};

// Large screenshots that open full size in a lightbox when clicked.
export function ScreenshotGallery({ shots }: { shots: readonly Shot[] }) {
  const [open, setOpen] = useState<Shot | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const span = (s: Shot) =>
    s.size === "wide" ? "lg:col-span-12" : s.size === "narrow" ? "lg:col-span-4" : "lg:col-span-8";

  return (
    <>
      <div className="grid gap-x-8 gap-y-12 lg:grid-cols-12">
        {shots.map((s) => (
          <figure key={s.src} className={span(s)}>
            <button
              type="button"
              onClick={() => setOpen(s)}
              className="group relative block w-full cursor-zoom-in overflow-hidden rounded-2xl border border-line bg-device"
              aria-label={`Enlarge: ${s.alt}`}
            >
              <Image
                src={s.src}
                alt={s.alt}
                width={s.width}
                height={s.height}
                quality={90}
                sizes={
                  s.size === "wide"
                    ? "(min-width: 1152px) 1104px, 100vw"
                    : s.size === "narrow"
                      ? "(min-width: 1024px) 360px, 100vw"
                      : "(min-width: 1024px) 720px, 100vw"
                }
                className="block h-auto w-full transition-transform duration-500 group-hover:scale-[1.01]"
              />
              <span className="absolute bottom-3 right-3 rounded-full bg-background/85 px-3 py-1 font-mono text-xs opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                Click to enlarge ↗
              </span>
            </button>
            <figcaption className="mt-3 text-sm text-muted text-pretty">{s.caption}</figcaption>
          </figure>
        ))}
      </div>

      <dialog
        ref={dialog}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === e.currentTarget && setOpen(null)}
        className="m-auto max-h-[94vh] max-w-[96vw] overflow-auto rounded-2xl border border-line bg-background p-0 text-foreground backdrop:bg-black/75 backdrop:backdrop-blur-sm"
      >
        {open && (
          <div>
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-background/95 px-4 py-2.5">
              <span className="text-sm text-muted">{open.caption}</span>
              <button
                type="button"
                onClick={() => setOpen(null)}
                className="shrink-0 rounded-full border border-line px-3 py-1 text-sm hover:border-foreground"
              >
                Close ✕
              </button>
            </div>
            <Image
              src={open.src}
              alt={open.alt}
              width={open.width}
              height={open.height}
              quality={90}
              sizes="96vw"
              className="block h-auto"
              style={{ width: `min(${Math.round(open.width / 2)}px, 96vw)` }}
            />
          </div>
        )}
      </dialog>
    </>
  );
}
