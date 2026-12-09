import { InquiryForm } from "@/components/inquiry-form";
import { services, site, steps } from "@/lib/site";

export default function Home() {
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-line bg-background/80 backdrop-blur">
        <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <a href="#" className="text-sm font-semibold tracking-tight">
            {site.name}
          </a>
          <div className="flex items-center gap-6 text-sm text-muted">
            <a href="#services" className="hidden hover:text-foreground sm:inline">
              Services
            </a>
            <a href="#process" className="hidden hover:text-foreground sm:inline">
              Process
            </a>
            <a
              href="#contact"
              className="rounded-full bg-foreground px-4 py-1.5 text-background transition-opacity hover:opacity-80"
            >
              Contact
            </a>
          </div>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-5xl px-6 pb-24 pt-28 sm:pt-36">
          <p className="mb-6 font-mono text-xs uppercase tracking-[0.2em] text-muted">
            Websites · Dashboards · Table QR
          </p>
          <h1 className="max-w-3xl text-4xl font-semibold leading-[1.1] tracking-tight text-balance sm:text-6xl">
            Digital tools that make your business run smoother.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted text-pretty">{site.tagline}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href="#contact"
              className="rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-opacity hover:opacity-80"
            >
              Start a project
            </a>
            <a
              href="#services"
              className="rounded-full border border-line px-6 py-3 text-sm font-medium transition-colors hover:border-foreground"
            >
              See what we do
            </a>
          </div>
        </section>

        {/* Services */}
        <section id="services" className="scroll-mt-20 border-t border-line">
          <div className="mx-auto max-w-5xl px-6 py-24">
            <SectionLabel index="01" label="Services" />
            <h2 className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight">
              Three things, done well.
            </h2>
            <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
              {services.map((s) => (
                <article key={s.id} className="flex flex-col bg-background p-8">
                  <h3 className="text-lg font-semibold">{s.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{s.summary}</p>
                  <ul className="mt-6 space-y-2 text-sm">
                    {s.points.map((p) => (
                      <li key={p} className="flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-accent" aria-hidden />
                        {p}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Process */}
        <section id="process" className="scroll-mt-20 border-t border-line">
          <div className="mx-auto max-w-5xl px-6 py-24">
            <SectionLabel index="02" label="Process" />
            <h2 className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight">
              Simple from first message to launch.
            </h2>
            <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, i) => (
                <li key={step.title}>
                  <span className="font-mono text-xs text-muted">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-2 font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="scroll-mt-20 border-t border-line">
          <div className="mx-auto grid max-w-5xl gap-14 px-6 py-24 md:grid-cols-[1fr_1.4fr]">
            <div>
              <SectionLabel index="03" label="Contact" />
              <h2 className="mt-4 text-3xl font-semibold tracking-tight">
                Interested? Let&apos;s talk.
              </h2>
              <p className="mt-4 text-muted text-pretty">
                Tell us a bit about your business and what you need. We usually reply
                within one working day.
              </p>
            </div>
            <InquiryForm />
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-6 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <Year /> {site.name}
          </p>
          <div className="flex gap-6">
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
    </>
  );
}

async function Year() {
  "use cache";
  return new Date().getFullYear();
}

function SectionLabel({ index, label }: { index: string; label: string }) {
  return (
    <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
      <span className="text-accent">{index}</span> — {label}
    </p>
  );
}
