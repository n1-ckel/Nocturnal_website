import Link from "next/link";
import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          © <Year /> {site.name}
        </p>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/about" className="hover:text-foreground">
            About
          </Link>
          {site.contactEmail && (
            <a href={`mailto:${site.contactEmail}`} className="hover:text-foreground">
              {site.contactEmail}
            </a>
          )}
          {site.whatsapp && (
            <a href={`https://wa.me/${site.whatsapp}`} className="hover:text-foreground">
              WhatsApp
            </a>
          )}
          {site.facebook && (
            <a href={site.facebook} className="hover:text-foreground">
              Facebook
            </a>
          )}
          {site.instagram && (
            <a
              href={`https://instagram.com/${site.instagram}`}
              className="hover:text-foreground"
            >
              Instagram
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}

async function Year() {
  "use cache";
  return new Date().getFullYear();
}
