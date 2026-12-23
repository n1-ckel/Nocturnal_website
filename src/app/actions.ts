"use server";

import { Resend } from "resend";
import { z } from "zod";
import { budgets, services, site } from "@/lib/site";

const serviceIds = services.map((s) => s.id) as [string, ...string[]];

const inquirySchema = z.object({
  name: z.string().trim().min(2, { error: "Please enter your name." }).max(100),
  email: z.email({ error: "Please enter a valid email." }).max(200),
  phone: z.string().trim().max(30).optional(),
  service: z.enum(serviceIds, { error: "Please choose a service." }),
  budget: z.enum(budgets as [string, ...string[]]).optional(),
  message: z
    .string()
    .trim()
    .min(10, { error: "Tell us a little more (at least 10 characters)." })
    .max(3000),
});

type Fields = z.infer<typeof inquirySchema>;

export type InquiryState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Partial<Record<keyof Fields, string[]>>;
  values?: Partial<Record<keyof Fields, string>>;
};

export async function sendInquiry(
  _prev: InquiryState,
  formData: FormData,
): Promise<InquiryState> {
  // Honeypot: real people never see or fill this field.
  if (formData.get("company_website")) {
    return { status: "success" };
  }

  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? "") || undefined,
    service: String(formData.get("service") ?? ""),
    budget: String(formData.get("budget") ?? "") || undefined,
    message: String(formData.get("message") ?? ""),
  };

  const parsed = inquirySchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      errors: z.flattenError(parsed.error).fieldErrors,
      values: raw,
    };
  }

  const data = parsed.data;
  const serviceTitle = services.find((s) => s.id === data.service)?.title ?? data.service;
  const body = [
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Phone: ${data.phone ?? "-"}`,
    `Service: ${serviceTitle}`,
    `Budget: ${data.budget ?? "-"}`,
    "",
    data.message,
  ].join("\n");

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.INQUIRY_TO_EMAIL;

  // Local development without email set up: log the inquiry instead.
  if (!apiKey || !to) {
    // Never tell a visitor "sent" on the live site when nothing was delivered.
    if (process.env.NODE_ENV === "production") {
      return {
        status: "error",
        message: `The form can't deliver messages right now. Please email us at ${site.contactEmail} instead.`,
        values: raw,
      };
    }
    console.log("\n[inquiry] RESEND_API_KEY or INQUIRY_TO_EMAIL not set. Inquiry:\n" + body);
    return { status: "success" };
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: process.env.INQUIRY_FROM_EMAIL || `${site.name} <onboarding@resend.dev>`,
      to,
      replyTo: data.email,
      subject: `New inquiry: ${serviceTitle} — ${data.name}`,
      text: body,
    });
    if (error) throw new Error(error.message);
  } catch (err) {
    console.error("[inquiry] send failed", err);
    return {
      status: "error",
      message: "Something went wrong sending your message. Please try again shortly.",
      values: raw,
    };
  }

  return { status: "success" };
}
