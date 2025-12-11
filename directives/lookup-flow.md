# Lookup Appointment Flow Directive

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
| Caller ID Lookup | Ready | GET /clients |
| Find Appointments | Ready | CDC endpoint |
| Cross-Location Query | Ready | Query each location |
| Format Response | Not Started | |
| Retell AI Tool | Not Started | |

---

## API Details

### Get Appointments by Client

Since there's no direct "get appointments by client" endpoint, we use CDC:

```
GET /publicapi/v1/cdc/entity/Appointment/changes
?tenantid=4
&locationid=5
&StartDate=2020-01-01
&PageNumber=0
&ItemsPerPage=100
```

Then filter locally by ClientId.

### Cross-Location Challenge

Meevo is location-siloed. To find appointments across all 12 locations:
1. Query each location's CDC endpoint
2. Aggregate results
3. Filter by client

**Alternative:** Custom database that syncs every 5 minutes (mentioned in requirements)

---

## Proposed Flow

```
1. Match incoming phone to database
   └── GET /clients (filter by phone)

2. Verify unique account with name
   └── "Can I confirm this is [First Name]?"

3. Find upcoming appointments
   └── Query CDC for each location (or custom DB)
   └── Filter by client ID
   └── Sort by date

4. Share appointment details
   └── "You have an appointment on [date] at [time] at our [location] location with [stylist]."
```

---

## Response Format

Tell caller:
- Date and time
- Location name and address
- Stylist name (if applicable)
- Service type

---

## Next Steps

1. [ ] Implement cross-location query logic
2. [ ] Format response for voice
3. [ ] Configure Retell AI tool
