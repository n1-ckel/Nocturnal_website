import Link from "next/link";
import { site } from "@/lib/site";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-background/80 backdrop-blur">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2 text-sm font-semibold tracking-tight">
          <span
            aria-hidden
            className="h-2 w-2 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]"
          />
          {site.name}
        </Link>
        <div className="flex items-center gap-6 text-sm text-muted">
          <Link href="/#services" className="hidden hover:text-foreground sm:inline">
            Services
          </Link>
          <Link href="/#process" className="hidden hover:text-foreground sm:inline">
            Process
          </Link>
          <Link href="/about" className="hover:text-foreground">
            About
          </Link>
          <Link
            href="/#contact"
            className="rounded-full bg-foreground px-4 py-1.5 text-background transition-opacity hover:opacity-80"
          >
            Contact
          </Link>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
