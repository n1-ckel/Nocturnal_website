import Link from "next/link";
import { site } from "@/lib/site";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-background/85 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-xl font-bold tracking-tight lowercase">
          {site.name}
          <span className="text-accent">.</span>
        </Link>
        <div className="flex items-center gap-5 text-[15px] text-muted sm:gap-6">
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
            className="rounded-md bg-accent px-4 py-1.5 font-semibold text-on-accent transition-opacity hover:opacity-85"
          >
            Contact
          </Link>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
