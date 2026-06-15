import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createPayment, verifyPayment } from "./paymentService";

const fetchMock = vi.fn();

describe("paymentService", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("createPayment", () => {
    it("POSTs the fixed fils amount and a callback redirection url", async () => {
      fetchMock.mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          payment_url: "https://pay.example/checkout",
          special_reference: "ref-123",
        }),
      } as Response);

      const result = await createPayment(14);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe("https://pay.techrealm.pk/create-payment");
      expect(init.method).toBe("POST");

      const body = JSON.parse(init.body as string);
      expect(body.amount).toBe(5141);
      expect(body.redirection_url).toContain("/payment-callback");

      expect(result).toEqual({
        payment_url: "https://pay.example/checkout",
        special_reference: "ref-123",
      });
    });

    it("throws with status and error text when the API responds not ok", async () => {
      fetchMock.mockResolvedValue({
        ok: false,
        status: 402,
        text: async () => "insufficient funds",
      } as Response);

      await expect(createPayment(14)).rejects.toThrow(/402/);
      await expect(createPayment(14)).rejects.toThrow(/insufficient funds/);
    });
  });

  describe("verifyPayment", () => {
    it("GETs the verify endpoint for the given id and returns parsed json", async () => {
      fetchMock.mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ status: "APPROVED" }),
      } as Response);

      const data = await verifyPayment("pay-999");

      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe("https://pay.techrealm.pk/verify-payment/pay-999");
      expect(init.method).toBe("GET");
      expect(data).toEqual({ status: "APPROVED" });
    });

    it("throws when verification responds not ok", async () => {
      fetchMock.mockResolvedValue({
        ok: false,
        status: 404,
        text: async () => "not found",
      } as Response);

      await expect(verifyPayment("nope")).rejects.toThrow(/404/);
    });
  });
});
