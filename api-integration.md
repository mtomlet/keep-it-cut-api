# API Integration Specifications

## Overview
Keep It Cut uses **Mevo POS** with an open API, plus a **custom database** for cross-location functionality.

## System Architecture

### Mevo POS (Point of Sale)
- **Scope:** Location-specific data
- **API:** Open API available
- **Limitation:** Cannot query across locations - each location is siloed
- **Handles:**
  - Individual location appointments
  - Stylist schedules per location
  - Post-booking SMS/email confirmations (automated)

### Custom Database
- **Scope:** Cross-location data aggregation
- **Sync Frequency:** Every 5 minutes with Mevo POS
- **Purpose:** Enable cross-location queries that Mevo cannot provide
- **Tables Include:**
  - All appointments across all 12 locations
  - Client stylist preferences (top 3 favorites)
  - Username/password management
  - Appointment history

### Integration Strategy
- **Location-specific bookings:** Query Mevo API directly
- **Cross-location lookups:** Query custom database
- **Example:** "When is my appointment?" → Must query custom DB to check all locations

---

## Required API Endpoints

### 1. Caller ID Lookup
**Purpose:** Identify returning customers automatically

**Request:**
```
Endpoint: TBD
Method: GET/POST
Input: Phone number from caller ID
```

**Response:**
```json
{
  "client_id": "string",
  "first_name": "string",
  "last_name": "string",
  "email": "string",
  "phone": "string",
  "is_existing": boolean,
  "preferred_stylists": ["stylist_id_1", "stylist_id_2", "stylist_id_3"]
}
```

**Notes:**
- Called on every inbound call
- Returns null/404 if new customer
- Enables personalized greeting: "Hi Jacob, how can I help you today?"

---

### 2. Find Available Times
**Purpose:** Show available appointment slots for booking/rescheduling

**CRITICAL QUESTION:** Can this return a full week at once, or only one day at a time?

**Request:**
```
Endpoint: TBD (likely scan_for_openings)
Method: GET/POST
Input: {
  "location_id": "string",
  "service_type": "haircut" | "skin_fade" | "haircut_with_addon",
  "date_range_start": "YYYY-MM-DD",
  "date_range_end": "YYYY-MM-DD",  // Can this be 7 days later?
  "stylist_id": "string" (optional - if client wants specific stylist)
}
```

**Response:**
```json
{
  "available_slots": [
    {
      "datetime": "YYYY-MM-DD HH:MM",
      "stylist_id": "string",
      "stylist_name": "string",
      "duration_minutes": integer
    }
  ]
}
```

**Notes:**
- Client mentioned "scan for openings" API already exists
- Filters by service type automatically
- Returns available stylists (not querying 15 separate calendars)
- Need to confirm: single call for week view or multiple calls per day

---

### 3. Book Appointment
**Purpose:** Create new appointment

**Request:**
```
Endpoint: TBD
Method: POST
Input: {
  "location_id": "string",
  "client_email": "string",  // unique identifier
  "client_first_name": "string",
  "client_last_name": "string",
  "client_phone": "string",
  "service_type": "string",
  "datetime": "YYYY-MM-DD HH:MM",
  "stylist_id": "string",
  "guest_count": integer  // 1 or 2 (for "you + guest")
}
```

**Response:**
```json
{
  "appointment_id": "string",
  "confirmation_code": "string",
  "status": "confirmed",
  "location_name": "string",
  "location_address": "string"
}
```

**Notes:**
- Mevo POS automatically sends SMS/email confirmation (no need for agent to handle)
- Must validate all 4 required fields: email, first name, last name, phone
- Service type comes from limited menu (simple validation)

---

### 4. Cancel Appointment
**Purpose:** Cancel existing appointment

**Request:**
```
Endpoint: TBD
Method: POST/DELETE
Input: {
  "appointment_id": "string",
  OR
  "client_email": "string" + "datetime": "YYYY-MM-DD HH:MM"
}
```

**Response:**
```json
{
  "status": "cancelled",
  "appointment_id": "string",
  "cancelled_datetime": "YYYY-MM-DD HH:MM"
}
```

**Notes:**
- May need to lookup appointment first if only given client email
- Confirmation message to client after cancellation

---

### 5. Mark "Running Late"
**Purpose:** Update appointment status to "running late" - HIGH PRIORITY (23% of calls)

