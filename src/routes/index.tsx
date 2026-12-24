import { createFileRoute } from "@tanstack/react-router";
import { Toaster } from "sonner";
import {
  ArrowRight, ShieldCheck, TrendingUp, Layers, Compass, BookOpen, Target,
  Sparkles, LineChart, Building2, Factory, Zap, Cpu, Banknote, ShoppingBag,
  Check, X, ChevronDown, Phone,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Reveal } from "@/components/Reveal";
import { LeadForm } from "@/components/LeadForm";
import { ParrvaResults } from "@/components/ParrvaResults";
import heroBgAsset from "@/assets/hero-stock-market.jpg.asset.json";
const withBase = (u: string) => import.meta.env.BASE_URL.replace(/\/$/, "") + u;
const heroBg = { url: withBase(heroBgAsset.url) };

import indiaGrowthImg from "@/assets/india-growth.jpg";
import finspurtLogo from "@/assets/finspurt-logo-v4.avif.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Fortune 20 — Long-Term Equity Portfolio for Disciplined Wealth Creation" },
      { name: "description", content: "A research-driven, high-conviction equity advisory portfolio built around business quality, structural growth and long-term compounding." },
      { property: "og:title", content: "Fortune 20 — Long-Term Equity Portfolio" },
      { property: "og:description", content: "Disciplined wealth creation through high-conviction businesses—not short-term market speculation." },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preload", as: "image", href: heroBg.url, fetchpriority: "high" } as any,
    ],
  }),
  component: Landing,
});



const frameworks = [
  { icon: Sparkles, title: "Theme-Based Investing", body: "Identify businesses aligned with multi-year structural megatrends." },
  { icon: ShieldCheck, title: "Value Investing", body: "Buy high-quality businesses trading meaningfully below intrinsic worth." },
  { icon: TrendingUp, title: "GARP Investing", body: "Growth at a reasonable price — scalability balanced with valuation discipline." },
  { icon: Compass, title: "Turnaround Opportunities", body: "Selectively participate in well-managed businesses entering a new earnings cycle." },
];

const suitable = [
  "Believe in long-term equity compounding",
  "Prefer business-led investing",
  "Can stay invested for 3–5 years",
  "Value research-backed investing",
  "Seek disciplined portfolio construction",
  "Want exposure to India's growth story",
];
const notSuitable = [
  "Short-term trading",
  "Daily market calls",
  "Momentum-driven investing",
  "Frequent portfolio churn",
  "Speculative investing",
];

const themes = [
  { icon: Factory, label: "Manufacturing" },
  { icon: Building2, label: "Infrastructure" },
  { icon: Banknote, label: "Financialisation" },
  { icon: Cpu, label: "Digital Transformation" },
  { icon: Zap, label: "Renewable Energy" },
  { icon: ShoppingBag, label: "Consumer Growth" },
  { icon: LineChart, label: "Industrial Automation" },
];

const process = [
  { title: "Business Quality", body: "Durable moats, pricing power and earnings resilience across cycles." },
  { title: "Industry Opportunity", body: "Large, growing and structurally favourable end markets." },
  { title: "Management Assessment", body: "Capable, ethical and long-term oriented stewards of capital." },
  { title: "Financial Strength", body: "Healthy balance sheets, return ratios and cash generation." },
  { title: "Valuation Comfort", body: "Disciplined entry to protect downside and improve compounding." },
  { title: "Portfolio Discipline", body: "Position sizing, diversification and ongoing review framework." },
];

