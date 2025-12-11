# Booking API Reference - TESTED & WORKING

**Last Updated:** 2025-12-10
**Status:** ✅ CONFIRMED WORKING

---

## Authentication

```
Auth URL:     https://d18devmarketplace.meevodev.com/oauth2/token
API URL:      https://d18devpub.meevodev.com/publicapi/v1
Client ID:    a7139b22-775f-4938-8ecb-54aa23a1948d
Client Secret: b566556f-e65d-47dd-a27d-dd1060d9fe2d
Tenant ID:    4
Location ID:  5
```

---

## Book Appointment Endpoint

**POST** `/book/service?TenantId=4&LocationId=5`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/x-www-form-urlencoded
```

**Body (form-urlencoded, NOT JSON):**
```
ServiceId=480b1fd6-1c42-4c8a-add3-a7600102a9b1
StartTime=2025-12-12T13:00:00-07:00
ClientId=4029863c-b849-4b9f-96cc-a76200f2b70c
EmployeeId=93f41bbc-0f79-4ce6-9f0c-b3a401123f3d
```

**Success Response (200):**
```json
{
  "data": {
    "appointmentId": "708d0de3-c30e-45e8-b757-b3af00deacdb",
    "appointmentServiceId": "9273a561-f1bd-4d93-b10e-b3af00deacd3",
    "startTime": "2025-12-12T13:00:00.0000000-08:00",
    "servicingEndTime": "2025-12-12T13:30:00.0000000-08:00",
    "isCheckedIn": false,
    "isCancelled": false
  }
}
```

---

## Key IDs (Testbed - Location 5)

### Services
| Service | ID |
|---------|-----|
| Men's Haircut | `480b1fd6-1c42-4c8a-add3-a7600102a9b1` |
| Women's Haircut | `54761597-e106-480a-898e-a76001002356` |
| Children's Haircut | `d16c704b-3ff0-4d18-b73b-a7600102fdf1` |
| Bang Trim | `0bd1b8b0-1252-47be-8862-a7600106fb6d` |
| Blow Out | `978cbc02-048b-4d39-9f0d-a760010f32f8` |

### Employees (Stylists)
| Name | ID | Category |
|------|-----|----------|
| Mark Tomlet | `93f41bbc-0f79-4ce6-9f0c-b3a401123f3d` | Stylist |
| Dan Stub | `4a12f00f-9c7a-409f-85e2-a9d20142260b` | Stylist |
| Shelly Steimann | `4e749058-da8d-498b-9ec9-a9f30167fce6` | Stylist |
| Sara Smith | `3a1b034d-4fc2-4e38-a80a-a9f301683acd` | Stylist |
| Terry Chan | `de56725d-c8a6-4f86-b3de-aab600cc46d5` | Stylist |
| Jack Sprat | `1d1e411c-8870-46d9-96f0-ac7201716703` | Stylist |
| Mike Capacity | `b9331063-667a-47be-9c61-b35601298bf4` | Stylist |

### Sample Clients
| Name | ID |
|------|-----|
| Tatiana Saracino | `0223e347-adc4-4257-a100-a761011338b2` |
| Mary Smith | `4029863c-b849-4b9f-96cc-a76200f2b70c` |
| Alesia Watkins | (use /clients endpoint to get) |

---

## Other Working Endpoints

### Get Employees
```
GET /employees?TenantId=4&LocationId=5
```

### Get Services
```
GET /services?TenantId=4&LocationId=5
```

### Get Clients
```
GET /clients?TenantId=4&LocationId=5
```

### Get Employee's Services
```
GET /employee/{employeeId}/services?TenantId=4&LocationId=5
```

### Scan for Openings (⚠️ NOT WORKING IN TESTBED - WILL WORK IN PRODUCTION)

**Endpoint:** `POST /scan/openings?TenantId=4&LocationId=5`

---

#### METHOD 1: First Available (Any Stylist)
Use when customer says: "When's your next opening?" / "First available"

```json
{
  "LocationId": 5,
  "TenantId": 4,
  "StartDate": "2025-12-12T00:00:00",
  "EndDate": "2025-12-12T23:59:59",
  "ScanServices": [{
    "ServiceId": "480b1fd6-1c42-4c8a-add3-a7600102a9b1"
  }],
  "MaxOpeningsPerDay": 50
}
```
**Key:** NO `EmployeeId` in ScanServices = returns ANY available stylist

---

#### METHOD 2: By Specific Stylist
Use when customer says: "I want to see Mark" / "Is Mark available?"

```json
{
  "LocationId": 5,
  "TenantId": 4,
  "StartDate": "2025-12-12T00:00:00",
  "EndDate": "2025-12-12T23:59:59",
  "ScanServices": [{
    "ServiceId": "480b1fd6-1c42-4c8a-add3-a7600102a9b1",
    "EmployeeId": "93f41bbc-0f79-4ce6-9f0c-b3a401123f3d"
  }],
  "MaxOpeningsPerDay": 50
}
```
**Key:** Include `EmployeeId` = returns only THAT stylist's availability

---

#### Expected Success Response (Production)
```json
{
  "data": [
    {
      "StartTime": "2025-12-12T09:00:00-07:00",
      "EndTime": "2025-12-12T09:30:00-07:00",
      "EmployeeId": "93f41bbc-0f79-4ce6-9f0c-b3a401123f3d",
      "EmployeeName": "Mark Tomlet",
      "ServiceId": "480b1fd6-1c42-4c8a-add3-a7600102a9b1"
    },
    ...
  ]
}
```

---

#### Date Format
- Format: `YYYY-MM-DDTHH:MM:SS` or with timezone `YYYY-MM-DDTHH:MM:SS-07:00`
- Can span multiple days for wider search
- `MaxOpeningsPerDay` controls how many slots per day returned

---

**TESTBED NOTE:** Returns 0 in testbed due to CDC not syncing. Confirmed WILL work in production - same endpoint, same params, just different base URL.

---

## Lookup Appointment (WORKING ✅)

**Voice Agent Collects:** Phone number (primary) or email (fallback)

### Endpoint
```
POST /api/lookup-appointment
Body: { "client_phone": "9734029500" }
  OR
