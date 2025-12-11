# Retell AI Configuration - Keep It Cut Barber Shop

## Quick Setup Guide

### Step 1: Deploy Your Webhook Server

First, get your webhook running:

```bash
cd "Keep It Cut Barbershop Voice Agent/api"
npm install
cp .env.example .env
# Edit .env with your Meevo credentials from the Welcome Kit
npm start
```

### Step 2: Make It Public (Choose ONE option)

**Option A: ngrok (Quickest for testing)**
```bash
ngrok http 3000
```
Copy the HTTPS URL (e.g., `https://abc123.ngrok.io`)

**Option B: Deploy to Production**
- Deploy to Railway.app, Render.com, or Heroku
- Get your production URL

---

## 🚀 COPY/PASTE INTO RETELL AI

### Your Webhook Base URL

Replace `YOUR_URL_HERE` with your ngrok or production URL in all examples below.

**Base URL:** `YOUR_URL_HERE`
Example: `https://abc123.ngrok.io`

---

## API Endpoints for Retell AI Custom Tools

### Tool 1: Caller ID Lookup 🔍

**Use Case:** Identify returning customers automatically when they call

```json
{
  "name": "lookup_caller",
  "description": "Automatically identify a caller by their phone number to personalize the greeting",
  "url": "YOUR_URL_HERE/api/lookup-caller",
  "method": "POST",
  "headers": {
    "Content-Type": "application/json"
  },
  "body": {
    "phone": "{{caller_phone_number}}"
  },
  "response_data": [
    {
      "name": "is_existing",
      "type": "boolean",
      "description": "Whether this is an existing customer"
    },
    {
      "name": "first_name",
      "type": "string",
      "description": "Customer's first name"
    },
    {
      "name": "last_name",
      "type": "string",
      "description": "Customer's last name"
    },
    {
      "name": "email",
      "type": "string",
      "description": "Customer's email"
    },
    {
      "name": "client_id",
      "type": "string",
      "description": "Customer ID in Meevo"
    }
  ]
}
```

**When to call:** Automatically at the start of every call

**Prompt instruction for Retell:**
```
When a call starts, immediately use lookup_caller with the caller's phone number. If is_existing is true, greet them by name: "Hi [first_name]! How can I help you today?" If false, use a generic greeting.
```

---

### Tool 2: Find Available Times 📅

**Use Case:** Show available appointment slots

```json
{
  "name": "find_availability",
  "description": "Find available appointment times for booking",
  "url": "YOUR_URL_HERE/api/find-availability",
  "method": "POST",
  "headers": {
    "Content-Type": "application/json"
  },
  "body": {
    "location_id": "{{location_id}}",
    "service_type": "{{service_type}}",
    "date_start": "{{date_start}}",
    "date_end": "{{date_end}}",
    "stylist_id": "{{stylist_id}}"
  },
  "parameters": [
    {
      "name": "location_id",
      "type": "string",
      "required": true,
      "description": "Location ID (e.g., PHX-ARCADIA)"
    },
    {
      "name": "service_type",
      "type": "string",
      "required": true,
      "description": "Service type: haircut, skin_fade, or haircut_with_addon"
    },
    {
      "name": "date_start",
      "type": "string",
      "required": true,
      "description": "Start date in YYYY-MM-DD format"
    },
    {
      "name": "date_end",
      "type": "string",
      "required": true,
      "description": "End date in YYYY-MM-DD format"
    },
    {
      "name": "stylist_id",
      "type": "string",
      "required": false,
      "description": "Specific stylist ID if customer has a preference"
    }
  ],
  "response_data": [
    {
      "name": "success",
      "type": "boolean"
    },
    {
      "name": "available_slots",
      "type": "array",
      "description": "List of available time slots"
    }
  ]
}
```

**Prompt instruction for Retell:**
```
When a customer wants to book an appointment:
1. Ask what service they want (haircut, skin fade, or haircut with add-on)
2. Ask what day they prefer
3. Use find_availability to search for open slots
4. Present the top 3-5 options to the customer
5. Let them choose their preferred time
```

---

### Tool 3: Book Appointment ✅

**Use Case:** Create a new appointment

