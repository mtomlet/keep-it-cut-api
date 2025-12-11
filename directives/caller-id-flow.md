# Caller ID Lookup Flow Directive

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
| Get Clients List | Done | GET /clients |
| Filter by Phone | Ready | Local filtering |
| Return Client Info | Ready | |
| Retell AI Tool | Not Started | |

---

## API Details

### Get All Clients
```
GET /publicapi/v1/clients?TenantId=4&LocationId=5
```

Response includes:
- `clientId`
- `firstName`
- `lastName`
- `emailAddress`
- `primaryPhoneNumber`

### Filter by Phone

The API doesn't support phone filter directly, so we:
1. Get all clients (paginated if needed)
2. Filter locally by `primaryPhoneNumber`

---

## Response Format

For Retell AI, return:
```json
{
  "is_existing": true,
  "client_id": "uuid",
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "phone": "5551234567"
}
```

If not found:
```json
{
  "is_existing": false,
  "message": "New customer"
}
```

---

## Usage

Called automatically at start of every call to:
- Personalize greeting ("Hi John!")
- Pre-populate client info for booking
- Speed up appointment lookup

---

## Cross-Location Consideration

Client may exist at a different location. Should query all locations or use custom database for unified client lookup.

---

## Next Steps

1. [ ] Implement phone number matching (handle formats: +1, with/without dashes)
2. [ ] Handle cross-location client lookup
3. [ ] Configure Retell AI tool
