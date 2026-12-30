import { Link } from "react-router-dom";

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      to="/"
      className={`flex items-center gap-2 font-heading text-xl font-extrabold tracking-tight text-ink! no-underline! ${className}`}
    >
      <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-600 text-sm text-white shadow-sm">
        Y
      </span>
      youneedthis
    </Link>
  );
}
