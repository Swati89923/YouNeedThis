import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../api/endpoints";
import type { Project } from "../api/types";
import { fundProject } from "./razorpay";

type Options = {
  handler: (r: Record<string, string>) => void;
  modal: { ondismiss: () => void };
};

let options: Options;
let fail: (r: { error: { description: string } }) => void;

class FakeRazorpay {
  constructor(o: Options) {
    options = o;
  }
  on(_event: string, cb: typeof fail) {
    fail = cb;
  }
  open() {}
}

const funded = { id: 1, funded: true } as Project;
const paid = { razorpay_order_id: "o", razorpay_payment_id: "p", razorpay_signature: "s" };
const declined = { error: { description: "Card declined" } };

async function start() {
  const settled = vi.fn();
  const failed = vi.fn();
  fundProject(1, { name: "Dana", email: "dana@demo.dev" }).then(settled, failed);
  await vi.waitFor(() => expect(options).toBeDefined());
  return { settled, failed };
}

describe("fundProject with Razorpay Checkout", () => {
  beforeEach(() => {
    options = undefined as unknown as Options;
    (window as unknown as { Razorpay: unknown }).Razorpay = FakeRazorpay;
    vi.spyOn(api, "paymentMode").mockResolvedValue({ mode: "razorpay" });
    vi.spyOn(api, "createOrder").mockResolvedValue({
      keyId: "rzp_test_x",
      orderId: "o",
      amountPaise: 30000,
      projectName: "Demo",
    } as Awaited<ReturnType<typeof api.createOrder>>);
    vi.spyOn(api, "verifyPayment").mockResolvedValue(funded);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete (window as unknown as { Razorpay?: unknown }).Razorpay;
  });

  it("still reports success when a retry succeeds after a failed attempt", async () => {
    const { settled, failed } = await start();

    fail(declined);
    options.handler(paid);

    await vi.waitFor(() => expect(settled).toHaveBeenCalledWith(funded));
    expect(failed).not.toHaveBeenCalled();
  });

  it("reports the failure once the person closes the window", async () => {
    const { settled, failed } = await start();

    fail(declined);
    await Promise.resolve();
    expect(failed).not.toHaveBeenCalled();
    options.modal.ondismiss();

    await vi.waitFor(() => expect(failed).toHaveBeenCalledWith(new Error("Card declined")));
    expect(settled).not.toHaveBeenCalled();
  });

  it("resolves with null when the window is closed without paying", async () => {
    const { settled } = await start();

    options.modal.ondismiss();

    await vi.waitFor(() => expect(settled).toHaveBeenCalledWith(null));
  });
});
