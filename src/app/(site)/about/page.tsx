import type { Metadata } from "next";
import Link from "next/link";
import { SectionLabel } from "@/components/section-label";
import { about, services, site } from "@/lib/site";

export const metadata: Metadata = {
  title: `About — ${site.name}`,
  description: about.intro,
};

export default function AboutPage() {
  return (
    <main className="flex-1">
      {/* Intro */}
      <section className="mx-auto max-w-6xl px-6 pb-24 pt-28 sm:pt-36">
        <p className="mb-6 font-mono text-xs uppercase tracking-[0.2em] text-muted">
          About {site.name}
        </p>
        <h1 className="max-w-3xl text-4xl font-semibold leading-[1.1] tracking-tight text-balance sm:text-5xl">
          {about.headline}
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted text-pretty">{about.intro}</p>
      </section>

      {/* Story */}
      <section className="border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-24 md:grid-cols-[1fr_1.6fr]">
          <div>
            <SectionLabel index="01" label="Our story" />
            <h2 className="mt-4 text-3xl font-semibold tracking-tight">Why we do this.</h2>
          </div>
          <div className="space-y-5 text-lg leading-relaxed text-pretty">
            {about.story.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <dl className="grid gap-4 border-t border-line pt-6 text-base sm:grid-cols-2">
              <div>
                <dt className="text-sm text-muted">Languages we write</dt>
                <dd className="mt-1">{about.languages.join(", ")}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Tools we build with</dt>
                <dd className="mt-1">{about.tools.join(", ")}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <SectionLabel index="02" label="How we work" />
          <h2 className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight">
            What you can expect from us.
          </h2>
          <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
            {about.values.map((v) => (
              <article key={v.title} className="bg-surface p-8">
                <h3 className="text-lg font-semibold">{v.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{v.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* What we build */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <SectionLabel index="03" label="What we build" />
          <ul className="mt-10 divide-y divide-line border-y border-line">
            {services.map((s) => (
              <li key={s.id} className="grid gap-2 py-6 sm:grid-cols-[1fr_2fr]">
                <span className="font-semibold">{s.title}</span>
                <span className="text-muted">{s.summary}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-6 py-24 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-3xl font-semibold tracking-tight">Have a project in mind?</h2>
          <Link
            href="/#contact"
            className="rounded-full bg-accent px-6 py-3.5 font-semibold text-on-accent transition-opacity hover:opacity-85"
          >
            Send us an inquiry
          </Link>
        </div>
      </section>
    </main>
  );
}
