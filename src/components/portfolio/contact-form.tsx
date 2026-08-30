"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { MetaLabel } from "@/components/ui/meta-label";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { cn } from "@/lib/utils/cn";

const schema = z.object({
  name: z.string().trim().min(1, "Your name").max(200),
  email: z.string().trim().email("A valid email").max(320),
  message: z.string().trim().min(10, "A few more words").max(5000),
  // honeypot — real people leave it blank
  company: z.string().max(0).optional().or(z.literal("")),
});

type Values = z.infer<typeof schema>;

const fieldClass =
  "w-full border-b border-ink-line bg-transparent py-3 text-paper outline-none transition-colors placeholder:text-ash-dim focus:border-paper";

export function ContactForm() {
  const [state, setState] = useState<"idle" | "sent" | "error">("idle");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: Values) => {
    if (values.company) return; // bot
    setState("idle");

    if (!isSupabaseConfigured) {
      setState("error");
      return;
    }

    try {
      const supabase = createClient();
      const { error } = await supabase.from("contact_messages").insert({
        name: values.name,
        email: values.email,
        message: values.message,
      });
      if (error) throw error;
      setState("sent");
      reset();
    } catch {
      setState("error");
    }
  };

  if (state === "sent") {
    return (
      <div className="border border-ink-line p-8">
        <MetaLabel tick>Received</MetaLabel>
        <p className="mt-4 text-lg text-paper">
          Thank you — your message is in. I read every one and usually reply
          within a few days.
        </p>
        <button
          type="button"
          onClick={() => setState("idle")}
          className="text-meta mt-6 text-ash transition-colors hover:text-paper"
        >
          Send another →
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-8">
      <div
        aria-hidden
        className="pointer-events-none absolute left-[-9999px] opacity-0"
      >
        <label>
          Company
          <input tabIndex={-1} autoComplete="off" {...register("company")} />
        </label>
      </div>

      <div>
        <label htmlFor="name" className="text-meta text-ash-dim">
          Name
        </label>
        <input
          id="name"
          className={fieldClass}
          placeholder="Your name"
          autoComplete="name"
          {...register("name")}
        />
        {errors.name && (
          <p className="text-meta mt-2 text-safelight">{errors.name.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="email" className="text-meta text-ash-dim">
          Email
        </label>
        <input
          id="email"
          className={fieldClass}
          placeholder="you@example.com"
          autoComplete="email"
          {...register("email")}
        />
        {errors.email && (
          <p className="text-meta mt-2 text-safelight">{errors.email.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="message" className="text-meta text-ash-dim">
          Message
        </label>
        <textarea
          id="message"
          rows={5}
          className={cn(fieldClass, "resize-none")}
          placeholder="What are we making?"
          {...register("message")}
        />
        {errors.message && (
          <p className="text-meta mt-2 text-safelight">
            {errors.message.message}
          </p>
        )}
      </div>

      {state === "error" && (
        <p className="text-meta text-safelight">
          Something went wrong sending that. Try again, or email me directly.
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="text-meta self-start border border-ink-line px-6 py-4 text-paper-dim transition-colors hover:border-paper-dim hover:text-paper disabled:opacity-50"
      >
        {isSubmitting ? "Sending…" : "Send message →"}
      </button>
    </form>
  );
}
