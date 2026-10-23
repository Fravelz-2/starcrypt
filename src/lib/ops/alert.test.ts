import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

describe("emitOpsAlert", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.resetModules();
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockResolvedValue({ ok: true });
    delete process.env.OPS_ALERT_WEBHOOK_URL;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("logs without webhook when OPS_ALERT_WEBHOOK_URL is unset", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { emitOpsAlert } = await import("@/lib/ops/alert");

    await emitOpsAlert({
      code: "paid_without_order_update",
      message: "finalize failed",
      context: { orderId: "ord-1" },
    });

    expect(errorSpy).toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("POSTs to webhook when configured", async () => {
    process.env.OPS_ALERT_WEBHOOK_URL = "https://hooks.example/ops";
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { emitOpsAlert } = await import("@/lib/ops/alert");

    await emitOpsAlert({
      code: "amount_mismatch",
      message: "mp amount != order",
      context: { orderId: "ord-2" },
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "https://hooks.example/ops",
      expect.objectContaining({ method: "POST" }),
    );
  });
});
