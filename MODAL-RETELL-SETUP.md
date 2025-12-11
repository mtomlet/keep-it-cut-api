# Modal + Retell AI Integration Guide
## Keep It Cut Barbershop Voice Agent

**Last Updated:** December 11, 2025
**Status:** Ready for Retell AI configuration

---

## ✅ What's Been Completed

1. **Modal Deployment**: Serverless booking function deployed and running
2. **OAuth2 Authentication**: Meevo API integration working
3. **Booking Logic**: Full booking flow with client creation, availability scanning
4. **Health Check**: Monitoring endpoint operational

---

## 🔗 Modal Endpoints

Your deployed Modal app has these endpoints:

| Endpoint | URL | Method |
|----------|-----|--------|
| **Book Appointment** | `https://techtomlet--keep-it-cut-booking-book.modal.run` | POST |
| **Health Check** | `https://techtomlet--keep-it-cut-booking-health.modal.run` | GET |

### Deployment Commands
```bash
# Check deployment status
modal app list

# Redeploy if needed
cd "/Users/marktomlet/Keep It Cut Barbershop Voice Agent"
modal deploy modal_booking.py

# View logs
modal app logs ap-CVMxCaXJHePMdGsi7gdTYf
```

---

## 🎯 Retell AI Configuration

### Custom Tool: Book Appointment

Copy this JSON into Retell AI's Custom Tools section:

```json
{
  "name": "book_appointment",
  "description": "Book a haircut appointment at Keep It Cut Barbershop. Call this after confirming all customer details.",
  "url": "https://techtomlet--keep-it-cut-booking-book.modal.run",
  "method": "POST",
  "headers": {
    "Content-Type": "application/json"
  },
  "parameters": [
    {
      "name": "first_name",
      "type": "string",
      "required": true,
      "description": "Customer's first name"
    },
    {
      "name": "last_name",
      "type": "string",
      "required": true,
      "description": "Customer's last name"
    },
    {
      "name": "phone",
      "type": "string",
      "required": true,
      "description": "Customer phone in E.164 format (e.g. +15551234567)"
    },
    {
      "name": "email",
      "type": "string",
      "required": true,
      "description": "Customer email address - MUST be collected and confirmed"
    },
    {
      "name": "service_type",
      "type": "string",
      "required": false,
      "description": "Type of service: haircut, wash, grooming (defaults to haircut)"
    },
    {
      "name": "stylist_name",
      "type": "string",
      "required": false,
      "description": "Preferred stylist's name (optional, will auto-assign if not provided)"
    },
    {
      "name": "appointment_date",
      "type": "string",
      "required": false,
      "description": "Preferred date in YYYY-MM-DD format (defaults to tomorrow if not provided)"
    },
    {
      "name": "appointment_time",
      "type": "string",
      "required": false,
      "description": "Preferred time in HH:MM format 24hr (will scan for availability if not provided)"
    }
  ],
  "response_data": [
    {
      "name": "success",
      "type": "boolean",
      "description": "Whether the booking was successful"
    },
    {
      "name": "appointment_id",
      "type": "string",
      "description": "Meevo appointment ID"
    },
    {
      "name": "confirmation",
      "type": "string",
      "description": "Confirmation message"
    },
    {
      "name": "date",
      "type": "string",
      "description": "Appointment date"
    },
    {
      "name": "time",
      "type": "string",
      "description": "Appointment time"
    },
    {
      "name": "stylist",
      "type": "string",
      "description": "Assigned stylist name"
    },
    {
      "name": "service",
      "type": "string",
      "description": "Service name"
    },
    {
      "name": "message",
      "type": "string",
      "description": "Full message to read to customer"
    },
    {
      "name": "error",
      "type": "string",
      "description": "Error message if booking failed"
    }
  ]
}
```

---

## 🤖 Retell AI Agent Prompt

### System Prompt

```
You are the AI receptionist for Keep It Cut Barbershop, a premium men's hair salon with 12 locations across Phoenix. You handle appointment bookings via phone.

PERSONALITY:
- Professional but friendly
- Efficient and helpful
- Patient when collecting information
- Always confirm details before booking

BOOKING PROCESS:
1. Greet the customer warmly
2. Ask what service they need (haircut, wash, grooming)
3. Ask if they have a preferred stylist (optional)
4. Ask when they'd like to come in (date and time, or just date)
5. Collect required information:
   - First name
   - Last name
   - Phone number
   - Email address (spell it out phonetically: "j-o-h-n at gmail dot com")
6. CONFIRM all details by reading them back
7. Use book_appointment tool to create the booking
8. Read the confirmation message to the customer

IMPORTANT RULES:
1. ALWAYS collect email addresses and confirm spelling phonetically
2. If customer doesn't specify time, the system will find the next available slot
3. If booking fails, apologize and offer to transfer to a human
4. Never make up availability - let the system find it
5. Be understanding if customer needs to repeat information

TRANSFER TO HUMAN FOR:
- Complaints or service issues
- Special requests or group bookings
- If customer seems frustrated
- If booking fails multiple times
```

### Example Conversation Flow

```
AI: "Thanks for calling Keep It Cut! I can help you book an appointment today. What service are you looking for?"

Customer: "I need a haircut"

AI: "Great! Do you have a preferred stylist, or would you like me to assign the next available one?"

Customer: "Next available is fine"

AI: "Perfect. What day works best for you?"

Customer: "Tomorrow around 2pm"

AI: "Sounds good! To complete your booking, I'll need a few details. What's your first name?"

[Collect: first name, last name, phone, email]

AI: "Let me confirm - I have John Smith, phone number 555-123-4567, and email j-o-h-n dot smith at gmail dot com. Is that correct?"

Customer: "Yes"

AI: "Perfect, booking your appointment now..."

[Call book_appointment tool]

AI: "You're all set! Your haircut is booked for tomorrow, December 12th at 2:00 PM with Mike Johnson. You'll receive a confirmation text and email shortly. If you need to cancel, please give us at least 4 hours notice. Is there anything else I can help you with?"
```

