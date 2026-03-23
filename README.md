# TripAgent

A voice-powered AI travel agent that plans and books end-to-end trips through real-time conversational AI. Speak naturally to search flights, hotels, and activities — negotiate options, build a day-by-day itinerary, and confirm bookings, all by voice.

## Features

- **Real-time voice conversation** — Powered by ElevenLabs Conversational AI with bidirectional speech (STT + TTS + intelligent turn-taking)
- **Live flight search** — Searches real flight data via Firecrawl web scraping (Google Flights, Kayak, etc.)
- **Live hotel search** — Searches real hotel listings and prices from Booking.com, TripAdvisor, and more
- **Activity discovery** — Finds attractions, restaurants, tours, and experiences at your destination
- **Interactive itinerary builder** — Split-panel UI showing your conversation alongside a live-updating itinerary
- **Back-and-forth negotiation** — Change your mind anytime — "too expensive", "find something closer", "actually, different dates"
- **Trip notes** — Save preferences, dietary needs, and special requests
- **Simulated booking** — Demo-mode confirmation flow (no real payments)
- **Phone call support** — Call the agent via a real phone number (Twilio integration)
- **Test mode** — Say "test" on a call to run a full automated end-to-end demo

## Architecture

```
Phone/Browser → ElevenLabs Agent (STT + GPT-4o + TTS)
                    ↓ server tool webhooks
                Next.js API Routes (/api/tools/*)
                    ↓
                ├── Firecrawl (search flights, hotels, activities)
                ├── SQLite + Prisma (trip state persistence)
                └── Trip state → Frontend (polling updates)
```

The agent has 8 server tools registered as webhooks:

| Tool | Purpose |
|---|---|
| `search_flights` | Search real flight options via Firecrawl |
| `search_hotels` | Search real hotel listings via Firecrawl |
| `search_activities` | Find things to do at the destination |
| `get_trip_state` | Check current itinerary selections |
| `update_trip_state` | Save a flight/hotel/activity choice |
| `confirm_simulated_booking` | Demo booking confirmation |
| `restart_trip` | Clear and start a new trip |
| `save_trip_note` | Save preferences and notes |

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Voice AI | ElevenLabs Agents Platform |
| Voice SDK | `@11labs/react` |
| LLM | GPT-4o (via ElevenLabs) |
| Web Scraping | Firecrawl (`@mendable/firecrawl-js`) |
| Schema Validation | Zod |
| Database | SQLite + Prisma |
| Testing | Vitest |
| Styling | Tailwind CSS |

## Getting Started

### Prerequisites

- Node.js 18+
- [ElevenLabs](https://elevenlabs.io) account with Agents Platform access
- [Firecrawl](https://firecrawl.dev) API key
- A tunnel service (cloudflared, ngrok) for webhook access

### Installation

```bash
git clone https://github.com/ashcastelinocs124/TripAgent.git
cd TripAgent
npm install
```

### Configuration

Copy the example env file and fill in your keys:

```bash
cp .env.example .env.local
```

```env
FIRECRAWL_API_KEY="your-firecrawl-key"
ELEVENLABS_API_KEY="your-elevenlabs-key"
ELEVENLABS_AGENT_ID="your-agent-id"
DATABASE_URL="file:./dev.db"
```

### Database Setup

```bash
npx prisma generate
npx prisma migrate dev --name init
```

### Run Development Server

```bash
npm run dev
```

### Expose Webhooks

ElevenLabs needs to reach your API routes. Use a tunnel:

```bash
# Using cloudflared (no signup needed)
cloudflared tunnel --url http://localhost:3000

# Or using ngrok
ngrok http 3000
```

Then configure your ElevenLabs agent's server tools to point to your tunnel URL.

### Run Tests

```bash
npm test
```

## Project Structure

```
tripagent/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── chat/page.tsx               # Main agent UI (conversation + itinerary)
│   └── api/
│       ├── tools/                  # 8 server tool webhook endpoints
│       ├── elevenlabs/             # Signed URL for voice connection
│       └── trip-state/             # Frontend polling endpoint
├── components/                     # UI components (cards, panels, voice bar)
├── hooks/                          # React hooks (voice agent, trip state polling)
├── lib/
│   ├── firecrawl/                  # Flight, hotel, activity search services
│   ├── db.ts                       # Prisma client singleton
│   ├── schemas.ts                  # Zod validation schemas
│   ├── trip-state.ts               # Trip state management
│   ├── elevenlabs.ts               # ElevenLabs helpers
│   └── stripe.ts                   # (Future) Payment helpers
├── prisma/schema.prisma            # Database schema
└── tests/                          # Vitest test suite
```

## Usage

### Web Interface

Open `http://localhost:3000/chat` and click "Start Voice Chat" to begin a conversation with the agent.

### Phone Call

If configured with a Twilio phone number, call the number and start speaking. Say "test" to run the automated end-to-end demo.

### Example Conversation

> **Agent:** Hey! I'm your travel agent. Where are you looking to go?
>
> **You:** I want to go to New York from Chicago, April 15th to the 20th, two people.
>
> **Agent:** Let me search for flights... I found 3 options. Frontier at $33, Spirit at $193, and Frontier at $103. Which one works for you?
>
> **You:** The $33 one sounds great.
>
> **Agent:** Done, I've saved the Frontier flight. Now let me search for hotels...

## License

MIT
