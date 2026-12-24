import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { z } from "zod";
import { User, Phone, Mail, Sparkles, Check } from "lucide-react";
import { captureAttribution, LEAD_STORAGE_KEY, LEAD_USER_KEY } from "@/lib/lead-attribution";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80),
  mobile: z.string().trim().regex(/^\+91[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  email: z.string().trim().email("Enter a valid email").max(160),
});

export type LeadFormVariant = "hero" | "footer";

export function LeadForm({ variant = "hero", cta = "Get 20 Such Stocks" }: { variant?: LeadFormVariant; cta?: string }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState(true);
  const [values, setValues] = useState({
    name: "",
    mobile: "",
    email: "",
  });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!confirmed) {
      toast.error("Please confirm your details before submitting");
      return;
    }
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please check the form");
      return;
    }
    setLoading(true);
    try {
      // Personal details + attribution are held until the 3 profile questions are
      // answered on the thank-you page; the lead is then posted in one go.
      const pending = { ...parsed.data, ...captureAttribution() };
      try {
        sessionStorage.setItem(LEAD_STORAGE_KEY, JSON.stringify(pending));
        sessionStorage.setItem(
          LEAD_USER_KEY,
          JSON.stringify({
            name: parsed.data.name,
            email: parsed.data.email,
            mobile: parsed.data.mobile,
          }),
        );
      } catch {}
      setValues({ name: "", mobile: "", email: "" });
      navigate({ to: "/thank-you" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const inputWrap =
    "group relative flex items-center gap-3 rounded-xl border border-border bg-secondary/60 px-4 py-3.5 transition-all duration-200 focus-within:border-gold/60 focus-within:bg-card focus-within:ring-2 focus-within:ring-gold/15 hover:border-foreground/20";

  const input =
    "w-full bg-transparent text-[15px] text-foreground placeholder:text-muted-foreground outline-none";

  return (
    <form
      onSubmit={onSubmit}
      className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-[0_28px_70px_-30px_oklch(0.28_0.055_160/0.35)] sm:p-7"
      data-variant={variant}
    >
      <div className="relative mb-6">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Sparkles size={20} strokeWidth={2} className="text-gold" />
          </span>
          <div>
            <h3 className="text-lg font-semibold text-foreground">Access the Fortune 20 Portfolio</h3>
            <p className="text-xs text-muted-foreground">Get your personalised research-led portfolio proposal</p>
          </div>
        </div>
      </div>

      <div className="relative space-y-3">
        <label className={inputWrap}>
          <User size={18} className="shrink-0 text-muted-foreground transition-colors group-focus-within:text-gold" />
          <input
            className={input}
            placeholder="Full Name"
            autoComplete="name"
            value={values.name}
            onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
          />
        </label>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className={inputWrap}>
            <Phone size={18} className="shrink-0 text-muted-foreground transition-colors group-focus-within:text-gold" />
            <input
              className={input}
              placeholder="10-digit mobile number"
              inputMode="tel"
              autoComplete="tel"
              value={values.mobile.replace(/^\+91/, "")}
              onChange={(e) => {
                let digits = e.target.value.replace(/\D/g, "");
                if (digits.startsWith("91")) digits = digits.slice(2);
                digits = digits.slice(0, 10);
                setValues((v) => ({ ...v, mobile: `+91${digits}` }));
              }}
            />
          </label>
          <label className={inputWrap}>
            <Mail size={18} className="shrink-0 text-muted-foreground transition-colors group-focus-within:text-gold" />
            <input
              className={input}
              placeholder="Email Address"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
            />
          </label>
        </div>

        <div className="space-y-4 pt-1">
          <label className="flex cursor-pointer items-start gap-3">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-foreground/25 transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="peer sr-only"
              />
              <Check size={12} className="text-primary-foreground opacity-0 transition-opacity peer-checked:opacity-100" strokeWidth={3} />
            </span>
            <span className="text-sm leading-snug text-muted-foreground">
              I confirm the details above are correct and agree to be contacted by Finspurt regarding the Fortune 20 portfolio.
            </span>
          </label>

          <button
            type="submit"
            disabled={loading || !confirmed}
            className="group relative w-full overflow-hidden rounded-xl bg-primary px-5 py-4 text-[16px] font-semibold text-primary-foreground shadow-[0_14px_36px_-16px_oklch(0.28_0.055_160/0.7)] transition-all duration-300 hover:opacity-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              {loading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
                  Submitting…
                </>
              ) : (
                cta
              )}
            </span>
          </button>
        </div>
      </div>
    </form>
  );
}
