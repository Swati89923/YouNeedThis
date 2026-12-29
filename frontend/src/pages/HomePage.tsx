import { ArrowRight, Check, ChevronDown, IndianRupee, ShieldCheck, Sparkles, Star, Upload, Users } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { api } from "../api/endpoints";
import SiteFooter from "../components/site/SiteFooter";
import SiteHeader from "../components/site/SiteHeader";
import { useAsync } from "../hooks/useAsync";
import { formatMoney } from "../lib/format";

const STEPS = {
  owner: [
    { icon: Upload, title: "Upload your product", text: "Add a picture, a link and what you want tested." },
    { icon: IndianRupee, title: "Pay with Razorpay", text: "The full amount is held in escrow, not paid out yet." },
    { icon: Check, title: "Approve good feedback", text: "Each approval releases one reviewer's payment." },
  ],
  reviewer: [
    { icon: Users, title: "Pick a product", text: "See the pay and open slots before you take it." },
    { icon: Star, title: "Test and write", text: "Rate it and explain what worked and what broke." },
    { icon: IndianRupee, title: "Get paid", text: "Approved reviews land in your wallet. Withdraw to UPI." },
  ],
};

const WHY = [
  { icon: ShieldCheck, title: "Escrow protected", text: "Money moves only when the owner approves." },
  { icon: Users, title: "One person, one review", text: "A reviewer can review each product once." },
  { icon: Sparkles, title: "Talk it through", text: "Ask reviewers follow-up questions on any finding." },
  { icon: Star, title: "Reputation", text: "Every approved review raises a reviewer's score." },
];

const FAQS = [
  ["Who can upload a product?", "Anyone who signs up as a product owner. Add a website or Play Store link and say what to test."],
  ["When do I pay?", "After creating a product. Reviewers see it only once the payment is verified."],
  ["When does a reviewer get paid?", "When the owner (or the platform admin) approves the review."],
  ["How do withdrawals work?", "Request any amount up to your wallet balance with your UPI ID. The admin sends it and marks it paid."],
  ["What if my review is rejected?", "No payment is made for it, and the money stays in the product's escrow."],
];

function Section({ id, eyebrow, title, children }: { id?: string; eyebrow: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="mx-auto max-w-7xl scroll-mt-24 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <p className="mb-1 flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-accent uppercase">
        <span className="h-0.5 w-6 rounded-full bg-accent" aria-hidden />
        {eyebrow}
      </p>
      <h2 className="mb-6 text-2xl! font-bold tracking-tight sm:text-3xl!">{title}</h2>
      {children}
    </section>
  );
}

