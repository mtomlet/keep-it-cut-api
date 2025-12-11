# Meevo API Discovery Results

**Last Updated:** 2025-12-10
**Environment:** Test (d18devpub.meevodev.com)

---

## Working Endpoints

### Authentication
```
POST https://d18devmarketplace.meevodev.com/oauth2/token
Body: { "client_id": "...", "client_secret": "..." }
Response: { "access_token": "...", "expires_in": 3600 }
```

### Client Management
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/clients` | GET | List all clients at location |
| `/client` | POST | Create new client |

### Services & Employees
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/services` | GET | List all services at location |
| `/employees` | GET | List all employees at location |

### Booking
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/scan/openings` | POST | Find available appointment slots |
| `/book/service` | POST | Book an appointment (**form-urlencoded!**) |

### CDC (Change Data Capture)
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/cdc/entity/Appointment/changes` | GET | Read appointments |
| `/cdc/entity/Client/changes` | GET | Read clients |
| `/cdc/entity/Employee/changes` | GET | Read employees |
| `/cdc/entity/EmployeeSchedule/changes` | GET | Read employee schedules |

---

## NOT Available in Public API

These endpoints were tested and returned 404:

### Appointment Management
- `/appointments` - GET
- `/appointment/{id}` - GET, PUT, PATCH, DELETE
- `/book/appointment` - all methods
- `/book/cancel` - POST
- `/book/reschedule` - POST
- `/cancel/appointment` - POST

### Status Updates
- `/appointment/status` - all methods
- `/appointment/checkin` - POST
- `/appointment/checkout` - POST
- `/appointment/noshow` - POST
- `/appointment/confirm` - POST
- `/book/late` - POST
- `/book/runninglate` - POST

### Documentation
- `/swagger` - 404
- `/swagger.json` - 404
- `/api-docs` - 404
- `/openapi.json` - 404

---

## Book Service Details

**IMPORTANT:** Booking uses `application/x-www-form-urlencoded`, NOT JSON!

```
POST /publicapi/v1/book/service?TenantId=4&LocationId=5
Content-Type: application/x-www-form-urlencoded

ServiceId=uuid&StartTime=2025-12-11T10:00:00-07:00&ClientId=uuid&EmployeeId=uuid
```

### Required Fields (from validation error)
- `ServiceId` - Cannot be empty
- `StartTime` - Cannot be empty
- `ClientId` OR `ClientGender` - One required
- `EmployeeId` OR `ResourceId` - One required

---

## Scan Openings Details

```
POST /publicapi/v1/scan/openings?TenantId=4&LocationId=5
Content-Type: application/json

{
  "LocationId": 5,
  "TenantId": 4,
  "StartDate": "2025-12-11T00:00:00",
  "EndDate": "2025-12-17T23:59:59",
  "ScanServices": [
    { "ServiceId": "service-uuid" }
  ],
  "MaxOpeningsPerDay": 10
}
```

Returns array of available time slots with employee info.

---

## Response Field Names

Meevo uses camelCase for most fields:

**Clients:**
- `clientId`, `firstName`, `lastName`, `emailAddress`, `primaryPhoneNumber`

**Services:**
- `serviceId`, `displayName`, `shortDesc`

**Employees:**
- `id`, `firstName`, `lastName`, `employeeCategories`

---

## Query Parameters

All endpoints require:
- `TenantId` (4 for test)
- `LocationId` (5 for test)

CDC endpoints use lowercase: `tenantid`, `locationid`

---

## Error Response Format

```json
{
  "tenantId": 4,
  "locationId": 5,
  "referenceId": "uuid",
  "error": {
    "errorCode": "Exception",
    "message": "Error description"
  }
}
```

---

## Test Scripts

- `/api/explore-meevo-api.js` - General endpoint discovery
- `/api/explore-book-endpoints.js` - Deep dive on /book/* endpoints
- `/api/test-booking-clean.js` - Test booking flow
