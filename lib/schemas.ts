import { z } from "zod";

const UrlSchema = z.string().min(1);

const FlightResultBaseSchema = z.object({
  airline: z.string().min(1),
  flightNumber: z.string().min(1).optional(),
  origin: z.string().min(1),
  destination: z.string().min(1),
  departureTime: z.string().min(1),
  arrivalTime: z.string().min(1),
  duration: z.string().min(1),
  stops: z.number().int().min(0),
  price: z.number().nonnegative(),
  providerUrl: UrlSchema,
});

export const FlightResultSchema = FlightResultBaseSchema.transform((flight) => ({
  ...flight,
  displayName: `${flight.airline}${flight.flightNumber ? ` ${flight.flightNumber}` : ""}`.trim(),
}));

const HotelResultBaseSchema = z.object({
  name: z.string().min(1),
  location: z.string().min(1),
  rating: z.number().min(0).max(5).optional(),
  reviewCount: z.number().int().min(0).optional(),
  pricePerNight: z.number().nonnegative(),
  totalPrice: z.number().nonnegative(),
  amenities: z.array(z.string()),
  providerUrl: UrlSchema,
});

export const HotelResultSchema = HotelResultBaseSchema.transform((hotel) => ({
  ...hotel,
  displayName: hotel.name,
}));

const ActivityResultBaseSchema = z.object({
  name: z.string().min(1),
  category: z.string().min(1).optional(),
  rating: z.number().min(0).max(5).optional(),
  reviewCount: z.number().int().min(0).optional(),
  duration: z.string().min(1).optional(),
  priceRange: z.string().min(1).optional(),
  price: z.number().nonnegative().optional(),
  description: z.string().min(1).optional(),
  providerUrl: UrlSchema,
});

export const ActivityResultSchema = ActivityResultBaseSchema.transform((activity) => ({
  ...activity,
  displayName: activity.name,
}));

export const SearchFlightsInputSchema = z.object({
  origin: z.string().min(1),
  destination: z.string().min(1),
  departureDate: z.string().min(1),
  returnDate: z.string().optional(),
  passengers: z.coerce.number().int().positive().default(1),
  class: z.string().default("economy"),
  maxPrice: z.coerce.number().nonnegative().optional(),
  nonstopOnly: z.preprocess((v) => v === "true" || v === true, z.boolean().default(false)),
}).passthrough();

export const SearchHotelsInputSchema = z.object({
  location: z.string().min(1),
  checkIn: z.string().min(1),
  checkOut: z.string().min(1),
  guests: z.coerce.number().int().positive().default(1),
  maxPricePerNight: z.coerce.number().nonnegative().optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
}).passthrough();

export const SearchActivitiesInputSchema = z.object({
  destination: z.string().min(1),
  interests: z.preprocess(
    (v) => (typeof v === "string" ? v.split(",").map((s: string) => s.trim()).filter(Boolean) : v),
    z.array(z.string().min(1)).optional()
  ),
  days: z.coerce.number().int().positive().optional(),
}).passthrough();

export type FlightResult = z.infer<typeof FlightResultSchema>;
export type HotelResult = z.infer<typeof HotelResultSchema>;
export type ActivityResult = z.infer<typeof ActivityResultSchema>;
export type SearchFlightsInput = z.input<typeof SearchFlightsInputSchema>;
export type SearchHotelsInput = z.input<typeof SearchHotelsInputSchema>;
export type SearchActivitiesInput = z.input<typeof SearchActivitiesInputSchema>;
