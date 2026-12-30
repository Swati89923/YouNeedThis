import { useParams } from "react-router-dom";
import SiteFooter from "../components/site/SiteFooter";
import SiteHeader from "../components/site/SiteHeader";
import NotFoundPage from "./NotFoundPage";

// Plain starting text. Have it checked before taking real payments.
const PAGES: Record<string, { title: string; body: string[] }> = {
  terms: {
    title: "Terms of use",
    body: [
      "Product owners pay up front for reviews. The money is held until a review is approved.",
      "Reviewers must write their own honest feedback. Copied or fake reviews are rejected and can get an account blocked.",
      "Only HTTPS websites and Google Play Store apps may be listed.",
    ],
  },
  privacy: {
    title: "Privacy",
    body: [
      "We store your name, email, the products and reviews you create and your payment records.",
      "Card and bank details are entered with Razorpay and never reach our servers.",
      "We do not sell your data.",
    ],
  },
  refunds: {
    title: "Refunds and cancellations",
    body: [
      "Money for reviews that were never approved can be refunded on request.",
      "Approved reviews are paid to the reviewer and cannot be refunded.",
      "A payment made twice for the same product is refunded in full.",
    ],
  },
  contact: {
    title: "Contact",
    body: ["Report a problem or ask a question by opening an issue at github.com/Swati89923/YouNeedThis."],
  },
};

export default function LegalPage() {
  const page = PAGES[useParams().page ?? ""];
  return (
    <>
      <SiteHeader />
      <main className="mx-auto min-h-[50vh] max-w-3xl px-4 py-12">
        {page ? (
          <>
            <h1 className="mb-6 text-3xl!">{page.title}</h1>
            {page.body.map((p) => (
              <p key={p} className="text-dim">
                {p}
              </p>
            ))}
          </>
        ) : (
          <NotFoundPage />
        )}
      </main>
      <SiteFooter />
    </>
  );
}
