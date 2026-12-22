import { InquiryForm } from "@/components/inquiry-form";
import { OrderDemo } from "@/components/order-demo";
import { SectionLabel } from "@/components/section-label";
import { services, steps } from "@/lib/site";

export default function Home() {
  return (
    <main className="flex-1">
      {/* Hero: the working order demo is the first thing visitors see */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-10 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:pb-28">
        <div>
          <p className="mb-5 font-mono text-xs text-muted">
            Websites · Dashboards · Table QR ordering · Small apps
          </p>
          <h1 className="text-[clamp(2.6rem,6vw,4.75rem)] font-bold leading-[0.98] tracking-[-0.035em] text-balance">
            Try it. <span className="text-accent">Order a coffee</span> right here.
          </h1>
          <p className="mt-6 max-w-[30em] text-lg text-muted text-pretty">
            Scan the table card on the phone. Your order lands on the kitchen screen in real
            time. This is the kind of thing we build for cafés, shops and growing teams.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#contact"
              className="rounded-md bg-accent px-6 py-3.5 font-semibold text-on-accent transition-opacity hover:opacity-85"
            >
              Start a project
            </a>
            <a
              href="#services"
              className="rounded-md border border-line px-6 py-3.5 font-semibold transition-colors hover:border-foreground"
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

      {/* Process */}
      <section id="process" className="scroll-mt-20 border-t border-line bg-surface">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <SectionLabel index="02" label="Process" />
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
            <SectionLabel index="03" label="Contact" />
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Interested? Let&apos;s talk.
            </h2>
            <p className="mt-4 text-muted text-pretty">
              Tell us a bit about your business and what you need. We usually reply within
              one working day.
            </p>
          </div>
          <InquiryForm />
        </div>
      </section>
    </main>
  );
}
