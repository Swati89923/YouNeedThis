import { ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import Logo from "./Logo";

const COLUMNS = [
  {
    title: "For product owners",
    links: [
      { to: "/signup?role=DEVELOPER", label: "List your product" },
      { to: "/login", label: "Owner log in" },
    ],
  },
  {
    title: "For reviewers",
    links: [
      { to: "/signup?role=REVIEWER", label: "Become a reviewer" },
      { to: "/#products", label: "Open products" },
    ],
  },
  {
    title: "Legal",
    links: [
      { to: "/legal/terms", label: "Terms" },
      { to: "/legal/privacy", label: "Privacy" },
      { to: "/legal/refunds", label: "Refunds" },
      { to: "/legal/contact", label: "Contact" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 sm:px-6 md:grid-cols-5 lg:px-8">
        <div className="col-span-2">
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-dim">
            Real people test your product and tell you what to fix. You pay only for feedback you approve.
          </p>
        </div>
        {COLUMNS.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <p className="mb-3 text-sm font-semibold">{c.title}</p>
            <ul className="space-y-2 text-sm">
              {c.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="text-dim! hover:text-ink!">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-line">
        <p className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-5 text-xs text-dim sm:px-6 lg:px-8">
          <ShieldCheck className="h-4 w-4" aria-hidden /> © {new Date().getFullYear()} YouNeedThis. Made in India.
          Payments by Razorpay.
        </p>
      </div>
    </footer>
  );
}
