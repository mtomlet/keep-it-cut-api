# Running Late Flow Directive

## Status
- [ ] Not Started
- [ ] In Progress
- [ ] Testing
- [ ] Complete
- [x] **BLOCKED**

**Last Updated:** 2025-12-10
**Priority:** HIGHEST (23% of all calls)

---

## Critical Information

**This flow is BLOCKED because Meevo's Public API does not expose endpoints to update appointment status.**

The API exploration on 2025-12-10 confirmed:
- No `/book/cancel` endpoint
- No `/appointment/status` endpoint
- No PATCH or PUT on appointments
- No `/book/late` or `/book/runninglate` endpoints

---

## Implementation Progress

| Component | Status | Notes |
|-----------|--------|-------|
| Caller ID Lookup | Ready | Can use `/clients` to identify caller |
| Find Today's Appointment | Ready | Can use CDC endpoint |
| Mark Running Late | **BLOCKED** | No API endpoint exists |
| Retell AI Tool | Not Started | Depends on API |

---

## Target Performance

This flow must complete in **~10 seconds** total:
1. Answer call
2. Identify caller by phone
3. Auto-detect today's appointment
4. Mark as running late
5. Confirm to caller
6. End call

---

## Proposed Flow

```
Caller: "I'm running late"

1. Lookup caller by phone number
   └── GET /clients?TenantId=4&LocationId=5
   └── Filter by phone locally

2. Find today's appointment
   └── GET /cdc/entity/Appointment/changes?tenantid=4&locationid=5&StartDate=today

3. Mark appointment as running late
   └── **BLOCKED - NO API ENDPOINT**

4. Confirm to caller
   └── "Got it, I've let the team know you're running late."
```

---

## Options to Resolve Blocker

### Option A: Contact Meevo
Request access to internal API or a specific endpoint for updating appointment status.

### Option B: Custom Database
- Store "running late" status in our own database
- Display notifications in a simple admin dashboard
- Staff manually updates Meevo

### Option C: Transfer to Human
- Voice agent acknowledges the call
- Transfers to staff to update manually
- Defeats the purpose of automation

### Option D: Email/SMS Notification
- Voice agent sends notification to store
- Staff manually updates in Meevo
- Provides partial automation

---

## Business Rules

From client requirements:
- If caller will arrive **less than 5 minutes late**:
  > "I will let the team member know you are running late. Just as a heads up, if you are more than 5 minutes late the team member will determine if they have enough time to still serve you or if they will need to reschedule you."

- If caller will arrive **more than 5 minutes late**:
  > "Let me connect you with a team member to see if they will have enough time to still serve you or if they will need to reschedule you."

---

## Next Steps

1. [ ] **Clarify with Keep It Cut:** How do they currently handle running late in Meevo?
2. [ ] Contact Meevo support about update API
3. [ ] Design fallback solution if API not available
4. [ ] Implement chosen solution

---

## Notes

This is the HIGHEST PRIORITY flow because:
- 23% of all calls are "I'm running late"
- Current process wastes stylist time
- Target: 10 seconds per call
