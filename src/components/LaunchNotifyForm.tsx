import { useState } from "react";
import { z } from "zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const emailSchema = z
  .string()
  .trim()
  .email({ message: "Please enter a valid email address" })
  .max(255, { message: "Email is too long" });

export const LaunchNotifyForm = () => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState<string>("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      setStatus("error");
      setMessage(parsed.error.issues[0].message);
      return;
    }

    setStatus("loading");
    const { error } = await supabase
      .from("emails")
      .insert({ email: parsed.data, source: "landing_launch_notify" });

    if (error) {
      // Unique violation → already on the list
      if (error.code === "23505") {
        setStatus("success");
        setMessage("You're already on the list — we'll be in touch.");
        return;
      }
      setStatus("error");
      setMessage("Something went wrong. Please try again.");
      return;
    }

    setStatus("success");
    setMessage("You're on the list — we'll email you at launch.");
    setEmail("");
  };

  return (
    <section aria-label="Launch notifications" className="border-y border-border/40 bg-background py-14">
      <div className="container">
        <div className="mx-auto max-w-xl rounded-2xl border border-border bg-card p-6 text-center shadow-sm md:p-8">
          <h2 className="font-display text-2xl font-bold leading-tight md:text-3xl text-balance">
            Get notified when CivIQ launches on your device.
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Be the first to know when CivIQ goes live on iOS and Android.
          </p>

          {status === "success" ? (
            <div
              role="status"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent/10 px-5 py-3 text-sm font-medium text-foreground"
            >
              <CheckCircle2 className="h-4 w-4 text-accent" />
              {message}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
              <label htmlFor="launch-notify-email" className="sr-only">
                Email address
              </label>
              <input
                id="launch-notify-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                maxLength={255}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === "error") setStatus("idle");
                }}
                disabled={status === "loading"}
                className="flex-1 rounded-full border border-border bg-background px-5 py-3 text-sm outline-none transition focus:border-foreground disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground shadow-glow transition hover:translate-y-[-1px] disabled:translate-y-0 disabled:opacity-70"
              >
                {status === "loading" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                  </>
                ) : (
                  "Stay Informed"
                )}
              </button>
            </form>
          )}

          {status === "error" && message && (
            <p role="alert" className="mt-3 text-xs text-destructive">
              {message}
            </p>
          )}
        </div>
      </div>
    </section>
  );
};
