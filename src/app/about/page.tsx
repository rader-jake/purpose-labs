// src/app/about/page.tsx
import Image from "next/image";

const STATS = [
  { label: "Purity Guarantee", value: "≥99%" },
  { label: "Batches Tested", value: "100%" },
  { label: "Dispatch Time", value: "48HR" },
  { label: "Based In", value: "USA" },
];

const VALUES = [
  {
    number: "01",
    title: "Purity First",
    text: "Every compound is independently verified to ≥99% purity. No exceptions, no shortcuts.",
  },
  {
    number: "02",
    title: "Full Transparency",
    text: "Batch-specific COAs published for every product. Verify what you're working with before it arrives.",
  },
  {
    number: "03",
    title: "Research Grade",
    text: "Built for serious laboratory and pre-clinical research. Not mass-market supplements — precision compounds.",
  },
];

export default function AboutPage() {
  return (
    <main style={{ fontFamily: "var(--pl-font-body)" }}>

      {/* ── HERO — white bg with vial photo ── */}
      <section className="mx-auto max-w-5xl px-6 py-20 sm:px-10">
        <div className="flex flex-col items-center gap-12 sm:flex-row sm:items-center sm:gap-16">
          {/* Text */}
          <div className="flex-1 text-center sm:text-left">
            <p
              className="mb-3 text-[10px] font-semibold uppercase tracking-[0.22em]"
              style={{ color: "var(--pl-slate)" }}
            >
              Who We Are
            </p>
            <h1
              className="mb-6 text-5xl sm:text-6xl"
              style={{
                color: "var(--pl-navy)",
                fontFamily: "var(--pl-font-display)",
                fontWeight: 500,
                lineHeight: 1.05,
              }}
            >
              Purpose Labs
            </h1>
            <div
              className="mb-6 h-px w-16"
              style={{ backgroundColor: "var(--pl-navy)", opacity: 0.2 }}
            />
            <p
              className="max-w-md text-base leading-relaxed mb-8"
              style={{ color: "var(--pl-text-secondary)" }}
            >
              A research chemical supplier built on one principle —{" "}
              <span style={{ color: "var(--pl-navy)", fontWeight: 500 }}>
                uncompromising quality
              </span>{" "}
              for serious researchers.
            </p>
            <a
              href="/products"
              className="inline-block rounded-full px-8 py-3 text-sm font-semibold uppercase tracking-widest transition-opacity hover:opacity-80"
              style={{ backgroundColor: "var(--pl-navy)", color: "#ffffff", letterSpacing: "0.1em" }}
            >
              Shop Compounds →
            </a>
          </div>

          {/* Vial photo */}
          <style>{`
            @keyframes float {
              0%, 100% { transform: translateY(0px); }
              50%       { transform: translateY(-18px); }
            }
            .vials-float {
              animation: float 3s ease-in-out infinite;
            }
          `}</style>
          <div className="flex-1 flex justify-center">
            <Image
              src="/about-vials.jpg"
              alt="Purpose Labs product vials"
              width={480}
              height={400}
              className="vials-float"
              style={{ objectFit: "contain", maxWidth: "100%", mixBlendMode: "multiply" }}
              priority
            />
          </div>
        </div>
      </section>

      {/* ── Divider ── */}
      <div className="mx-auto max-w-5xl px-6 sm:px-10">
        <div style={{ height: "1px", backgroundColor: "var(--pl-navy)", opacity: 0.1 }} />
      </div>

      {/* ── MISSION ── */}
      <section className="px-6 py-20 sm:px-10" style={{ backgroundColor: "var(--pl-ivory-soft)" }}>
        <div className="mx-auto max-w-3xl">
          <p
            className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em]"
            style={{ color: "var(--pl-slate)" }}
          >
            Our Mission
          </p>
          <h2
            className="mb-6 text-4xl sm:text-5xl"
            style={{
              color: "var(--pl-navy)",
              fontFamily: "var(--pl-font-display)",
              fontWeight: 500,
              lineHeight: 1.1,
            }}
          >
            Precision Chemistry.{" "}
            <span style={{ fontStyle: "italic" }}>No Compromises.</span>
          </h2>
          <div
            className="mb-6 h-px w-16"
            style={{ backgroundColor: "var(--pl-navy)", opacity: 0.25 }}
          />
          <p className="mb-4 text-sm leading-relaxed" style={{ color: "var(--pl-text-secondary)" }}>
            Purpose Labs was founded with a single focus — to provide researchers with the highest
            quality peptides and research compounds available. We believe that the integrity of your
            research starts with the integrity of your materials.
          </p>
          <p className="text-sm leading-relaxed" style={{ color: "var(--pl-text-secondary)" }}>
            Every product we carry is independently verified by third-party laboratories using HPLC
            and FTIR analysis. We publish batch-specific Certificates of Analysis for every product —
            because transparency isn&rsquo;t optional, it&rsquo;s the standard.
          </p>
        </div>
      </section>

      {/* ── BY THE NUMBERS ── */}
      <section className="px-6 py-20 sm:px-10" style={{ backgroundColor: "var(--pl-navy)" }}>
        <div className="mx-auto max-w-5xl">
          <p
            className="mb-12 text-center text-[10px] font-semibold uppercase tracking-[0.22em]"
            style={{ color: "rgba(255,255,255,0.4)" }}
          >
            By The Numbers
          </p>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center">
                <p
                  className="mb-2 text-5xl sm:text-6xl"
                  style={{
                    color: "#ffffff",
                    fontFamily: "var(--pl-font-display)",
                    fontWeight: 400,
                  }}
                >
                  {stat.value}
                </p>
                <p
                  className="text-[10px] uppercase tracking-[0.12em]"
                  style={{ color: "rgba(255,255,255,0.4)" }}
                >
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHAT WE STAND FOR ── */}
      <section className="px-6 py-20 sm:px-10">
        <div className="mx-auto max-w-5xl">
          <p
            className="mb-12 text-center text-[10px] font-semibold uppercase tracking-[0.18em]"
            style={{ color: "var(--pl-slate)" }}
          >
            What We Stand For
          </p>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            {VALUES.map((v) => (
              <div
                key={v.number}
                className="rounded-2xl px-8 py-10"
                style={{
                  border: "1px solid rgba(27,42,74,0.1)",
                  background: "linear-gradient(145deg, #f8f8fa 0%, #ffffff 100%)",
                  boxShadow: "0 4px 24px rgba(27,42,74,0.06)",
                }}
              >
                <p className="mb-4 text-xs font-semibold tracking-widest" style={{ color: "var(--pl-muted)" }}>
                  {v.number}
                </p>
                <h3
                  className="mb-3 text-xl"
                  style={{
                    color: "var(--pl-navy)",
                    fontFamily: "var(--pl-font-display)",
                    fontWeight: 500,
                  }}
                >
                  {v.title}
                </h3>
                <div className="mb-4 h-px w-8" style={{ backgroundColor: "var(--pl-navy)", opacity: 0.2 }} />
                <p className="text-sm leading-relaxed" style={{ color: "var(--pl-text-secondary)" }}>
                  {v.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="px-6 py-16 text-center sm:px-10" style={{ backgroundColor: "var(--pl-ivory-soft)" }}>
        <h3
          className="mb-4 text-2xl sm:text-3xl"
          style={{
            color: "var(--pl-navy)",
            fontFamily: "var(--pl-font-display)",
            fontWeight: 500,
          }}
        >
          Ready to verify the difference?
        </h3>
        <p className="mb-8 text-sm" style={{ color: "var(--pl-text-secondary)" }}>
          Every batch COA is published. Every compound verified. See for yourself.
        </p>
        <a
          href="/products"
          className="inline-block rounded-full px-8 py-3 text-sm font-semibold uppercase tracking-widest transition-opacity hover:opacity-80"
          style={{ backgroundColor: "var(--pl-navy)", color: "#ffffff", letterSpacing: "0.1em" }}
        >
          Shop Research Compounds
        </a>
      </section>
    </main>
  );
}
