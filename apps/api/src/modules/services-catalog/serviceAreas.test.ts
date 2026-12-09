import { describe, it, expect, vi, beforeEach } from "vitest";

const prisma = {
  serviceArea: {
    findFirst: vi.fn(),
  },
};

vi.mock("@repo/database", () => ({ prisma }));

const { checkServiceArea } = await import("./serviceAreas.js");
const { getRazorpay, isRazorpayConfigured } = await import("../payments/razorpay.js");

beforeEach(() => {
  vi.clearAllMocks();
  delete process.env.SERVICE_COVERAGE_MODE;
  delete process.env.RAZORPAY_KEY_ID;
  delete process.env.RAZORPAY_KEY_SECRET;
});

describe("checkServiceArea", () => {
  it("matches an active pincode from the database", async () => {
    prisma.serviceArea.findFirst.mockResolvedValue({
      city: "Bhubaneswar",
      area: "Patia",
      pincode: "751024",
      active: true,
    });

    const result = await checkServiceArea("751024");
    expect(result.available).toBe(true);
    expect(result.city).toBe("Bhubaneswar");
    expect(result.pincode).toBe("751024");
  });

  it("matches an active city name from the database", async () => {
    prisma.serviceArea.findFirst.mockResolvedValue({
      city: "Bengaluru",
      area: "Indiranagar",
      pincode: "560038",
      active: true,
    });

    const result = await checkServiceArea("Bengaluru");
    expect(result.available).toBe(true);
    expect(result.city).toBe("Bengaluru");
  });

  it("rejects invalid partial numeric pincodes", async () => {
    const result = await checkServiceArea("1234");
    expect(result.available).toBe(false);
    expect(result.reason).toContain("valid 6-digit");
  });

  it("returns unavailable in zones mode when city is not listed", async () => {
    process.env.SERVICE_COVERAGE_MODE = "zones";
    prisma.serviceArea.findFirst.mockResolvedValue(null);

    const result = await checkServiceArea("UnknownCity");
    expect(result.available).toBe(false);
  });
});

describe("razorpay lazy initialization", () => {
  it("reports unconfigured and throws clean error only when requested without keys", () => {
    expect(isRazorpayConfigured()).toBe(false);
    expect(() => getRazorpay()).toThrow("Online payments via Razorpay are not enabled yet.");
  });
});
