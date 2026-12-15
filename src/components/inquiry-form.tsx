"use client";

import { useActionState } from "react";
import { sendInquiry, type InquiryState } from "@/app/actions";
import { budgets, services } from "@/lib/site";

const initialState: InquiryState = { status: "idle" };

const inputClass =
  "w-full rounded-lg border border-line bg-surface px-4 py-3 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-foreground aria-invalid:border-red-500";

export function InquiryForm() {
  const [state, formAction, pending] = useActionState(sendInquiry, initialState);

  if (state.status === "success") {
    return (
      <div
        role="status"
        className="flex flex-col justify-center rounded-2xl border border-line bg-surface p-10"
      >
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Sent</p>
        <h3 className="mt-3 text-2xl font-semibold tracking-tight">Thanks, we got it.</h3>
        <p className="mt-3 text-muted">
          We&apos;ll review your inquiry and get back to you soon.
        </p>
      </div>
    );
  }

  const v = state.values ?? {};
  const e = state.errors ?? {};

  return (
    // key resets defaultValues when the server returns new values
    <form key={JSON.stringify(v)} action={formAction} noValidate className="grid gap-5">
      {/* Honeypot (hidden from people, bots fill it) */}
      <div className="hidden" aria-hidden>
        <label>
          Website <input name="company_website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name" error={e.name}>
          <input
            name="name"
            autoComplete="name"
            defaultValue={v.name}
            aria-invalid={!!e.name}
            className={inputClass}
            required
          />
        </Field>
        <Field label="Email" error={e.email}>
          <input
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={v.email}
            aria-invalid={!!e.email}
            className={inputClass}
            required
          />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Phone / WhatsApp" optional error={e.phone}>
          <input
            name="phone"
            type="tel"
            autoComplete="tel"
            defaultValue={v.phone}
            className={inputClass}
          />
        </Field>
        <Field label="Budget" optional error={e.budget}>
          <select name="budget" defaultValue={v.budget ?? ""} className={inputClass}>
            <option value="">Select…</option>
            {budgets.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">I&apos;m interested in</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {services.map((s) => (
            <label
              key={s.id}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-surface px-4 py-3 text-sm transition-colors has-checked:border-foreground has-checked:bg-foreground has-checked:text-background has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
            >
              <input
                type="radio"
                name="service"
                value={s.id}
                defaultChecked={v.service === s.id}
                className="sr-only"
              />
              {s.title}
            </label>
          ))}
        </div>
        {e.service && <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{e.service[0]}</p>}
      </fieldset>

      <Field label="Message" error={e.message}>
        <textarea
          name="message"
          rows={5}
          defaultValue={v.message}
          aria-invalid={!!e.message}
          placeholder="What does your business do, and what would you like built?"
          className={`${inputClass} resize-y`}
          required
        />
      </Field>

      {state.status === "error" && state.message && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="justify-self-start rounded-full bg-foreground px-7 py-3 text-sm font-medium text-background transition-opacity hover:opacity-80 disabled:opacity-50"
      >
        {pending ? "Sending…" : "Send inquiry"}
      </button>
    </form>
  );
}

function Field({
  label,
  optional,
  error,
  children,
}: {
  label: string;
  optional?: boolean;
  error?: string[];
  children: React.ReactNode;
}) {
  return (
    <label className="grid gap-2">
      <span className="text-sm font-medium">
        {label}
        {optional && <span className="ml-1 font-normal text-muted">(optional)</span>}
      </span>
      {children}
      {error && <span className="text-xs text-red-600 dark:text-red-400">{error[0]}</span>}
    </label>
  );
}
