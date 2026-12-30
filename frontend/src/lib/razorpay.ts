import { api } from "../api/endpoints";
import type { Project } from "../api/types";

type CheckoutResult = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};
type RazorpayInstance = {
  open(): void;
  on(event: string, cb: (r: { error?: { description?: string } }) => void): void;
};
type RazorpayCtor = new (options: Record<string, unknown>) => RazorpayInstance;

const ctor = () => (window as unknown as { Razorpay?: RazorpayCtor }).Razorpay;

function loadScript() {
  return new Promise<void>((resolve, reject) => {
    if (ctor()) return resolve();
    const el = document.createElement("script");
    el.src = "https://checkout.razorpay.com/v1/checkout.js";
    el.onload = () => resolve();
    el.onerror = () =>
      reject(new Error("Could not load the payment window. Check your connection and try again."));
    document.body.appendChild(el);
  });
}

/**
 * Funds a project. Opens Razorpay Checkout (or the test deposit when the server has no keys).
 * Resolves with the funded project, or `null` if the person closed the window.
 */
export async function fundProject(
  projectId: number,
  prefill: { name: string; email: string },
): Promise<Project | null> {
  const { mode } = await api.paymentMode();
  if (mode === "test") return api.fundProject(projectId);
  if (mode === "off") throw new Error("Online payment is not set up yet.");

  await loadScript();
  const order = await api.createOrder(projectId);

  return new Promise((resolve, reject) => {
    // Checkout stays open after a failed attempt so the person can retry, so a failure
    // only counts once they close the window without paying.
    let failure: string | undefined;
    let paid = false;

    const checkout = new (ctor()!)({
      key: order.keyId,
      order_id: order.orderId,
      amount: order.amountPaise,
      currency: "INR",
      name: "YouNeedThis",
      description: order.projectName,
      prefill,
      theme: { color: "#b04ab5" },
      // the server re-checks the signature before the project counts as funded
      handler: (r: CheckoutResult) => {
        paid = true;
        api
          .verifyPayment(r.razorpay_order_id, r.razorpay_payment_id, r.razorpay_signature)
          .then(resolve, reject);
      },
      modal: {
        ondismiss: () => {
          if (paid) return;
          if (failure) reject(new Error(failure));
          else resolve(null);
        },
      },
    });
    checkout.on("payment.failed", (r) => {
      failure = r.error?.description ?? "Payment failed. Please try again.";
    });
    checkout.open();
  });
}
