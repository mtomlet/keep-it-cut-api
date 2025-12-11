# Booking Flow Directive

## Status
- [ ] Not Started
- [x] In Progress
- [ ] Testing
- [ ] Complete

**Last Updated:** 2025-12-10

---

## Implementation Progress

| Component | Status | Notes |
|-----------|--------|-------|
| OAuth2 Authentication | Done | Token caching with 5-min buffer |
| Get Services | Done | `GET /services` |
| Get Employees | Done | `GET /employees` |
| Get Clients | Done | `GET /clients` |
| Scan Openings | Done | `POST /scan/openings` |
| Book Appointment | Partial | API works, but no employee schedules in test env |
| Create Client | Untested | `POST /client` exists |
| Retell AI Tool | Not Started | |

---

## API Details

### Scan for Availability
```
POST /publicapi/v1/scan/openings?TenantId=4&LocationId=5
Content-Type: application/json

{
  "LocationId": 5,
  "TenantId": 4,
  "StartDate": "2025-12-11T00:00:00",
  "EndDate": "2025-12-17T23:59:59",
  "ScanServices": [{ "ServiceId": "service-uuid" }],
  "MaxOpeningsPerDay": 10
}
```

### Book Appointment
```
POST /publicapi/v1/book/service?TenantId=4&LocationId=5
Content-Type: application/x-www-form-urlencoded

ServiceId=uuid&StartTime=2025-12-11T10:00:00-07:00&ClientId=uuid&EmployeeId=uuid
```

**Required Fields:**
- `ServiceId` - UUID of the service
- `StartTime` - ISO datetime with timezone
- `ClientId` OR `ClientGender` - Client identifier
- `EmployeeId` OR `ResourceId` - Who performs the service

### Create Client
```
POST /publicapi/v1/client?TenantId=4&LocationId=5
Content-Type: application/json

{
  "FirstName": "John",
  "LastName": "Doe",
  "Email": "john@example.com",
  "MobilePhone": "5551234567"
}
```

---

## Known Issues

1. **Test Environment:** All employees marked as "Off" - no availability
2. **Service Mapping:** Need to map Keep It Cut services to Meevo service IDs
3. **Employee-Service Match:** Employees must be configured to perform specific services

---

## Data Collection Requirements

For new clients, collect:
- First name
- Last name
- Email (unique identifier)
- Phone number
- Date of birth (MM-DD-YYYY format)
- "How did you hear about us?" (optional)

---

## Booking Flow Logic

```
1. Caller ID lookup (is this a returning customer?)
   ├── Returning: Get client info from /clients
   └── New: Will need to collect info and POST /client

2. What service?
   └── Map to Meevo ServiceId

3. Book by time or by stylist?
   ├── By time: Scan openings without employee filter
   └── By stylist: Scan openings with specific EmployeeId

4. Offer available slots

5. Collect client info (if new)

6. POST /book/service

7. Confirm booking details
   └── "If you need to cancel please let us know at least 4 hours in advance."
```

---

## Files

- `/api/test-booking-clean.js` - Test script for booking
- `/api/test-booking-dashboard.js` - Full dashboard verification
- `/meevo_test_data/test-real-booking.js` - Reference implementation

---

## Next Steps

1. [ ] Get test environment with active employee schedules
2. [ ] Test full booking flow end-to-end
3. [ ] Implement client creation
4. [ ] Configure Retell AI booking tool