const faqs = [
  { q: "What is Fortune 20?", a: "Fortune 20 is a long-term equity advisory portfolio focused on high-quality businesses positioned for multi-year compounding across India's structural growth themes." },
  { q: "What type of investors is it suitable for?", a: "Investors who prefer research-backed, business-led investing with a 3–5 year horizon and the patience to let compounding work." },
  { q: "What is the investment horizon?", a: "We recommend a minimum of 3 to 5 years to allow business fundamentals and structural themes to play out." },
  { q: "Is this suitable for beginners?", a: "Yes, provided the investor is comfortable with equity volatility and committed to a long-term, disciplined approach." },
  { q: "How is the portfolio constructed?", a: "Through a combination of business quality screens, multiple investing frameworks, and a disciplined position-sizing process." },
  { q: "How often is the portfolio reviewed?", a: "The portfolio is reviewed continuously, with formal recommendations communicated only when conviction or fundamentals materially change." },
  { q: "What investment philosophy is followed?", a: "Own great businesses for the long term. Avoid market timing. Let business performance—not market noise—drive returns." },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Toaster theme="light" position="top-center" richColors />
      <NavBar />
      <Hero />
      <Philosophy />
      <ParrvaResults />

      <WhoFor />
      <IndiaStory />
      <FAQ />

      <Footer />
      <FloatingActions />
    </div>
  );
}

function NavBar() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? "bg-background/90 backdrop-blur-xl border-b border-border" : "bg-transparent"}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-5">
        <a href="#top" className="flex shrink-0 items-center gap-2">
          <img src={withBase(finspurtLogo.url)} alt="Finspurt" className="h-auto w-28 sm:w-32" />
        </a>
        <a href="#lead" className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground shadow-[0_10px_30px_-14px_oklch(0.28_0.055_160/0.6)] transition hover:opacity-90 sm:gap-2 sm:px-5 sm:py-3 sm:text-sm">
          Get 20 Such Stocks <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </a>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="relative flex items-start overflow-hidden pt-32 pb-12 md:pt-36 md:pb-16">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <img
          src={heroBg.url}
          alt=""
          className="h-full w-full object-cover opacity-45"
          width={1920}
          height={1080}
          loading="eager"
          decoding="async"
          {...({ fetchpriority: "high" } as any)}
          style={{ filter: "brightness(1.35) contrast(0.9) saturate(0.85)" }}
        />
        {/* Ivory scrim so headline reads on light canvas */}
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/35" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/30 to-background" />
      </div>

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-start gap-12 px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <Reveal>
          <h1
            className="text-5xl leading-[1.02] tracking-[-0.03em] text-foreground md:text-7xl lg:text-[5.2rem]"
            style={{ fontFamily: "var(--font-hero)", fontWeight: 700 }}
          >
            20 Research-Backed Stocks.
            <br className="hidden sm:block" />{" "}
            <span className="text-[oklch(0.40_0.10_160)]">One Structured Portfolio.</span>
          </h1>

          <div className="mt-7 h-[3px] w-16 rounded-full bg-gold" />

          <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground md:text-lg">
            A research-led equity portfolio built for investors looking beyond daily market noise and focused on India's long-term growth.
          </p>


          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#lead" className="group inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-[0_14px_36px_-16px_oklch(0.28_0.055_160/0.7)] transition hover:opacity-90">
              Get 20 Such Stocks <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a href="#lead" className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-6 py-3.5 text-sm font-semibold text-foreground transition hover:bg-secondary">
              <Phone className="h-4 w-4 text-gold" /> Speak To An Advisor
            </a>
          </div>
        </Reveal>

        <Reveal delay={150}>
          <div id="lead" className="relative">
            <LeadForm cta="Get 20 Such Stocks" />
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              Investments in securities markets are subject to market risks. Read all related
              documents carefully before investing.
            </p>
          </div>
        </Reveal>
      </div>

    </section>
  );
}

