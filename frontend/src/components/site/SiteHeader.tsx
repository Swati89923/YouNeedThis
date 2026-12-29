import { ArrowRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

const LINKS = [
  { to: "/#products", label: "Open products" },
  { to: "/#how", label: "How it works" },
  { to: "/#faq", label: "FAQ" },
];

const primary =
  "inline-flex h-10 items-center gap-2 rounded-full bg-brand-600 px-4 text-sm font-semibold whitespace-nowrap text-white! shadow-sm hover:bg-brand-700 no-underline!";
const ghost =
  "inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold whitespace-nowrap text-ink! hover:bg-soft no-underline!";

/** Sticky header that gains a soft shadow once the page is scrolled. */
export default function SiteHeader() {
  const { session } = useAuth();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setOpen(false), [location]);

  const actions = session ? (
    <Link to="/dashboard" className={primary}>
      Go to dashboard <ArrowRight className="h-4 w-4" aria-hidden />
    </Link>
  ) : (
    <>
      <Link to="/login" className={ghost}>
        Log in
      </Link>
      <Link to="/signup" className={primary}>
        Sign up <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </>
  );

  return (
    <header
      className={`sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur-md transition-shadow ${
        scrolled ? "shadow-[0_4px_20px_-8px_rgba(0,0,0,0.18)]" : ""
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:h-[4.5rem] lg:px-8">
        <Logo />
        <nav aria-label="Main" className="ml-6 hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} className={ghost}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />
          <div className="hidden items-center gap-1.5 sm:flex">{actions}</div>
          <button
            type="button"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-full hover:bg-soft lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="space-y-1 border-t border-line bg-surface px-4 py-3 lg:hidden">
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} className={`${ghost} w-full`}>
              {l.label}
            </Link>
          ))}
          <div className="flex gap-2 pt-2 sm:hidden">{actions}</div>
        </div>
      )}
    </header>
  );
}
