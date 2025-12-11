# Project Requirements

## Core Call Types to Handle

### 1. New Appointment Booking ⭐
**Trigger:** "I want to book a haircut"

**Information to Collect:**
- First name (required)
- Last name (required)
- Email (required - unique identifier in system)
- Phone number (required)

**Conversation Flow:**
1. Identify if new or returning client
2. If returning: Use caller ID to lookup and confirm identity
3. If new: Collect all contact information
4. Ask: Just you or you + guest?
5. Ask: Service type (haircut, skin fade, add-ons like wash/grooming)
6. Ask: First available or specific stylist preference?
7. Show available times (morning/afternoon/evening options)
8. Book and confirm appointment

**Requirements:**
- Services are simple and limited (easy menu)
- Payment is in-person only (no payment collection over phone)
- Must capture email as unique identifier

---

### 2. Running Late Notification ⭐⭐⭐ (HIGHEST PRIORITY)
**Trigger:** "I'm running late"
**Volume:** 23% of all incoming calls

**Goal:** Handle in ~10 seconds

**Conversation Flow:**
1. Identify caller (via caller ID lookup)
2. Confirm appointment
3. Mark as "running late" in system
4. Acknowledge and thank caller

**Requirements:**
- Ultra-fast processing
- Direct API call to mark running-late status
- Stylist sees indicator in their system
- No transfer needed - fully automated

---

### 3. Reschedule Appointment
**Trigger:** "I need to reschedule"

**Conversation Flow:**
1. Identify caller and current appointment
2. Confirm which appointment to reschedule
3. Cancel existing appointment
4. Walk through new booking process (same as #1)
5. Confirm new appointment details

**Requirements:**
- Must handle cross-location lookups (client might have booked at different location)
- Cancel and book in sequence
- Confirmation of both cancellation and new booking

---

### 4. Cancel Appointment
**Trigger:** "I want to cancel"

**Conversation Flow:**
1. Identify caller and appointment
2. Confirm cancellation intent
3. Process cancellation
4. Confirm completion

**Requirements:**
- Simple and quick
- Clear confirmation
- Update system immediately

---

### 5. Appointment Lookup
**Trigger:** "When is my appointment?" / "What's my appointment time?"

**Conversation Flow:**
1. Identify caller
2. Search across ALL locations (not just the one they're calling)
3. Provide: Date, time, location name/address
4. Offer to reschedule if needed

**Requirements:**
- **CRITICAL:** Must query custom database (not just POS per location)
- Mevo POS is location-siloed, custom DB has cross-location data
- Handle case where they have multiple upcoming appointments
- Handle case where they have no appointment

---

### 6. Confused/Stuck Caller or Complex Request
**Trigger:** Unable to understand request, multiple failed attempts, complex questions

**Conversation Flow:**
1. Recognize confusion/complexity
2. Politely offer human transfer
3. Transfer to stylist at location

**Requirements:**
- Transfer after 2 failed attempts at understanding
- Always offer human option
- Maintain professional, helpful tone
- Examples of transfer triggers:
  - "I left my wallet at the shop"
  - "What products do you sell?"
  - "I have a complaint"
  - Multiple "I don't understand" exchanges

---

## General Requirements

### Customer Experience
- Transparent about being AI (optional opening: "Hi, I'm your AI assistant...")
- Professional, friendly, efficient
- No tricks - customers can know it's AI
- Excellent handoff experience when transferring to human
- Fast response times (especially for "running late")

### Data Requirements
All bookings must collect:
- First name
- Last name
- Email (unique identifier)
- Phone number

### Service Menu (Simple)
- Standard haircut
- Skin fade haircut
- Add-ons:
  - Wash
  - Grooming services

### Stylist Preferences
- System stores client's top 3 favorite stylists (stored in custom DB)
- Agent should ask: "First available or specific stylist?"
- If specific: Present that stylist's availability

### Scheduling Features
- Show morning/afternoon/evening availability
- Multiple time slot options
- Smart scanning for openings (API does the heavy lifting)

### Language
- Primary: English
- Future: Spanish (bilingual capability)
- Note: Some staff are bilingual

### Notification System
- System (Mevo POS) handles post-booking confirmations
- Text and email confirmations automated by POS
- Agent does NOT need to send confirmations

---

## Technical Constraints

### Location Architecture
- 12 locations total
- Each location: 2-15 stylists on staff
- Active at one time: 2-10 stylists depending on traffic
- Each location has unique phone number
- Caller calls specific location number

### Database Structure
- **Mevo POS:** Location-siloed data (cannot query across locations)
- **Custom Database:** Cross-location tables, syncs every 5 minutes with Mevo
- Use custom DB for:
  - Appointment history across all locations
  - Stylist preferences
  - Cross-location lookups

### Hosting
- Client prefers to host in their own Retail AI account
- Full ownership and control
- Transfer setup fee: $1,500

---

## Open Questions / To Confirm with Dev Team

1. **Week-at-a-glance API:** Can "find available times" API return full week availability in one call? Or does it require multiple calls per date?
   - If single call: Easy implementation
   - If multiple calls: More complex, potential latency issues

2. **Per-number routing:** Can one agent handle 12 different phone numbers with routing logic? Or better to clone 12 separate agents?

3. **Cross-location query capability:** Confirm custom database API can query all locations for appointment lookup

4. **Running-late API:** Verify exact API endpoint and parameters for marking "running late" status

5. **Caller ID integration:** Confirm webhook/API for inbound caller ID lookup

6. **Email capture reliability:** Best practices for capturing and validating email over voice

---

## Success Metrics (To Track)

- % of calls handled without human transfer
- Average call duration by type
- Successful booking rate
- Customer satisfaction (if collected)
- Reduction in stylist interruptions
- "Running late" call handling time (target: 10 seconds)
