# Quick Reference Guide

## Essential Info at a Glance

### Client
- **Name:** Jacob Meltzer
- **Company:** Keep It Cut Barbershop
- **Locations:** 12 (Phoenix area)
- **Budget:** $4,500 - $6,000 + $1,500 transfer fee
- **Go-Live Target:** January 5, 2025

### Key Numbers
- **Call Volume:** ~300/month across all locations (~25/month per location)
- **Running Late Calls:** 23% (highest priority to automate)
- **Target Speed:** 10 seconds for "running late" calls
- **ROI:** Saves $70,000/year per location (no receptionist needed)

### Critical APIs Needed
1. ✅ Caller ID lookup
2. ❓ Find available times (confirm: week-at-a-glance in one call?)
3. ✅ Book appointment
4. ✅ Cancel appointment
5. ✅ Mark "running late"
6. ✅ Look up appointment (cross-location via custom DB)

### Call Types to Handle (Priority Order)
1. **"I'm running late"** (23% of calls) - HIGHEST PRIORITY
2. **Book appointment** (new client)
3. **Book appointment** (returning client)
4. **Reschedule appointment**
5. **Cancel appointment**
6. **"When is my appointment?"** (lookup)
7. **Transfer to human** (stuck/complex)

### Required Data Collection
- First name ✓
- Last name ✓
- Email ✓ (unique identifier)
- Phone number ✓

### Tech Stack
- **POS:** Mevo (open API)
- **Custom DB:** Syncs every 5 minutes, handles cross-location
- **Voice Platform:** Retail AI (client-hosted)
- **Payment:** In-person only (no payment over phone)

### Open Questions
- [ ] Can availability API return full week in one call?
- [ ] How is caller ID passed to agent (webhook config)?
- [ ] Exact running-late API endpoint?
- [ ] Per-number routing capability in Retail AI?

### Success Metrics
- Handle 80%+ of calls without transfer
- Running late calls under 15 seconds
- 95%+ booking accuracy
- Less than 5% customer complaints
- Under $200/month total cost

### Timeline Milestones
- **Nov 18:** Paperwork signed
- **Nov 22:** Technical kickoff with dev team
- **Dec 20:** Development complete
- **Dec 27:** Testing complete
- **Jan 5:** Pilot launch (1 location)
- **Feb 5:** 30-day evaluation
- **Feb-Mar:** Rollout to 11 more locations

### Services Offered
- Standard haircut
- Skin fade
- Add-ons: wash, grooming

### Out of Scope (Transfer to Human)
- Lost & found
- Complaints
- Employment questions
- Product sales questions
- Anything the agent can't understand after 2 tries

---

## Project File Structure

```
Keep It Cut Barbershop Voice Agent/
├── README.md                    # Project overview
├── requirements.md              # Detailed requirements
├── api-integration.md           # API specs and endpoints
├── call-flows.md               # Conversation scripts and flows
├── technical-notes.md          # Technical considerations
├── meeting-summary.md          # Nov 14 meeting notes
├── next-steps.md               # Action plan and timeline
└── QUICK-REFERENCE.md          # This file
```

---

## Key Contacts

**Client Side:**
- Jacob Meltzer (Decision maker)
- Business Partner (Approved)
- Dev Team (API integration support)

**Mark's Side:**
- Mark Tomlet (Developer)
- Dev Team (Implementation)

---

## Critical Reminders

⚠️ **NO DEPLOYMENT DURING HOLIDAYS** (Dec 25 - Jan 1)
⚠️ **Email is unique identifier** - must capture accurately
⚠️ **23% of calls are "running late"** - optimize this flow
⚠️ **Client wants in-house hosting** - enterprise transfer required
⚠️ **Custom DB needed for cross-location** - Mevo is location-siloed
⚠️ **Always offer transfer option** - not trying to fool anyone

---

## Next Immediate Actions

**Mark:**
- [ ] Send proposal Monday
- [ ] Schedule dev team technical call
- [ ] Confirm week-at-a-glance API capability

**Jacob:**
- [ ] Sign paperwork by end of Monday
- [ ] Get exact call volume data
- [ ] Prepare FAQ knowledge base
- [ ] Coordinate dev team availability

---

## Quote to Remember

> "If it's not going to function well, we'd rather have people just have the current experience than a bad experience." - Jacob

This captures the client's quality-first approach. Don't rush, get it right.
