import { FirecrawlAppV1 } from "@mendable/firecrawl-js";

let client: FirecrawlAppV1 | null = null;

export function getFirecrawlClient() {
  const apiKey = process.env.FIRECRAWL_API_KEY;

  if (!apiKey) {
    throw new Error(
      "FIRECRAWL_API_KEY is missing. Set it in .env.local before using Firecrawl."
    );
  }

  if (!client) {
    client = new FirecrawlAppV1({ apiKey });
  }

  return client;
}