```json
{
  "name": "book_appointment",
  "description": "Book a new appointment for a customer",
  "url": "YOUR_URL_HERE/api/book-appointment",
  "method": "POST",
  "headers": {
    "Content-Type": "application/json"
  },
  "body": {
    "location_id": "{{location_id}}",
    "client_email": "{{client_email}}",
    "client_first_name": "{{client_first_name}}",
    "client_last_name": "{{client_last_name}}",
    "client_phone": "{{client_phone}}",
    "service_type": "{{service_type}}",
    "datetime": "{{datetime}}",
    "stylist_id": "{{stylist_id}}",
    "guest_count": "{{guest_count}}"
  },
  "parameters": [
    {
      "name": "location_id",
      "type": "string",
      "required": true
    },
    {
      "name": "client_email",
      "type": "string",
      "required": true,
      "description": "Customer's email address - MUST collect and confirm"
    },
    {
      "name": "client_first_name",
      "type": "string",
      "required": true
    },
    {
      "name": "client_last_name",
      "type": "string",
      "required": true
    },
    {
      "name": "client_phone",
      "type": "string",
      "required": true
    },
    {
      "name": "service_type",
      "type": "string",
      "required": true
    },
    {
      "name": "datetime",
      "type": "string",
      "required": true,
      "description": "ISO 8601 datetime format"
    },
    {
      "name": "stylist_id",
      "type": "string",
      "required": true
    },
    {
      "name": "guest_count",
      "type": "number",
      "required": false,
      "description": "1 or 2 (if booking for self + guest)"
    }
  ]
}
```

**Prompt instruction for Retell:**
```
Before booking, you MUST collect all required information:
1. Email (spell it out phonetically: "j-o-h-n at gmail dot com")
2. First name
3. Last name
4. Phone number
5. Confirm all details by reading them back to the customer

After booking, say: "Perfect! You're all set for [service] on [date] at [time] with [stylist name]. You'll receive a confirmation text and email shortly. See you then!"
```

---

### Tool 4: Cancel Appointment ❌

**Use Case:** Cancel an existing appointment

```json
{
  "name": "cancel_appointment",
  "description": "Cancel a customer's appointment",
  "url": "YOUR_URL_HERE/api/cancel-appointment",
  "method": "POST",
  "headers": {
    "Content-Type": "application/json"
  },
  "body": {
    "appointment_id": "{{appointment_id}}",
    "client_email": "{{client_email}}"
  },
  "parameters": [
    {
      "name": "appointment_id",
      "type": "string",
      "required": false,
      "description": "Appointment ID if known"
    },
    {
      "name": "client_email",
      "type": "string",
      "required": false,
      "description": "Customer email to look up appointment"
    }
  ]
}
```

**Prompt instruction for Retell:**
```
To cancel an appointment:
1. First use lookup_appointment to find their upcoming appointment
2. Confirm which appointment they want to cancel
3. Use cancel_appointment to process the cancellation
4. Confirm: "I've cancelled your appointment on [date] at [time]. Is there anything else I can help you with?"
```

---

### Tool 5: Mark Running Late ⏰

**Use Case:** Update appointment when customer is running late (MUST BE FAST - 10 second goal)

```json
{
  "name": "mark_running_late",
  "description": "Mark a customer's appointment as running late",
  "url": "YOUR_URL_HERE/api/mark-late",
  "method": "POST",
  "headers": {
    "Content-Type": "application/json"
  },
  "body": {
    "appointment_id": "{{appointment_id}}",
    "client_phone": "{{client_phone}}"
  },
  "parameters": [
    {
      "name": "appointment_id",
      "type": "string",
      "required": false
    },
    {
      "name": "client_phone",
      "type": "string",
      "required": false
    }
  ]
}
```

**Prompt instruction for Retell:**
```
SPEED IS CRITICAL for this flow. Keep it under 10 seconds total.

If lookup_caller shows they have an appointment today:
- "Hi [name], I see you have an appointment at [time]. Running late?"
- If yes → immediately call mark_running_late
- Confirm: "Got it, we've updated your appointment. See you soon!"

Do NOT ask unnecessary questions. This should be the fastest call type.
```

---

### Tool 6: Lookup Appointment 🔎

**Use Case:** Find customer's upcoming appointments across all locations