function SectionHeader({ eyebrow, title, sub, center = false }: { eyebrow?: string; title: React.ReactNode; sub?: string; center?: boolean }) {
  return (
    <div className={center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      {eyebrow && (
        <div className="text-[11px] font-bold uppercase tracking-[0.28em] text-gold">
          {eyebrow}
        </div>
      )}
      <h2 className="mt-3 text-3xl leading-[1.1] tracking-tight text-foreground md:text-[2.6rem]">{title}</h2>
      {sub && <p className="mt-4 text-base leading-relaxed text-muted-foreground">{sub}</p>}
    </div>
  );
}

function Philosophy() {
  const flow = [
    { icon: BookOpen, label: "Research" },
    { icon: LineChart, label: "Evaluate" },
    { icon: Target, label: "Select" },
    { icon: Layers, label: "Construct" },
    { icon: TrendingUp, label: "Invest" },
  ];
  return (
    <section id="philosophy" className="relative border-t border-border py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="mx-auto max-w-3xl text-center">
            <div className="text-[11px] font-bold uppercase tracking-[0.28em] text-gold">
              What is Fortune 20
            </div>
            <h2 className="mt-3 text-3xl leading-[1.1] tracking-tight md:text-[2.6rem]">
              A Portfolio Built for Long-Term Investors.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Fortune 20 is a long-term equity advisory portfolio focused on high-quality stocks positioned for multi-year compounding across India's structural growth themes.
            </p>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className="mt-12 flex flex-col items-center justify-center gap-4 md:flex-row md:gap-3">
            {flow.map((step, i) => (
              <div key={step.label} className="flex items-center gap-3">
                <div className="flex min-w-[140px] flex-col items-center gap-3 rounded-2xl border border-border bg-card px-7 py-6 text-center shadow-[0_4px_18px_-12px_oklch(0.28_0.055_160/0.3)]">
                  <step.icon className="h-7 w-7 text-gold" strokeWidth={1.6} />
                  <span className="text-sm font-semibold text-foreground">{step.label}</span>
                </div>
                {i < flow.length - 1 && (
                  <ArrowRight className="hidden h-5 w-5 text-gold md:block" />
                )}
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}




function WhoFor() {
  return (
    <section className="relative border-t border-border py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <div className="text-[11px] font-bold uppercase tracking-[0.28em] text-gold">
              Who Is It For
            </div>
            <h2 className="mt-3 text-3xl leading-[1.1] tracking-tight md:text-[2.6rem]">
              Is Fortune 20 Right For You?
            </h2>
          </div>
        </Reveal>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-2xl border border-border bg-card p-8 shadow-[var(--shadow-card)] md:p-10">
              <div className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold">Designed For</div>
              <h3 className="mt-3 font-display text-2xl leading-snug md:text-[1.75rem]">Fortune 20 Is Designed For Investors Who:</h3>
              <ul className="mt-7 space-y-3.5">
                {suitable.map((s) => (
                  <li key={s} className="flex items-start gap-3">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary">
                      <Check className="h-3 w-3 text-primary-foreground" strokeWidth={3} />
                    </span>
                    <span className="text-sm text-foreground/90">{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="h-full rounded-2xl border border-border bg-card p-8 shadow-[var(--shadow-card)] md:p-10">
              <div className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold">Not Suitable For</div>
              <h3 className="mt-3 font-display text-2xl leading-snug md:text-[1.75rem]">This Portfolio May Not Be Suitable For</h3>
              <ul className="mt-7 space-y-3.5">
                {notSuitable.map((s) => (
                  <li key={s} className="flex items-start gap-3">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary">
                      <X className="h-3 w-3 text-primary-foreground" strokeWidth={3} />
                    </span>
                    <span className="text-sm text-muted-foreground">{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function IndiaStory() {
  return (
    <section className="relative border-t border-border py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <SectionHeader
            center
            eyebrow="India Growth Story"
            title={<>Positioned Around India's <span className="text-gold">Structural Growth Opportunity</span></>}
            sub="Fortune 20 seeks businesses benefiting from long-term economic trends shaping India's next decade."
          />
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[0.85fr_2fr] lg:gap-14">
          <Reveal>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold">The Next Decade</div>
              <h3 className="mt-3 text-xl leading-snug text-foreground md:text-2xl">
                India's economy is entering its most transformative decade.
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                From manufacturing and infrastructure to digital and financialisation — Fortune 20 is built to participate in the businesses leading this shift.
              </p>
              <div className="mt-6 overflow-hidden rounded-2xl border border-border">
                <img src={indiaGrowthImg} alt="India financial district skyline at golden hour" loading="lazy" width={1600} height={1024} className="h-40 w-full object-cover" />
              </div>
            </div>
          </Reveal>

          <div className="grid grid-cols-2 items-start gap-x-2 gap-y-8 sm:grid-cols-4 lg:grid-cols-7 lg:divide-x lg:divide-border">
            {themes.map((t, i) => (
              <Reveal key={t.label} delay={i * 60}>
                <div className="flex h-full flex-col items-center gap-3 px-2 text-center">
                  <t.icon className="h-8 w-8 text-gold" strokeWidth={1.5} />
                  <div className="text-xs font-medium leading-snug text-foreground">{t.label}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}


function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="relative border-t border-border py-14 md:py-20">
      <div className="mx-auto max-w-4xl px-6">
        <Reveal>
          <SectionHeader center eyebrow="FAQ" title={<>Frequently Asked Questions</>} />
        </Reveal>
        <div className="mt-10 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q}>
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition hover:bg-secondary"
                  aria-expanded={isOpen}
                >
                  <span className="text-[15px] font-medium text-foreground">{f.q}</span>
                  <ChevronDown className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                </button>
                <div className={`grid overflow-hidden transition-all duration-500 ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                  <div className="min-h-0">
                    <p className="px-6 pb-5 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}


function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[0.8fr_1.4fr_1.2fr]">
          <div>
            <img src={withBase(finspurtLogo.url)} alt="Finspurt" className="h-auto w-40" />
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-[0.08em] text-foreground">
              FINSPURT ANALYTICS PRIVATE LIMITED
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              SEBI Registration No.: <a href="https://sontpvxrtfiplkgojntl.supabase.co/storage/v1/object/public/general/sebi_finspurt.pdf" target="_blank" rel="noopener noreferrer" className="text-inherit no-underline hover:underline">INA000022437</a> | BSE Enlistment No.: <a href="https://sontpvxrtfiplkgojntl.supabase.co/storage/v1/object/public/general/Bse_Enlistment%20Certificate.pdf" target="_blank" rel="noopener noreferrer" className="text-inherit no-underline hover:underline">2494</a> | CIN No.: U66190MH2025PTC446002
            </p>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold">Office Address</div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Office No. 1105, Plot-B, Lodha Supremus, Kolshet Industrial Area Road, Chitalsar Manpada, Thane, Thane, Maharashtra, India, 400607
            </p>
          </div>
        </div>
      </div>

      <div className="bg-ink text-ivory">
        <div className="mx-auto flex max-w-7xl gap-4 px-6 py-8">
          <ShieldCheck className="mt-0.5 hidden h-8 w-8 shrink-0 text-gold sm:block" strokeWidth={1.5} />
          <div>
            <h4 className="text-sm font-semibold text-ivory">Regulatory Disclaimer</h4>
            <div className="mt-3 space-y-3 text-xs leading-relaxed text-ivory/75">
              <p>
                "Registration granted by SEBI, enlistment as IA with Exchange and certification from National Institute of Securities Markets (NISM) in no way guarantee performance of the intermediary or provide any assurance of returns to investors".<br />
                "Investment in securities market are subject to market risks. Read all the related documents carefully before investing."
              </p>
              <p>
                Finspurt is registered with SEBI as an Investment Adviser (SEBI Registration No.: INA000022437). The services offered on this platform are provided under this Investment Adviser license.
              </p>
              <p>
                For more detailed disclosures click <a href="https://www.finspurt.com/disclaimer-disclosures" target="_blank" rel="noopener noreferrer" className="underline hover:text-ivory">here</a>.
              </p>
              <p>
                I have read and agree to your <a href="https://www.finspurt.com/terms-of-use" target="_blank" rel="noopener noreferrer" className="underline hover:text-ivory">terms and conditions</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}


function FloatingActions() {
  return (
    <>
      {/* Sticky mobile CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-4 py-3 backdrop-blur md:hidden">
        <a href="#lead" className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">
          Get 20 Such Stocks <ArrowRight className="h-4 w-4" />
        </a>
      </div>
    </>
  );
}
