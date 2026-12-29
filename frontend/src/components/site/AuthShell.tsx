import { Check } from "lucide-react";
import type { ReactNode } from "react";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

/** Glamora's split sign-in screen: the form on the left, the brand panel on the right. */
export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex min-w-0 flex-col">
        <div className="flex items-center justify-between gap-3 p-5 sm:p-6">
          <Logo />
          <ThemeToggle />
        </div>
        <main className="flex flex-1 items-center justify-center px-5 pb-16 sm:px-6">
          <div className="w-full max-w-sm">{children}</div>
        </main>
      </div>
      <aside className="relative hidden flex-col justify-end bg-gradient-to-br from-brand-500 via-brand-700 to-brand-900 p-14 text-white lg:flex" aria-hidden>
        <p className="max-w-md font-heading text-4xl leading-tight font-bold">Real feedback, fairly paid.</p>
        <p className="mt-3 max-w-md text-white/85">
          Owners fund a product once. Reviewers test it. Money moves only when the feedback is good.
        </p>
        <ul className="mt-6 space-y-2.5 text-sm font-medium">
          {["Escrow holds the payment until approval", "One review per reviewer", "Withdraw earnings to UPI"].map((t) => (
            <li key={t} className="flex items-center gap-2.5">
              <span className="grid h-5 w-5 place-items-center rounded-full bg-white/20">
                <Check className="h-3 w-3" />
              </span>
              {t}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