export default function HomePage() {
  const { hash } = useLocation();
  const [who, setWho] = useState<keyof typeof STEPS>("owner");
  const products = useAsync(() => api.publicProducts());
  const stats = useAsync(() => api.publicStats());

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  return (
    <>
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden [background:var(--hero)]">
          <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand-300/30 blur-3xl" aria-hidden />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:px-8 lg:py-20">
            <div className="min-w-0">
              <h1 className="text-4xl! leading-[1.1]! font-extrabold tracking-tight sm:text-5xl! xl:text-6xl!">
                <span className="block">Real feedback.</span>
                <span className="block">Real people.</span>
                <span className="block text-accent">You need this.</span>
              </h1>
              <p className="mt-4 max-w-xl text-base text-dim sm:text-lg">
                Upload your app or website, set what each review is worth, and pay only for the feedback you approve.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/signup?role=DEVELOPER" className="btn btn-primary min-h-12! px-6!">
                  Upload your product <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <Link to="/signup?role=REVIEWER" className="btn btn-secondary min-h-12! px-6!">
                  Review and earn
                </Link>
              </div>
              <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-dim">
                {["Razorpay payments", "Escrow protected", "UPI withdrawals"].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-accent" aria-hidden /> {t}
                  </li>
                ))}
              </ul>
            </div>

            {/* an example of one review, drawn in HTML */}
            <div className="relative hidden lg:block" aria-hidden>
              <div className="rounded-[2rem] border border-line bg-surface p-7 shadow-2xl">
                <p className="text-xs font-semibold tracking-wider text-dim uppercase">Example review</p>
                <p className="mt-2 font-heading text-xl font-bold">Checkout flow</p>
                <p className="mt-3 text-lg text-[var(--star)]">★★★★☆</p>
                <p className="mt-2 text-dim">
                  “Paying was quick. The promo code box is easy to miss on a small screen, and delivery cost shows too late.”
                </p>
                <div className="mt-6 flex items-center justify-between rounded-2xl bg-tint p-4">
                  <span className="text-sm font-semibold">Approved and paid</span>
                  <span className="font-heading text-2xl font-extrabold text-accent">₹150</span>
                </div>
              </div>
              <div className="absolute -bottom-12 -left-6 flex items-center gap-3 rounded-2xl bg-surface p-3.5 pr-5 shadow-xl ring-1 ring-line">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-tint text-accent">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <span className="text-sm font-semibold">Held in escrow until approved</span>
              </div>
            </div>
          </div>
        </section>

        {stats.data && (
          <dl className="mx-auto grid max-w-4xl grid-cols-3 gap-4 px-4 pt-10 text-center">
            {[
              ["Members", stats.data.members],
              ["Products", stats.data.products],
              ["Approved reviews", stats.data.reviews],
            ].map(([label, value]) => (
              <div key={label}>
                <dd className="m-0 font-heading text-3xl font-extrabold text-accent">{value}</dd>
                <dt className="text-sm text-dim">{label}</dt>
              </div>
            ))}
          </dl>
        )}

        <Section id="products" eyebrow="Open now" title="Products waiting for reviews">
          {products.data?.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products.data.map((p) => (
                <article key={p.id} className="overflow-hidden rounded-2xl border border-line bg-surface">
                  {p.imageData ? (
                    <img src={p.imageData} alt="" className="aspect-[3/2] w-full object-cover" />
                  ) : (
                    <div className="grid aspect-[3/2] w-full place-items-center bg-tint font-heading text-5xl font-extrabold text-accent" aria-hidden>
                      {p.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="p-5">
                    <p className="text-xs font-semibold text-dim">{p.category ?? "Product"}</p>
                    <h3 className="mt-1 text-base! font-semibold">{p.name}</h3>
                    <p className="mt-1.5 line-clamp-2 text-sm text-dim">{p.description}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="font-heading text-lg font-extrabold text-accent">{formatMoney(p.payPerReview)}</span>
                      <Link to={`/projects/${p.id}`} className="btn btn-secondary">
                        Review it
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-line px-6 py-10 text-center text-dim">
              {products.loading ? "Loading products…" : "No open products right now. Upload the first one."}
            </p>
          )}
        </Section>

        <Section id="how" eyebrow="How it works" title="Three steps, either side">
          <div className="mb-5 flex gap-2" role="group" aria-label="Choose your side">
            {(["owner", "reviewer"] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={who === k}
                onClick={() => setWho(k)}
                className={`cursor-pointer rounded-full border px-5 py-2 text-sm font-semibold ${
                  who === k ? "border-brand-600 bg-brand-600 text-white" : "border-line bg-surface"
                }`}
              >
                {k === "owner" ? "I have a product" : "I want to review"}
              </button>
            ))}
          </div>
          <ol className="grid list-none gap-4 p-0 md:grid-cols-3">
            {STEPS[who].map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="rounded-2xl border border-line bg-surface p-6">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-tint text-accent">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-4 text-base! font-semibold">
                  {i + 1}. {title}
                </h3>
                <p className="mt-1.5 text-sm text-dim">{text}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section eyebrow="Why YouNeedThis" title="Fair to both sides">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-line bg-surface p-5">
                <Icon className="h-6 w-6 text-accent" aria-hidden />
                <h3 className="mt-3 text-base! font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm text-dim">{text}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section id="faq" eyebrow="FAQ" title="Questions people ask">
          <div className="max-w-3xl space-y-2">
            {FAQS.map(([q, a]) => (
              <details key={q} className="group rounded-xl border border-line bg-surface">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold">
                  {q}
                  <ChevronDown className="h-4 w-4 shrink-0 text-dim transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <p className="px-4 pb-4 text-sm text-dim">{a}</p>
              </details>
            ))}
          </div>
        </Section>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-brand-900 p-8 text-white shadow-xl sm:p-12">
            <h2 className="max-w-lg text-3xl! font-bold">Ship it knowing what real users think.</h2>
            <p className="mt-3 max-w-md text-white/80">Upload a product in two minutes. You pay only for approved reviews.</p>
            <Link to="/signup?role=DEVELOPER" className="btn mt-7 bg-white text-brand-900!">
              Get started <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
