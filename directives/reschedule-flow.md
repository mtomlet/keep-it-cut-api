# Reschedule Appointment Flow Directive

## Status
- [ ] Not Started
- [ ] In Progress
- [ ] Testing
- [ ] Complete
- [x] **BLOCKED**

**Last Updated:** 2025-12-10

---

## Critical Information

**This flow is BLOCKED because it requires cancel functionality which is not available in Meevo's Public API.**

Reschedule = Cancel old + Book new

---

## Implementation Progress

| Component | Status | Notes |
|-----------|--------|-------|
| Caller ID Lookup | Ready | |
| Find Current Appointment | Ready | |
| Verify Current Appointment | Ready | |
| Cancel Current Appointment | **BLOCKED** | No cancel API |
| Book New Appointment | Partial | API works |
| Retell AI Tool | Not Started | |

---

## Proposed Flow

```
1. Match incoming phone to database

2. Verify unique account with name

3. Find and verify current appointment details
   └── "I see you have an appointment on [date] at [time]. Is this the one you'd like to reschedule?"

4. Cancel current appointment
   └── **BLOCKED**

5. Book new appointment using booking flow
   └── Follow standard booking process

6. Confirm both actions
   └── "I've rescheduled your appointment from [old time] to [new time]."
```

---

## Alternative Approach

If cancel API becomes available:
- Could potentially use UPDATE instead of DELETE+CREATE
- Would need to check if Meevo supports modifying appointment datetime

---

## Next Steps

1. [ ] Resolve cancel blocker first
2. [ ] Implement reschedule as cancel + book