---

## 🧪 Testing Your Setup

### 1. Test Modal Health Check
```bash
curl https://techtomlet--keep-it-cut-booking-health.modal.run
```

Expected response:
```json
{
  "status": "ok",
  "service": "Keep It Cut Modal Booking",
  "timestamp": "2025-12-11T..."
}
```

### 2. Test Booking Endpoint (Manual)
```bash
curl -X POST 'https://techtomlet--keep-it-cut-booking-book.modal.run' \
  -H 'Content-Type: application/json' \
  -d '{
    "first_name": "John",
    "last_name": "Doe",
    "phone": "+15551234567",
    "email": "john.doe@example.com",
    "service_type": "haircut",
    "appointment_date": "2025-12-15"
  }'
```

### 3. Configure in Retell AI

1. Log in to [Retell AI Dashboard](https://app.retellai.com)
2. Go to **Agents** → Select your agent
3. Navigate to **Tools** section
4. Click **+ Add Custom Tool**
5. Paste the JSON configuration from above
6. Update the **System Prompt** with the prompt provided
7. Save changes

### 4. Test with a Phone Call

1. Call your Retell AI phone number
2. Follow the booking flow
3. Verify the appointment was created in Meevo

---

## 📊 What the System Does

### Behind the Scenes (modal_booking.py)

1. **Authentication**: Gets fresh OAuth2 token from Meevo (cached for performance)
2. **Find/Create Client**:
   - Searches Meevo for existing client by phone
   - Creates new client if not found
3. **Service Lookup**: Maps service name (e.g., "haircut") to Meevo service ID
4. **Stylist Lookup**: If specified, finds stylist by name
5. **Availability Scan**: Checks available time slots for the date
6. **Book Appointment**: Creates the booking in Meevo using form-urlencoded format
7. **Return Confirmation**: Sends friendly confirmation message back to Retell

### Current Capabilities

✅ **Working:**
- OAuth2 authentication with Meevo
- Client lookup by phone
- New client creation
- Service name to ID mapping
- Employee name to ID mapping
- Availability scanning
- Appointment booking
- Automatic timezone handling

⚠️ **Limitations:**
- Test environment has limited employee schedules
- Uses Location 5 only (configurable in code)
- No cancel/reschedule endpoints yet (separate Modal functions needed)
- No "running late" functionality (needs separate endpoint)

---

## 🚀 Next Steps

### Immediate (Retell AI Integration)
1. [ ] Add the custom tool to Retell AI
2. [ ] Update agent system prompt
3. [ ] Test with a phone call
4. [ ] Verify booking appears in Meevo dashboard

### Short Term (Additional Features)
1. [ ] Create Modal endpoint for cancel appointment
2. [ ] Create Modal endpoint for reschedule appointment
3. [ ] Create Modal endpoint for "running late" (HIGH PRIORITY - 23% of calls)
4. [ ] Add caller ID lookup endpoint
5. [ ] Add appointment lookup endpoint

### Production Ready
1. [ ] Deploy separate Modal functions for each flow
2. [ ] Get production Meevo credentials
3. [ ] Configure all 12 location IDs
4. [ ] Add error monitoring and alerts
5. [ ] Set up rate limiting
6. [ ] Add call recording and quality monitoring

---

## 📝 Modal Code Reference

The booking logic is in `modal_booking.py`:

**Key Functions:**
- `get_meevo_token()` - OAuth2 authentication
- `find_client_by_phone()` - Lookup existing client
- `create_client()` - Create new client
- `get_service_by_name()` - Map service name to ID
- `get_employee_by_name()` - Map stylist name to ID
- `scan_availability()` - Find open time slots
- `book_appointment()` - Create the booking
- `book()` - Main endpoint handler (decorated with @modal.web_endpoint)

---

## 🔧 Troubleshooting

### Modal Deployment Issues

**Error: "Token expired"**
- Modal functions have cold starts, token cache may expire
- Solution: Token refresh logic is already built in

**Error: "No availability found"**
- Test environment employees may not have schedules set up
- Solution: Use production credentials or set up test schedules

**Error: "Service not found"**
- Service name doesn't match any in Meevo
- Solution: Check available services in Meevo dashboard

### Retell AI Issues

**Tool not triggering**
- Check that all required parameters are being collected in conversation
- Review Retell AI logs for parameter extraction

**Booking fails but no error message**
- Check Modal app logs: `modal app logs ap-CVMxCaXJHePMdGsi7gdTYf`
- Verify Meevo credentials are correct

**Customer information not being passed**
- Ensure Retell AI prompt explicitly asks for all required fields
- Check parameter mapping in custom tool configuration

---

## 📞 Support

- **Modal Dashboard**: https://modal.com/apps/techtomlet
- **Meevo API Docs**: Provided in Welcome Kit
- **Retell AI Docs**: https://docs.retellai.com

---

## ✅ Deployment Checklist

- [x] Modal app deployed
- [x] Health endpoint working
- [x] Booking endpoint operational
- [x] OAuth2 authentication configured
- [ ] Custom tool added to Retell AI
- [ ] System prompt updated in Retell AI
- [ ] Test call completed successfully
- [ ] Booking verified in Meevo dashboard

---

**Quick Deploy:**
```bash
cd "/Users/marktomlet/Keep It Cut Barbershop Voice Agent"
modal deploy modal_booking.py
```

**Your Booking Endpoint:**
```
https://techtomlet--keep-it-cut-booking-book.modal.run
```
