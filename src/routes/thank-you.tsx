import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, ChevronLeft } from "lucide-react";
import { LEAD_STORAGE_KEY, LEAD_USER_KEY, type PendingLead } from "@/lib/lead-attribution";

export const Route = createFileRoute("/thank-you")({
  head: () => ({
    meta: [
      { title: "Thank You — Finspurt Fortune 20" },
      { name: "description", content: "Thanks for your interest. Our team will reach out shortly." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ThankYouPage,
});

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

const EXPERIENCE = ["Beginner", "Intermediate", "Advanced"] as const;
const HORIZON = ["1-3 years", "3-5 years", "More than 5 years"] as const;
const SURPLUS = [
  "Rs. 1 - 5 Lac",
  "Rs. 5 - 10 Lac",
  "Rs. 10 - 15 Lac",
  "Rs. 15 - 25 Lac",
  "Rs. 25 - 50 Lac",
  "More than Rs. 50 Lac",
] as const;

const STEPS = [
  {
    key: "experience" as const,
    title: "How familiar are you with stock market investing?",
    hint: "This helps us pitch the research at the right depth.",
    options: EXPERIENCE as readonly string[],
  },
  {
    key: "horizon" as const,
    title: "How long are you planning to stay invested?",
    hint: "Fortune 20 is built for patient, long-term compounding.",
    options: HORIZON as readonly string[],
  },
  {
    key: "surplus" as const,
    title: "What is your investible surplus?",
    hint: "Used only to shape your portfolio proposal.",
    options: SURPLUS as readonly string[],
  },
];

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  // Assume India (+91) if 10-digit local number without country code
  if (digits.length === 10) return `+91${digits}`;
  if (digits.startsWith("0") && digits.length === 11) return `+91${digits.slice(1)}`;
  return `+${digits}`;
}

function splitName(full: string): { first_name: string; last_name: string } {
  const parts = full.trim().split(/\s+/);
  const first_name = (parts.shift() ?? "").toLowerCase();
  const last_name = parts.join(" ").toLowerCase();
  return { first_name, last_name };
}

function pushConversion(answers?: Record<string, string>) {
  if (typeof window === "undefined") return;
  let user: { name?: string; email?: string; mobile?: string } = {};
  try {
    const raw = sessionStorage.getItem(LEAD_USER_KEY);
    if (raw) user = JSON.parse(raw);
  } catch {}

  const email = (user.email ?? "").trim().toLowerCase();
  const phone_number = normalizePhone(user.mobile ?? "");
  const { first_name, last_name } = splitName(user.name ?? "");

  const enhanced_conversion_data = { email, phone_number, first_name, last_name };

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: "thank_you_page_view",
    enhanced_conversion_data,
    // Flat aliases for GTM variable mapping convenience
    user_email: email,
    user_phone: phone_number,
    user_first_name: first_name,
    user_last_name: last_name,
  });

  // Fire the Lead conversion only when the full flow (details + all questions) is complete.
  if (answers) {
    window.dataLayer.push({
      event: "Lead",
      enhanced_conversion_data,
      user_email: email,
      user_phone: phone_number,
      user_first_name: first_name,
      user_last_name: last_name,
      lead_experience: answers.experience ?? "",
      lead_horizon: answers.horizon ?? "",
      lead_surplus: answers.surplus ?? "",
    });
  }
}


function ThankYouPage() {
  const [pending, setPending] = useState<PendingLead | null>(null);
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(LEAD_STORAGE_KEY);
      if (raw) setPending(JSON.parse(raw) as PendingLead);
    } catch {}
    setReady(true);
  }, []);

  function complete(finalAnswers: Record<string, string>) {
    if (pending) {
      const { name, mobile, email, ...attribution } = pending;
      const payload = {
        name,
        mobile,
        email,
        experience: finalAnswers.experience,
        horizon: finalAnswers.horizon,
        surplus: finalAnswers.surplus,
        ...attribution,
        source: "Fortune 20 Landing",
        ts: new Date().toISOString(),
      };
      void fetch("/api/public/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true,
      })
        .then(async (res) => {
          if (!res.ok) {
            const text = await res.text().catch(() => "");
            console.error("[lead] submit failed", res.status, text);
          }
        })
        .catch((err) => {
          console.error("[lead] submit error", err);
        });
      try {
        sessionStorage.removeItem(LEAD_STORAGE_KEY);
      } catch {}
    }
    pushConversion(finalAnswers);
    setDone(true);
  }

  function choose(value: string) {
    const key = STEPS[step].key;
    const next = { ...answers, [key]: value };
    setAnswers(next);
    if (step < STEPS.length - 1) {
      setTimeout(() => setStep((s) => s + 1), 180);
    } else {
      setTimeout(() => complete(next), 180);
    }
  }

  const showQuiz = ready && !!pending && !done;
  const rawFirst = (pending?.name ?? "").trim().split(/\s+/)[0] ?? "";
  const firstName = rawFirst ? rawFirst.charAt(0).toUpperCase() + rawFirst.slice(1) : "";

  useEffect(() => {
    // Direct visit / refresh with no pending lead: behave like the old page.
    if (ready && !pending && !done) {
      pushConversion();
      setDone(true);
    }
  }, [ready, pending, done]);

  if (!ready) {
    return <main className="min-h-screen bg-background" />;
  }

  if (showQuiz) {
    const current = STEPS[step];
    const progress = ((step + (answers[current.key] ? 1 : 0)) / STEPS.length) * 100;

    return (
      <main className="min-h-screen bg-background px-6 py-14 text-foreground">
        <div className="mx-auto w-full max-w-xl">
          <p className="text-center text-sm text-muted-foreground">
            Your details are saved — just {STEPS.length - step} quick {STEPS.length - step === 1 ? "answer" : "answers"} to personalise your proposal.
          </p>

          <div className="mt-6 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${Math.max(progress, 6)}%` }}
              />
            </div>
            <span className="shrink-0 text-xs font-medium tracking-wide text-muted-foreground">
              Step {step + 1} of {STEPS.length}
            </span>
          </div>

          <div
            key={current.key}
            className="mt-8 animate-[fadeSlide_0.35s_ease-out] rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)] sm:p-7"
          >
            <h1 className="text-2xl leading-snug text-foreground sm:text-[28px]">
              {firstName ? <span className="text-gold">{firstName}, </span> : null}
              {firstName ? current.title.charAt(0).toLowerCase() + current.title.slice(1) : current.title}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">{current.hint}</p>


            <div className="mt-6 space-y-3">
              {current.options.map((opt) => {
                const selected = answers[current.key] === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => choose(opt)}
                    className={`group flex w-full items-center justify-between gap-3 rounded-xl border px-5 py-4 text-left text-[15px] transition-all duration-200 ${
                      selected
                        ? "border-primary bg-primary/8 text-foreground"
                        : "border-border bg-secondary/50 text-foreground hover:border-gold/60 hover:bg-card hover:translate-x-0.5"
                    }`}
                  >
                    <span>{opt}</span>
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        selected ? "border-primary bg-primary text-primary-foreground" : "border-foreground/25 text-transparent group-hover:border-gold/60"
                      }`}
                    >
                      <Check size={13} strokeWidth={3} />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="mt-5 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
            >
              <ChevronLeft size={16} /> Back
            </button>
          )}
        </div>

        <style>{`@keyframes fadeSlide{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}`}</style>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground flex items-center justify-center px-6">
      <div className="max-w-xl text-center space-y-6">
        <div className="mx-auto h-16 w-16 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-3xl font-bold shadow-[0_14px_36px_-16px_oklch(0.28_0.055_160/0.7)]">
          ✓
        </div>
        <h1 className="text-3xl md:text-4xl font-semibold">Thank you!</h1>
        <p className="text-muted-foreground">
          We have received your details. Our Fortune 20 team will reach out to you shortly to share the next steps.
        </p>
        <Link
          to="/"
          className="inline-block rounded-xl border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