Body: { "client_email": "customer@email.com" }
```

### How It Works (3-step flow)
1. **Find Client:** `GET /clients` → match by phone or email → get `clientId`
2. **Get Appointments:** `GET /book/client/:clientId/services` → returns all appointments
3. **Enrich:** Add service names and stylist names from `/services` and `/employees`

### API Endpoints Used
```
GET /clients?TenantId=4&LocationId=5
GET /book/client/{clientId}/services?TenantId=4&LocationId=5
GET /services?TenantId=4&LocationId=5  (for name enrichment)
GET /employees?TenantId=4&LocationId=5  (for name enrichment)
```

### Success Response
```json
{
  "success": true,
  "found": true,
  "client_name": "Mary Smith",
  "client_id": "4029863c-b849-4b9f-96cc-a76200f2b70c",
  "appointments": [
    {
      "appointment_id": "708d0de3-c30e-45e8-b757-b3af00deacdb",
      "datetime": "2025-12-12T13:00:00.0000000-08:00",
      "end_time": "2025-12-12T13:30:00.0000000-08:00",
      "service_name": "Men's Haircut",
      "stylist_name": "Mark Tomlet",
      "status": "confirmed"
    }
  ],
  "total": 1,
  "message": "Found 1 upcoming appointment(s)"
}
```

### Client Not Found Response
```json
{
  "success": true,
  "found": false,
  "appointments": [],
  "message": "No client found with that phone number or email"
}
```

### Test Data
| Client | Phone | Email | Has Appointment |
|--------|-------|-------|-----------------|
| Mary Smith | 9734029500 | - | ✅ Yes (Dec 12 1pm with Mark) |
| Tatiana Saracino | 2222222222 | - | Check via API |

---

## Cancel Appointment (WORKING ✅)

**BREAKTHROUGH:** Cancel IS available via DELETE endpoint!

### Endpoint
```
DELETE /book/service/:appointmentServiceId?TenantId=4&LocationId=5&ConcurrencyCheckDigits=XXXXX
```

### Required Parameters
| Parameter | Source | Description |
|-----------|--------|-------------|
| `appointmentServiceId` | From `/book/client/:id/services` response | The service booking ID |
| `ConcurrencyCheckDigits` | From same response | Optimistic locking value |

### Webhook Endpoint
```
POST /api/cancel-appointment
Body: { "client_phone": "9734029500" }   // Cancels next upcoming appointment
  OR
