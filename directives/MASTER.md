# Keep It Cut Voice Agent - Master Directive

**Project Status:** Phase 1 - API Integration
**Last Updated:** 2025-12-10

---

## Quick Links

| Flow | Status | Priority |
|------|--------|----------|
| [Running Late](./running-late-flow.md) | Blocked | HIGHEST |
| [Book Appointment](./booking-flow.md) | In Progress | HIGH |
| [Lookup Appointment](./lookup-flow.md) | Ready | MEDIUM |
| [Cancel Appointment](./cancel-flow.md) | Blocked | MEDIUM |
| [Reschedule](./reschedule-flow.md) | Blocked | MEDIUM |
| [Caller ID Lookup](./caller-id-flow.md) | Ready | MEDIUM |
| [Cancel Membership](./membership-cancel.md) | Not Started | LOW |

---

## Overall Progress

```
API Discovery:      [████████████████████] 100%
OAuth2 Auth:        [████████████████████] 100%
Book Appointment:   [████████████████░░░░] 80% (WORKS! Testbed CDC limitation found)
Cancel Appointment: [░░░░░░░░░░░░░░░░░░░░] 0% (Not in Public API)
Running Late:       [░░░░░░░░░░░░░░░░░░░░] 0% (Not in Public API)
Retell AI Setup:    [░░░░░░░░░░░░░░░░░░░░] 0%
```

---

## Current Sprint

### Priority 1: Resolve API Limitations
The following features are NOT available in Meevo's Public API:
- Cancel appointment
- Update appointment status (running late)
- Reschedule appointment

**Options:**
1. Contact Meevo support to request access to internal API
2. Build custom middleware to handle these operations
3. Transfer calls requiring these actions to human staff

### Priority 2: Complete Booking Flow
Booking API works but test environment has no employee schedules set up.

### Priority 3: Set Up Retell AI Integration
Once APIs are stable, configure Retell AI custom tools.

---

## Blockers

1. **No Cancel/Update API:** Meevo Public API does not expose endpoints for canceling or updating appointments. This blocks:
   - Cancel appointment flow
   - Running late flow (23% of calls!)
   - Reschedule flow

2. **Test Environment Schedules:** All employees in test environment are marked as "Off" - no availability to test booking.

---

## API Discovery Results (2025-12-10)

### Working Endpoints
| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/clients` | GET | List clients |
| `/services` | GET | List services |
| `/employees` | GET | List employees |
| `/scan/openings` | POST | Find availability |
| `/book/service` | POST | Book appointment (form-urlencoded) |
| `/client` | POST | Create new client |
| `/cdc/entity/Appointment/changes` | GET | Read appointments (CDC) |
| `/cdc/entity/Client/changes` | GET | Read clients (CDC) |
| `/cdc/entity/Employee/changes` | GET | Read employees (CDC) |

### NOT Available (404 or not found)
- `/book/cancel` - Cancel appointment
- `/book/reschedule` - Reschedule
- `/appointment/status` - Update status
- `/appointment/{id}` - CRUD by ID
- Any DELETE or PATCH on appointments

---

## Credentials (Test Environment)

```
Auth URL: https://d18devmarketplace.meevodev.com/oauth2/token
API URL:  https://d18devpub.meevodev.com/publicapi/v1
Tenant:   4
Location: 5
```

---

## Recent Updates

- **2025-12-10:** Initial API discovery complete. Found that cancel/update endpoints don't exist in Public API.
- **2025-12-10:** Created directives folder structure for project tracking.
- **2025-12-10:** OAuth2 authentication confirmed working.
- **2025-12-10:** Booking test attempted - fails due to employee schedule conflicts (not API issue).

---

## Next Actions

1. [ ] Clarify with Keep It Cut / Meevo about cancel/update API access
2. [ ] Set up employee schedules in test environment OR get access to environment with schedules
3. [ ] Complete booking flow with working schedules
4. [ ] Design fallback for blocked features (transfer to human?)
5. [ ] Begin Retell AI tool configuration
