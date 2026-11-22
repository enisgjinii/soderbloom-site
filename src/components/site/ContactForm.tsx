"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Info, TriangleAlert } from "lucide-react";
import { COMPANY } from "@/data/company";
import { contactSchema, quoteSchema, TOPICS, type ApiResult, type ContactInput, type TopicId } from "@/lib/forms";
import { KEYS, readJSON, writeJSON } from "@/lib/storage";

type Variant = "contact" | "quote";

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && (
        <p id={`${id}-err`} className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function ContactForm({ variant = "contact", defaultTopic = "other", defaultMessage = "", code, onDone }: { variant?: Variant; defaultTopic?: TopicId; defaultMessage?: string; code?: string; onDone?: (r: ApiResult) => void }) {
  const schema = variant === "quote" ? quoteSchema : contactSchema;
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput & { code?: string }>({
    resolver: zodResolver(schema) as never,
    defaultValues: { name: "", email: "", phone: "", zip: "", topic: defaultTopic, message: defaultMessage, website: "", code },
    mode: "onTouched",
  });
  const [result, setResult] = useState<ApiResult | null>(null);
  const [netError, setNetError] = useState<string | null>(null);

  const submit = handleSubmit(async (values) => {
    setNetError(null);
    try {
      const res = await fetch(variant === "quote" ? "/api/quote" : "/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...values, code }),
      });
      const data = (await res.json()) as ApiResult;
      if (res.status === 422 && data.fieldErrors) {
        for (const [k, v] of Object.entries(data.fieldErrors)) setError(k as keyof ContactInput, { message: v[0] });
        setNetError(data.message);
        return;
      }
      if (!res.ok) {
        setNetError(data.message || "Something went wrong. Please try again.");
        return;
      }
      if (data.status === "demo") {
        // Keep a local copy so the demo flow is visibly complete; nothing leaves this browser.
        const list = readJSON<unknown[]>(KEYS.requests, []);
        writeJSON(KEYS.requests, [{ ref: data.reference, kind: variant, at: new Date().toISOString(), topic: values.topic, code }, ...list].slice(0, 20));
      }
      setResult(data);
      onDone?.(data);
    } catch {
      setNetError("We couldn't reach the server. Check your connection and try again.");
    }
  });

  if (result) {
    const demo = result.status === "demo";
    return (
      <div role="status" data-testid="form-result" data-status={result.status} className={`rounded-xl border p-6 ${demo ? "border-warn/40 bg-surface" : "border-ok/40 bg-surface"}`}>
        <div className="flex items-start gap-3">
          {demo ? <Info className="mt-0.5 shrink-0 text-warn" /> : <CheckCircle2 className="mt-0.5 shrink-0 text-ok" />}
          <div>
            <h3 className="h3">{demo ? "Demo mode: not sent" : "Request delivered"}</h3>
            <p className="mt-2">{result.message}</p>
            {result.reference && (
              <p className="mt-2 text-sm text-muted">
                Reference <span className="font-mono">{result.reference}</span>
              </p>
            )}
            {demo ? (
              <p className="mt-3 text-sm">
                This site is an independent concept demo, so nothing was sent to Soderbloom&rsquo;s. To reach them for real, call{" "}
                <a className="font-semibold text-accent-text underline" href={COMPANY.phoneHref}>{COMPANY.phone}</a> or email{" "}
                <a className="font-semibold text-accent-text underline" href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>.
              </p>
            ) : (
              <p className="mt-3 text-sm text-muted">Soderbloom&rsquo;s will follow up using the details you provided.</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  const err = (k: string) => (errors as Record<string, { message?: string } | undefined>)[k]?.message;
  const aria = (k: string) => ({ "aria-invalid": err(k) ? true : undefined, "aria-describedby": err(k) ? `${k}-err` : undefined });
  return (
    <form onSubmit={submit} noValidate className="grid gap-4" data-testid={`${variant}-form`}>
      {netError && (
        <div role="alert" className="flex gap-2 rounded-lg border border-danger/50 bg-surface p-3 text-sm text-danger">
          <TriangleAlert size={18} className="mt-0.5 shrink-0" /> {netError}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="name" label="Your name" error={err("name")}>
          <input id="name" className="input" autoComplete="name" {...aria("name")} {...register("name")} />
        </Field>
        <Field id="email" label="Email" error={err("email")}>
          <input id="email" type="email" inputMode="email" className="input" autoComplete="email" {...aria("email")} {...register("email")} />
        </Field>
        <Field id="phone" label="Phone (optional)" error={err("phone")}>
          <input id="phone" type="tel" inputMode="tel" className="input" autoComplete="tel" {...aria("phone")} {...register("phone")} />
        </Field>
        <Field id="zip" label="ZIP code (optional)" error={err("zip")} hint="Helps match you with a nearby dealer.">
          <input id="zip" inputMode="numeric" className="input" autoComplete="postal-code" {...aria("zip")} {...register("zip")} />
        </Field>
      </div>
      <Field id="topic" label="What is this about?" error={err("topic")}>
        <select id="topic" className="input" {...aria("topic")} {...register("topic")}>
          {TOPICS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
      </Field>
      <Field id="message" label={variant === "quote" ? "Notes (optional)" : "Message"} error={err("message")} hint={variant === "quote" ? "Shoreline, water depth, timing or anything else worth knowing." : undefined}>
        <textarea id="message" rows={5} className="input" {...aria("message")} {...register("message")} />
      </Field>
      {/* honeypot */}
      <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Leave this empty</label>
        <input id="website" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn-primary" disabled={isSubmitting} data-testid="form-submit">
          {isSubmitting ? "Sending…" : variant === "quote" ? "Submit quote request" : "Send message"}
        </button>
        <p className="max-w-md text-xs text-muted">
          Demo notice: unless a delivery endpoint is configured, requests are validated but not sent to Soderbloom&rsquo;s. We&rsquo;ll tell you which happened.
        </p>
      </div>
    </form>
  );
}
