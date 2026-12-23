import { DemoPlayer } from "@/components/demo-player";
import { InquiryForm } from "@/components/inquiry-form";
import { OrderDemo } from "@/components/order-demo";
import { SectionLabel } from "@/components/section-label";
import { ScreenshotGallery } from "@/components/screenshot-gallery";
import { dashboardWork, services, site, steps, work } from "@/lib/site";

export default function Home() {
  return (
    <main className="flex-1">
      {/* Hero: the working order demo is the first thing visitors see */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-10 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:pb-28">
        <div>
          <p className="mb-5 font-mono text-xs text-muted">
            Websites · Dashboards · Table QR ordering · Small apps
          </p>
          <h1 className="text-[clamp(2.6rem,6vw,4.75rem)] leading-[1] text-balance">
            Try it. <span className="text-accent">Order a coffee</span> right here.
          </h1>
          <p className="mt-6 max-w-[30em] text-lg text-muted text-pretty">
            Scan the table card on the phone. Your order lands on the kitchen screen in real
            time. This is the kind of thing we build for cafés, shops and growing teams.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#contact"
              className="rounded-full bg-accent px-6 py-3.5 font-semibold text-on-accent transition-opacity hover:opacity-85"
            >
              Start a project
            </a>
            <a
              href="#services"
              className="rounded-full border border-line px-6 py-3.5 font-semibold transition-colors hover:border-foreground"
            >
              See what we do
            </a>
          </div>
        </div>
        <OrderDemo />
      </section>

      {/* Services */}
      <section id="services" className="scroll-mt-20 border-t border-line">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <SectionLabel index="01" label="Services" />
          <h2 className="mt-4 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
            Four things, done well.
          </h2>
          <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((s) => (
              <article key={s.id} className="border-t-2 border-accent pt-5">
                <h3 className="text-2xl font-semibold tracking-tight">{s.title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{s.summary}</p>
                <ul className="mt-5 space-y-1.5 font-mono text-[13px]">
                  {s.points.map((p) => (
                    <li key={p}>— {p}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Our work: Table Order, playable in a window like a video player */}
      <section id="work" className="scroll-mt-20 border-t border-line">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <SectionLabel index="02" label="Our work" />

          <DemoPlayer title="Table Order" src="/demo/table-order" />

          {/* Title + description, under the player */}
          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <div>
              <h2 className="text-3xl sm:text-4xl">
                <span className="text-accent">{work.title}:</span> {work.headline}
              </h2>
              <p className="mt-5 leading-relaxed text-muted text-pretty">{work.intro}</p>
              <p className="mt-4 leading-relaxed text-pretty">{work.tryIt}</p>
              <p className="mt-4 leading-relaxed text-muted text-pretty">{work.dashboardNote}</p>
              <a
                href="#contact"
                className="mt-7 inline-block rounded-full bg-accent px-6 py-3.5 font-semibold text-on-accent transition-opacity hover:opacity-85"
              >
                Want this for your business?
              </a>
            </div>
            <div>
              <ul className="space-y-2">
                {work.features.map((f) => (
                  <li key={f} className="flex gap-3">
                    <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 font-mono text-xs text-muted">{work.stack}</p>
            </div>
          </div>

          {/* Screenshots, large and click-to-enlarge */}
          <h3 className="mt-20 text-2xl sm:text-3xl">Inside the system</h3>
          <p className="mt-2 mb-8 max-w-2xl text-muted text-pretty">
            The owner, kitchen and guest screens at full size. Select any image to enlarge it.
          </p>
          <ScreenshotGallery shots={work.images} />

          {/* Second demo: a dashboard for any shop */}
          <div id="dashboard-demo" className="mt-24 scroll-mt-24 border-t border-line pt-16">
            <h2 className="text-3xl sm:text-4xl">
              <span className="text-accent">{dashboardWork.title}:</span> {dashboardWork.headline}
            </h2>
            <p className="mt-5 max-w-3xl leading-relaxed text-muted text-pretty">{dashboardWork.intro}</p>
            <DemoPlayer title={dashboardWork.title} src="/demo/dashboard" />
            <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              <div>
                <p className="leading-relaxed text-pretty">{dashboardWork.tryIt}</p>
                <a
                  href="#contact"
                  className="mt-7 inline-block rounded-full bg-accent px-6 py-3.5 font-semibold text-on-accent transition-opacity hover:opacity-85"
                >
                  Ask about a dashboard
                </a>
              </div>
              <ul className="space-y-2">
                {dashboardWork.features.map((f) => (
                  <li key={f} className="flex gap-3">
                    <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Process */}
      <section id="process" className="scroll-mt-20 border-t border-line bg-surface">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <SectionLabel index="03" label="Process" />
          <h2 className="mt-4 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
            Simple from first message to launch.
          </h2>
          <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <li key={step.title}>
                <span className="font-mono text-sm text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-2 text-xl font-semibold">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="scroll-mt-20 border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-14 px-6 py-20 md:grid-cols-[1fr_1.4fr]">
          <div>
            <SectionLabel index="04" label="Contact" />
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Interested? Let&apos;s talk.
            </h2>
            <p className="mt-4 text-muted text-pretty">
              Tell us a bit about your business and what you need. We usually reply within
              one working day.
            </p>
            {site.contactEmail && (
              <p className="mt-6 text-sm text-muted">
                Prefer email?{" "}
                <a
                  href={`mailto:${site.contactEmail}`}
                  className="font-medium text-foreground underline decoration-accent underline-offset-4"
                >
                  {site.contactEmail}
                </a>
              </p>
            )}
          </div>
          <InquiryForm />
        </div>
      </section>
    </main>
  );
}