**Request:**
```
Endpoint: TBD (should be very simple/fast endpoint)
Method: POST/PATCH
Input: {
  "appointment_id": "string",
  OR
  "client_email": "string",  // if appointment_id not available
  "status": "running_late"
}
```

**Response:**
```json
{
  "status": "updated",
  "appointment_id": "string",
  "running_late": true
}
```

**Notes:**
- MUST be ultra-fast (goal: 10 second total call time)
- Stylist sees indicator in their dashboard
- Minimal conversation needed: recognize caller → mark late → confirm → done

---

### 6. Lookup Appointment
**Purpose:** Find client's upcoming appointments across ALL locations

**IMPORTANT:** This MUST query the custom database, not Mevo POS

**Request:**
```
Endpoint: TBD (custom database endpoint)
Method: GET
Input: {
  "client_email": "string",
  OR
  "client_phone": "string"
}
```

**Response:**
```json
{
  "appointments": [
    {
      "appointment_id": "string",
      "location_id": "string",
      "location_name": "Phoenix Arcadia",  // Human-readable
      "location_address": "string",
      "datetime": "YYYY-MM-DD HH:MM",
      "service_type": "string",
      "stylist_name": "string"
    }
  ]
}
```

**Notes:**
- Returns array (client may have multiple appointments)
- Cross-location search critical (they might call Phoenix Canto but be booked at Arcadia)
- If no appointments found, offer to book one
- Sort by date (show soonest first)

---

## Error Handling

### API Failure Scenarios
1. **API timeout or unavailable**
   - Agent response: "I'm having trouble accessing our system right now. Let me transfer you to someone who can help."
   - Action: Transfer to stylist

2. **No availability found**
   - Agent response: "I'm not seeing any openings for [requested time]. Would you like to try a different day or time?"
   - Action: Offer alternatives

3. **Client not found (for returning customer flow)**
   - Agent response: "I don't see an account with that information. Let's create a new booking for you."
   - Action: Switch to new client flow

4. **Booking conflict (slot taken between query and booking)**
   - Agent response: "That slot just got taken. Let me find you another option."
   - Action: Re-query available times

---

## Authentication & Security

### API Authentication
- **Method:** TBD (likely API key or OAuth)
- **Environment:** Client's Retail AI account
- **Credentials:** Stored securely in client environment

### Rate Limiting
- **Concern:** Implement caps to prevent runaway costs from potential attacks
- **Strategy:** Max calls per hour per number, max concurrent calls
- **Alert:** Notify client if unusual spike in calls

---

## Data Flow Examples

### Scenario 1: Returning Client Books Appointment
```
1. Inbound call → Caller ID: (555) 123-4567
2. API Call: Lookup by phone → Returns: Jacob Meltzer, email, preferences
3. Agent: "Hi Jacob! Would you like to book an appointment?"
4. Client selects service and stylist preference
5. API Call: Scan for openings (location, service, stylist)
6. Agent presents options
7. Client chooses time
8. API Call: Book appointment
9. Agent confirms → Mevo sends automated SMS/email
```

### Scenario 2: Running Late (Speed Optimized)
```
1. Inbound call → Caller ID: (555) 123-4567
2. API Call: Lookup by phone → Returns: Jacob Meltzer + upcoming appointment
3. Agent: "Hi Jacob, I see you have an appointment at 2pm. Running late?"
4. Client: "Yes"
5. API Call: Mark running late (appointment_id)
6. Agent: "Got it, we've updated your appointment. See you soon!"
7. Total time: ~10 seconds
```

### Scenario 3: Cross-Location Appointment Lookup
```
1. Client calls Phoenix Canto location
2. Agent: "What's your email?"
3. Client provides email
4. API Call: Custom DB query by email (ALL locations)
5. Response: Appointment found at Phoenix Arcadia location
6. Agent: "I see your appointment is tomorrow at 10am at our Phoenix Arcadia location on Main Street."
```

---

## Developer Handoff Notes

Jacob's internal dev team has already built the online booking platform using these same APIs. They are familiar with:
- All API endpoints and logic
- Workflow patterns for booking/rescheduling/canceling
- Edge cases and error handling
- Database schema

**Action:** Schedule technical call with dev team to:
1. Get exact API endpoint documentation
2. Confirm week-at-a-glance capability
3. Get API credentials for integration
4. Review custom database schema and endpoints
5. Discuss webhook setup for caller ID