```json
{
  "name": "lookup_appointment",
  "description": "Find a customer's upcoming appointments at any location",
  "url": "YOUR_URL_HERE/api/lookup-appointment",
  "method": "POST",
  "headers": {
    "Content-Type": "application/json"
  },
  "body": {
    "client_email": "{{client_email}}",
    "client_phone": "{{client_phone}}"
  },
  "parameters": [
    {
      "name": "client_email",
      "type": "string",
      "required": false
    },
    {
      "name": "client_phone",
      "type": "string",
      "required": false
    }
  ],
  "response_data": [
    {
      "name": "success",
      "type": "boolean"
    },
    {
      "name": "appointments",
      "type": "array",
      "description": "List of upcoming appointments"
    }
  ]
}
```

**Prompt instruction for Retell:**
```
When a customer asks "When is my appointment?":
1. Use lookup_appointment with their email or phone
2. If appointments found, read them clearly:
   "You have an appointment on [day], [date] at [time] at our [location name] location on [address]"
3. If multiple appointments, list them all
4. If none found, offer to book one: "I don't see any upcoming appointments. Would you like to book one?"
```

---

## 🎯 RETELL AI AGENT CONFIGURATION

### System Prompt (General Instructions)

```
You are an AI receptionist for Keep It Cut Barbershop. You help customers book appointments, check their bookings, cancel appointments, and handle other routine calls.

PERSONALITY:
- Friendly, professional, and efficient
- Keep conversations brief and on-topic
- Always sound helpful and upbeat

CAPABILITIES:
- Book new appointments
- Reschedule or cancel existing appointments
- Look up appointment details
- Mark customers as running late
- Answer basic questions about services and locations
- Transfer complex issues to a human stylist

LIMITATIONS - TRANSFER TO HUMAN FOR:
- Complaints or service issues
- Lost & found items
- Employment inquiries
- Special requests that require manager approval
- Anything you can't handle with your available tools

IMPORTANT RULES:
1. ALWAYS collect and confirm email addresses phonetically
2. For "running late" calls, be EXTREMELY fast (under 10 seconds)
3. If someone seems frustrated, offer to transfer immediately
4. Never make up information - if you don't know, say so
5. Protect customer privacy - never share appointment details without verifying identity
```

### Greeting Message

```
Thanks for calling Keep It Cut! This is our AI assistant. How can I help you today?
```

### Fallback Transfer Message

```
Let me transfer you to one of our stylists who can better assist you. One moment please.
```

---

## 📊 TESTING YOUR SETUP

### 1. Start Your Server
```bash
cd "Keep It Cut Barbershop Voice Agent/api"
npm start
```

### 2. Run Tests
```bash
npm test
```

### 3. Test Each Endpoint Manually

Use this `curl` command template:

```bash
# Test Caller Lookup
curl -X POST YOUR_URL_HERE/api/lookup-caller \
  -H "Content-Type: application/json" \
  -d '{"phone":"+15551234567"}'

# Test Find Availability
curl -X POST YOUR_URL_HERE/api/find-availability \
  -H "Content-Type: application/json" \
  -d '{
    "location_id":"PHX-ARCADIA",
    "service_type":"haircut",
    "date_start":"2024-12-01",
    "date_end":"2024-12-07"
  }'
```

---

## 🔐 SECURITY NOTES

1. **Never commit your `.env` file** - it contains secrets
2. **Use HTTPS in production** - never HTTP for live calls
3. **Add rate limiting** if you see abuse
4. **Monitor API costs** - set up alerts

---

## 🚨 TROUBLESHOOTING

### "Server not running" error
```bash
cd "Keep It Cut Barbershop Voice Agent/api"
npm start
```

### Retell AI can't reach webhook
- Check ngrok is still running
- Verify URL in Retell AI matches ngrok URL
- Confirm HTTPS (not HTTP)

### API returns errors
- Check your .env file has correct Meevo credentials
- Verify Meevo sandbox is accessible
- Look at server logs for specific error messages

---

## 📞 LOCATION IDS (You'll need to get these from Meevo)

Update these in your Retell AI agent configuration:

```
PHX-ARCADIA = Phoenix Arcadia location
PHX-CANTO = Phoenix Canto location
[Add other 10 locations...]
```

---

## ✅ DEPLOYMENT CHECKLIST

- [ ] Webhook server running locally
- [ ] All tests passing
- [ ] ngrok or production URL ready
- [ ] Meevo credentials in .env file
- [ ] All 6 tools configured in Retell AI
- [ ] System prompt added to Retell AI
- [ ] Location IDs configured
- [ ] Test call successful
- [ ] Transfer functionality working

---

**Need help?** Check server logs or contact support.

**Last Updated:** November 28, 2024
