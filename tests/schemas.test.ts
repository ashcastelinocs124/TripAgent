import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("schema normalization", () => {
  it("accepts normalized flight results with a provider url", async () => {
    const { FlightResultSchema } = await import("@/lib/schemas");

    const result = FlightResultSchema.parse({
      airline: "United",
      flightNumber: "UA123",
      origin: "ORD",
      destination: "SFO",
      departureTime: "2026-04-10T09:00:00.000Z",
      arrivalTime: "2026-04-10T11:45:00.000Z",
      duration: "4h 45m",
      stops: 0,
      price: 320,
      providerUrl: "https://example.com/flights/ua123",
    });

    expect(result.providerUrl).toContain("example.com");
    expect(result.airline).toBe("United");
  });

  it("requires a provider url for hotel results", async () => {
    const { HotelResultSchema } = await import("@/lib/schemas");

    expect(() =>
      HotelResultSchema.parse({
        name: "The Marker",
        rating: 4.6,
        location: "San Francisco",
        pricePerNight: 290,
        totalPrice: 870,
        amenities: ["wifi", "gym"],
      })
    ).toThrow();
  });

  it("allows optional activity pricing", async () => {
    const { ActivityResultSchema } = await import("@/lib/schemas");

    const result = ActivityResultSchema.parse({
      name: "Golden Gate walk",
      category: "outdoors",
      description: "A scenic walk across the bridge",
      providerUrl: "https://example.com/activities/golden-gate-walk",
    });

    expect(result.price).toBeUndefined();
    expect(result.providerUrl).toContain("example.com");
  });
});

describe("firecrawl client", () => {
  const originalEnv = process.env.FIRECRAWL_API_KEY;

  beforeEach(() => {
    delete process.env.FIRECRAWL_API_KEY;
  });

  afterEach(() => {
    if (originalEnv === undefined) {
      delete process.env.FIRECRAWL_API_KEY;
    } else {
      process.env.FIRECRAWL_API_KEY = originalEnv;
    }
    vi.resetModules();
  });

  it("throws a clear error when the api key is missing", async () => {
    const { getFirecrawlClient } = await import("@/lib/firecrawl/client");

    expect(() => getFirecrawlClient()).toThrow(/FIRECRAWL_API_KEY is missing/i);
  });
});

describe("firecrawl search helpers", () => {
  beforeEach(() => {
    process.env.FIRECRAWL_API_KEY = "test-key";
  });

  afterEach(() => {
    vi.resetModules();
  });

  it("returns an empty list when flight scraping fails", async () => {
    vi.doMock("@/lib/firecrawl/client", () => ({
      firecrawl: {
        scrapeUrl: vi.fn().mockResolvedValue({ success: false }),
      },
    }));

    const { searchFlights } = await import("@/lib/firecrawl/flights");

    await expect(
      searchFlights({
        origin: "ORD",
        destination: "SFO",
        departureDate: "2026-04-10",
        passengers: 1,
      })
    ).resolves.toEqual([]);
  });

  it("returns an empty list when hotel extraction fails", async () => {
    vi.doMock("@/lib/firecrawl/client", () => ({
      firecrawl: {
        scrapeUrl: vi.fn().mockResolvedValue({ success: false }),
      },
    }));

    const { searchHotels } = await import("@/lib/firecrawl/hotels");

    await expect(
      searchHotels({
        location: "San Francisco",
        checkIn: "2026-04-10",
        checkOut: "2026-04-13",
        guests: 1,
      })
    ).resolves.toEqual([]);
  });

  it("returns an empty list when activity extraction fails", async () => {
    vi.doMock("@/lib/firecrawl/client", () => ({
      firecrawl: {
        scrapeUrl: vi.fn().mockResolvedValue({ success: false }),
      },
    }));

    const { searchActivities } = await import("@/lib/firecrawl/activities");

    await expect(
      searchActivities({
        destination: "San Francisco",
      })
    ).resolves.toEqual([]);
  });
});
