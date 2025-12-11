# Cancel Appointment Flow Directive

## Status
- [ ] Not Started
- [ ] In Progress
- [ ] Testing
- [ ] Complete
- [x] **BLOCKED**

**Last Updated:** 2025-12-10

---

## Critical Information

**This flow is BLOCKED because Meevo's Public API does not expose endpoints to cancel appointments.**

The API exploration confirmed no DELETE or cancel endpoints exist.

---

## Implementation Progress

| Component | Status | Notes |
|-----------|--------|-------|
| Caller ID Lookup | Ready | Can identify returning customer |
| Find Appointment | Ready | Can use CDC endpoint |
| Verify Appointment | Ready | Can show details to caller |
| Cancel Appointment | **BLOCKED** | No API endpoint exists |
| Retell AI Tool | Not Started | |

---

## Proposed Flow

```
1. Match incoming phone to database
   └── GET /clients (filter by phone)

2. Verify unique account with name
   └── "Can I confirm this is [First Name]?"

3. Find and verify appointment
   └── GET /cdc/entity/Appointment/changes
   └── "I see you have an appointment on [date] at [time] at our [location] location. Is this the one you'd like to cancel?"

4. Cancel appointment
   └── **BLOCKED - NO API ENDPOINT**

5. Confirm cancellation
   └── "Your appointment has been cancelled."
```

---

## Options to Resolve Blocker

Same as Running Late flow:
1. Contact Meevo for API access
2. Custom database + admin dashboard
3. Transfer to human staff
4. Notification system

---

## Business Rules

- Cancellation policy: "If you need to cancel please let us know at least 4 hours in advance."
- May need to collect cancellation reason

---

## Next Steps

1. [ ] Clarify with Keep It Cut/Meevo about cancel API
2. [ ] Design fallback if API not available
3. [ ] Implement solution
