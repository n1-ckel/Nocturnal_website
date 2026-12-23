// A playable demo in a framed window, like a video player.
export function DemoPlayer({ title, src }: { title: string; src: string }) {
  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-device shadow-2xl">
      <div className="flex items-center gap-3 border-b border-device-edge px-4 py-2.5 text-[#f7ecd5]">
        <span aria-hidden className="flex gap-1.5">
          <i className="h-2.5 w-2.5 rounded-full bg-[#ff4d5a]" />
          <i className="h-2.5 w-2.5 rounded-full bg-[#f7ecd5]/40" />
          <i className="h-2.5 w-2.5 rounded-full bg-[#f7ecd5]/40" />
        </span>
        <span className="truncate font-mono text-xs opacity-75">{title} · live demo</span>
        <a
          href={src}
          target="_blank"
          rel="noopener"
          className="ml-auto hidden shrink-0 rounded-full border border-device-edge px-3 py-1 text-xs hover:border-[#f7ecd5] sm:block"
        >
          Full screen ↗
        </a>
      </div>
      {/* On phones a full page is easier to use than a small scrolling window */}
      <a
        href={src}
        target="_blank"
        rel="noopener"
        className="block border-b border-device-edge px-4 py-3 text-center text-sm font-semibold text-[#f7ecd5] sm:hidden"
      >
        Open full screen, easier on a phone ↗
      </a>
      <iframe
        src={src}
        title={`${title} live demo`}
        loading="lazy"
        className="block h-[560px] w-full bg-device sm:h-[600px]"
      />
    </div>
  );
}