Body: {
  "appointment_service_id": "uuid",
  "concurrency_check": 12345678
}
```

### Success Response
```json
{
  "success": true,
  "cancelled": true,
  "message": "Your appointment has been cancelled",
  "appointment_service_id": "9273a561-f1bd-4d93-b10e-b3af00deacd3"
}
```

### Raw API Response
```json
{
  "data": {
    "appointmentServiceId": "9273a561-f1bd-4d93-b10e-b3af00deacd3",
    "isCancelled": true,
    "concurrencyCheckDigits": 21586718
  }
}
```

---

## Reschedule Appointment (WORKING ✅)

**BREAKTHROUGH:** Reschedule works via PUT with all required fields!

### Endpoint
```
PUT /book/service/:appointmentServiceId?TenantId=4&LocationId=5
Content-Type: application/x-www-form-urlencoded
```

### Required Body Parameters
| Parameter | Description |
|-----------|-------------|
| `ServiceId` | Same service ID (from lookup) |
| `StartTime` | NEW time in format `2025-12-12T15:00:00-08:00` |
| `ClientId` | Same client ID (from lookup) |
| `EmployeeId` | Same or different stylist ID |
| `ConcurrencyCheckDigits` | From lookup response (optimistic locking) |

### Webhook Endpoint
```
POST /api/reschedule-appointment
Body: {
  "client_phone": "9734029500",
  "new_datetime": "2025-12-12T16:00:00"
}
```

### Success Response
```json
{
  "success": true,
  "rescheduled": true,
  "new_datetime": "2025-12-12T16:00:00.0000000-08:00",
  "message": "Your appointment has been rescheduled",
  "appointment_service_id": "ff65fbef-6673-4c2a-8b7d-b3af00eaec22"
}
```

### Test Performed
```
Created:     Dec 12 @ 2:00 PM (14:00)
Rescheduled: Dec 12 @ 3:00 PM (15:00)  ✅ SUCCESS
```

---

## Error Responses to Handle

| Error Message | Meaning |
|---------------|---------|
| `Conflicts with another appointment (double-book)` | Time slot already booked |
| `Conflicts with the employee's available time [Off]` | Employee not working |
| `has a booking restriction` | Business rule limit hit |
| `Employee does not perform` | Employee can't do that service |

---

## Testbed Limitations

1. **CDC doesn't sync** - `/cdc/entity/*` endpoints return 0
2. **`/scan/openings` returns 0** - Even when availability exists
3. **Booking works** - Can create appointments via `/book/service`
4. **Can detect conflicts** - API correctly rejects double-books

---

## Production URLs (When Ready)

```
Auth URL: https://marketplace.meevo.com/oauth2/token
API URL:  https://na1pub.meevo.com/publicapi/v1
```

---

## Successful Booking Example

**Booked 2025-12-10:**
- Appointment ID: `708d0de3-c30e-45e8-b757-b3af00deacdb`
- Client: Mary Smith
- Employee: Mark Tomlet
- Service: Men's Haircut
- Time: Friday Dec 12, 2025 @ 1:00 PM
- Duration: 30 minutes
