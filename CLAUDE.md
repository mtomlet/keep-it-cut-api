# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

AI voice agent system for Keep It Cut Barbershop - a 12-location men's hair salon chain. The voice agent handles appointment booking, rescheduling, cancellation, and "running late" notifications via Retell AI, integrating with Meevo POS through a custom webhook server.

## Architecture

```
Caller → Retell AI Voice Agent → Webhook Server (Express.js) → Meevo POS API
                                       ↓
                              Custom Database (cross-location queries)
```

**Key constraint:** Meevo POS is location-siloed (cannot query across locations). A custom database syncs every 5 minutes and handles cross-location appointment lookups.

## Development Commands

```bash
# Navigate to API directory
cd api

# Install dependencies
npm install

# Start development server (with hot reload)
npm run dev

# Start production server
npm start

# Run endpoint tests (requires server running)
npm test
```

## Environment Setup

Copy `api/.env.example` to `api/.env` and configure:
- `MEEVO_BASE_URL` - Meevo API base URL
- `MEEVO_API_KEY` - API authentication key
- `MEEVO_USERNAME` / `MEEVO_PASSWORD` - Alternative auth credentials
- `PORT` - Server port (default: 3000)

## Webhook API Endpoints

All endpoints are POST unless noted, designed for Retell AI custom tools:

| Endpoint | Purpose | Priority |
|----------|---------|----------|
| `/api/lookup-caller` | Identify returning customers by phone | Called on every inbound call |
| `/api/find-availability` | Find available appointment slots | Booking flow |
| `/api/book-appointment` | Create new appointment | Booking flow |
| `/api/cancel-appointment` | Cancel existing appointment | Standard |
| `/api/mark-late` | Mark appointment as running late | **HIGHEST** - 10 second goal |
| `/api/lookup-appointment` | Cross-location appointment lookup | Standard |
| `/health` (GET) | Health check | Monitoring |

## Critical Business Logic

### Running Late Flow (23% of calls)
Must complete in ~10 seconds. Flow: identify caller via caller ID → auto-detect today's appointment → mark late → confirm → end call.

### Required Data for Bookings
All bookings must collect: first name, last name, email (unique identifier), phone number.

### Cross-Location Lookups
When looking up appointments, must query custom database (not Meevo directly) to find appointments across all 12 locations.

### Transfer Triggers
Transfer to human after 2 failed understanding attempts, or for: lost & found, complaints, employment inquiries, complex requests.

## Testing with Retell AI

1. Start webhook server: `npm start`
2. Expose locally with ngrok: `ngrok http 3000`
3. Configure Retell AI custom tools with ngrok HTTPS URL
4. See `RETELL-AI-SETUP.md` for full tool configurations and system prompts

## Project Tracking (Directives)

See `/directives/MASTER.md` for current project status, progress, and blockers.

Individual flow directives:
- `/directives/booking-flow.md` - Book appointment implementation
- `/directives/running-late-flow.md` - Running late (HIGHEST PRIORITY - currently BLOCKED)
- `/directives/cancel-flow.md` - Cancel appointment (currently BLOCKED)
- `/directives/reschedule-flow.md` - Reschedule (currently BLOCKED)
- `/directives/lookup-flow.md` - Lookup appointment
- `/directives/caller-id-flow.md` - Caller ID lookup
- `/directives/membership-cancel.md` - Cancel membership
- `/directives/api-discovery.md` - API endpoint documentation

**CRITICAL:** Cancel, Running Late, and Reschedule flows are BLOCKED because Meevo's Public API does not expose endpoints to cancel or update appointments. See MASTER.md for resolution options.

## Meevo API Authentication

The API uses OAuth2 (NOT simple Bearer token):

```javascript
// Get token
POST https://d18devmarketplace.meevodev.com/oauth2/token
Body: { "client_id": "...", "client_secret": "..." }

// Use token
Authorization: Bearer {access_token}
```

**IMPORTANT:** Booking endpoint uses `application/x-www-form-urlencoded`, NOT JSON!

## File Reference

- `api/meevo-webhook.js` - Main Express server with all API endpoints
- `api/test-webhook.js` - Endpoint test suite
- `api/test-booking-clean.js` - Test booking flow against Meevo
- `api/explore-meevo-api.js` - API endpoint discovery script
- `call-flows.md` - Conversation scripts and dialogue flows
- `requirements.md` - Detailed feature requirements
- `api-integration.md` - API specifications and data schemas
- `RETELL-AI-SETUP.md` - Retell AI configuration guide with copy-paste JSON
- `meevo_test_data/` - R&D and exploration scripts (reference only)
- add to memory exactly the progress made and how far we have come and what is still lacking so i can pick up where we left off
- Okay, remember all the key information you need to build out the check availability functions for production, both:
1. Scan availability for specific barbers
2. Scan by nearest available time
So that we can do that later. Thank you.