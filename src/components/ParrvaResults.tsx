import { useEffect, useRef, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/Reveal";

// Live, independently verified performance from CARE PaRRVA via Finspurt's API.
// The section stays hidden unless the API returns valid, unexpired data — never a cached or made-up number.
const API = "https://www.finspurt.com/api/parrva/fortune-20";

type Metric = Record<string, number | undefined>;
type ParrvaData = {
  source?: string;
  inception_date?: string;
  available_periods?: string[];
  metrics: {
    returns: Metric;
    drawdown?: Metric;
    recoveryDays?: Metric;
    portfolioDetails?: { numberOfStocks?: number };
  };
  fetched_at?: string;
  expires_at?: string;
};

const LABELS: Record<string, string> = {
  "1_month": "1 Month", "3_months": "3 Months", "6_months": "6 Months", "1_year": "1 Year",
  "3_years": "3 Years", "5_years": "5 Years", since_inception: "Since Start",
};
const SPAN: Record<string, string> = {
  "1_month": "in the last month", "3_months": "in the last 3 months", "6_months": "in the last 6 months",
  "1_year": "in the last year", "3_years": "in the last 3 years", "5_years": "in the last 5 years",
};
const ORDER = ["1_month", "3_months", "6_months", "1_year", "3_years", "5_years", "since_inception"];

const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const pct = (v: number) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(2) + "%";
const fmtDate = (iso?: string) => {
  const d = iso ? new Date(iso) : null;
  return d && !isNaN(+d) ? d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";
};
const track = (event: string, params: Record<string, unknown> = {}) => {
  try {
    (window as any).dataLayer = (window as any).dataLayer || [];
    (window as any).dataLayer.push({ event, ...params });
  } catch {}
};

export function isValidParrva(d: any): d is ParrvaData {
  if (!d || !d.metrics || !d.metrics.returns) return false;
  const exp = new Date(d.expires_at).getTime();
  if (!Number.isFinite(exp) || exp <= Date.now()) return false;
  return num(d.metrics.returns.since_inception);
}

export function ParrvaResults() {
  const [data, setData] = useState<ParrvaData | null>(null);
  const [period, setPeriod] = useState<string>("");
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(API, { method: "GET", cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        const d = j && j.data;
        if (!cancelled && isValidParrva(d)) setData(d);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const R = data?.metrics.returns ?? {};
  const periods = (Array.isArray(data?.available_periods) ? data!.available_periods! : [])
    .filter((p) => LABELS[p] && num(R[p]))
    .sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));

  useEffect(() => {
    if (periods.length && !period) setPeriod(periods.includes("since_inception") ? "since_inception" : periods[periods.length - 1]);
  }, [periods.length]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!data || !ref.current || !("IntersectionObserver" in window)) return;
    const obs = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { track("results_view"); obs.disconnect(); } }),
      { threshold: 0.4 },
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [data, !!period]);

  if (!data || !periods.length || !period) return null;

  const m = data.metrics, DD = m.drawdown ?? {}, RC = m.recoveryDays ?? {};
  const v = R[period] as number;
  const since = fmtDate(data.inception_date), upd = fmtDate(data.fetched_at);
  const src = data.source || "CARE PaRRVA";
  const stocks = num(m.portfolioDetails?.numberOfStocks) ? m.portfolioDetails!.numberOfStocks! : null;
  const when = period === "since_inception" ? "since we started on " + since : SPAN[period];
  const line = v >= 0
    ? `Following every Fortune 20 recommendation ${when} would have grown your investment by ${Math.abs(v).toFixed(2)}%.`
    : `Following every Fortune 20 recommendation ${when} would have been down ${Math.abs(v).toFixed(2)}%. Markets move up and down in the short term, which is why we invest for the long term.`;
  const stats: [string, string][] = [];
  if (num(DD[period])) stats.push(["−" + Math.abs(DD[period] as number).toFixed(2) + "%", "Biggest Fall"]);
  if (num(RC[period]) && (RC[period] as number) > 0) stats.push([RC[period] + ((RC[period] as number) === 1 ? " day" : " days"), "To Bounce Back"]);
  if (stocks) stats.push([String(stocks), "Stocks Held"]);

  return (
    <section ref={ref} id="results" aria-labelledby="results-title" className="relative border-t border-border py-14 md:py-20">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 text-center">
        <Reveal>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.28em] text-gold">
            <ShieldCheck size={14} strokeWidth={2.4} /> Verified By {src}
          </div>
          <h2 id="results-title" className="mt-3 text-3xl leading-[1.1] tracking-tight text-foreground md:text-[2.6rem]">
            Our Track Record, Independently Verified
          </h2>
        </Reveal>

        <div className="mt-8 rounded-2xl bg-primary px-3 py-5 text-primary-foreground shadow-[0_28px_70px_-30px_oklch(0.28_0.055_160/0.55)] sm:p-8">
          <div role="tablist" aria-label="Time period" className="inline-flex flex-wrap justify-center gap-0.5 sm:gap-1 rounded-full bg-white/10 p-1">
            {periods.map((p) => (
              <button
                key={p}
                type="button"
                role="tab"
                aria-selected={p === period}
                onClick={() => { setPeriod(p); track("results_period_select", { period: p }); }}
                className={`rounded-full px-2.5 py-1.5 text-[12px] sm:px-3.5 sm:text-[13px] font-semibold whitespace-nowrap transition-colors ${p === period ? "bg-white text-primary" : "text-white/75 hover:text-white"}`}
              >
                {LABELS[p]}
              </button>
            ))}
          </div>
          <div aria-live="polite" className={`mt-5 font-hero text-[clamp(44px,8vw,60px)] font-bold leading-none tracking-tight ${v < 0 ? "text-[#FF9B8E]" : "text-[#8EE0A9]"}`}>
            {pct(v)}
          </div>
          <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-white/85">{line}</p>
          {stats.length > 0 && (
            <div className="mt-6 grid gap-2" style={{ gridTemplateColumns: `repeat(${stats.length}, minmax(0,1fr))` }}>
              {stats.map(([b, s]) => (
                <div key={s} className="rounded-xl bg-white/[0.07] px-2 py-3">
                  <div className="font-hero text-lg font-semibold text-white">{b}</div>
                  <div className="mt-0.5 text-[11.5px] text-white/65">{s}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="mt-4 text-xs text-muted-foreground">
          Verified by {src}{upd ? ` · Updated ${upd}` : ""}. Your actual returns may differ.
        </p>

        <details className="mt-2 text-left text-[11px] text-muted-foreground">
          <summary className="cursor-pointer list-none text-center text-[11.5px] [&::-webkit-details-marker]:hidden">
            Past performance does not guarantee future returns. <u className="underline-offset-2">Read disclaimer</u>
          </summary>
          <p className="mt-2 leading-relaxed">
            <b>Disclaimers in respect of verified risk-return metrics:</b> In terms of Para 26 of the above mentioned Circular, all risk-return metrics verified by PaRRVA, as well as any claim or display of such verified risk-return metrics by regulated persons or their agents, shall be accompanied by the following disclaimers: (i) All the information contained herein is for reference purpose only and must not be used on singular basis for any investment decision. (ii) The information contained in this document is not intended to provide any professional advice or any advice or suggestion to subscribe to any intermediary. (iii) While verification of risk-return metrics by PaRRVA is based on the data submitted by the regulated persons or their agents, verification of risk-return metrics by PaRRVA must not be considered as an assurance of compliant status of such regulated persons with the rules, regulations or other regulatory guidelines governing them. (iv) While verified risk-return metrics represent historical risk-returns, there is no guarantee that subscribing to such services of advice or recommendation will accrue similar risk-returns in the future. Factors such as market volatility, individual investment strategies and economic conditions can significantly affect investment outcomes. Therefore, past performance is not indicative of future results and clients should exercise their discretion and seek professional financial advice tailored to their specific circumstances. PaRRVA verified returns in no way guarantee any assured returns in future. (v) While verified returns by PaRRVA indicate the return that the client would have accrued if the client had subscribed to the underlying advice or recommendation, due to factors such as market conditions and prevalent prices at the time of execution, the verified return may differ from the actual return accrued to a client. (vi) While the above may not be an exhaustive list, PaRRVA and PDC may incorporate such clauses as deemed fit and intimate the same to their clients.
          </p>
        </details>
      </div>
    </section>
  );
}
