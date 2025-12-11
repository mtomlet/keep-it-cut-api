# Meeting Summary - November 14, 2024

## Attendees
- **Jacob Meltzer** - Co-founder, Keep It Cut
- **Mark Tomlet** - Voice Agent Developer

## Business Overview

### Company Background
- **Business:** Keep It Cut - Men's hair salon chain
- **Locations:** 12 across Phoenix area
- **Business Model:** Membership-based ($40/month unlimited haircuts vs $26 single)
- **Founded:** ~12 years ago by two non-hairstylist friends (pricing analyst + HR)
- **Unique Approach:** Value-priced model, no receptionists to keep costs low
- **Tech Stack:** Built custom booking platform on Mevo POS API over last 2 years

### Current Pain Points
1. **No receptionists** - Stylists answer phones while serving customers
2. **Interrupted service** - Phone calls take stylists away from clients
3. **Poor customer experience** - New clients told "book online only" when they want to call
4. **Lost business** - Potential clients who won't book online just don't book at all
5. **Call volume:** Most recent analysis shows:
   - **23% of calls:** "I'm running late" (could be handled in 10 seconds)
   - Mix of bookings, reschedules, cancellations, questions

### Technical Environment
- **POS System:** Mevo (international, open API)
- **Custom Database:** Built by internal dev team, syncs every 5 minutes with Mevo
- **Why custom DB:** Mevo is location-siloed, needed cross-location functionality
- **Dev Team:** Experienced with all API endpoints and logic from building online booking
- **AI Capabilities:** Already using Claude AI for analytics on call transcripts and database queries

---

## Project Requirements Summary

### Core Functionality Needed
1. **Book appointments** (new and returning clients)
2. **"Running late" notifications** (highest priority - 23% of calls)
3. **Reschedule appointments**
4. **Cancel appointments**
5. **Look up appointments** (across all locations)
6. **Transfer to human** when stuck or complex requests

### Must-Have Features
- Caller ID recognition for returning clients
- Cross-location appointment lookup
- Collect: first name, last name, email (unique ID), phone
- Service selection: haircut, skin fade, add-ons
- Stylist preference option (first available vs. specific person)
- Fast processing for "running late" (goal: 10 seconds total)

### Nice-to-Have (Future)
- Spanish language support
- Bilingual stylist filtering

---

## Technical Constraints & Considerations

### Multi-Location Architecture
- Each location has unique phone number
- 2-15 stylists per location
- API uses "scan for openings" - returns available slots (not per-stylist queries)
- **Key unknown:** Can availability API return full week, or day-by-day only?

### Database Structure
- **Mevo POS:** Location-specific data, handles post-booking SMS/email confirmations
- **Custom DB:** Cross-location queries (appointment history, preferences)
- **Sync lag:** 5-minute sync between Mevo and custom DB (potential edge case)

### Call Routing Decision
**Discussed:** One agent for all locations vs. separate agents per location

**Jacob's initial thought:** One agent that routes based on inbound number

**Mark's recommendation:** Separate agent instances per location (cloned from master) for easier troubleshooting and management

**Resolution:** Can be solved either way depending on technical implementation

---

## Business Terms

### Budget
- **Comfortable range:** $6,000
- **Expected actual:** $4,500 - $5,000
- **Setup fee:** $1,500 (one-time, for enterprise transfer to client's Retail AI account)

### Hosting Preference
- **Client wants:** In-house hosting in their own Retail AI account
- **Reason:** Control and ownership, can hire someone else if needed
- **Implication:** Requires enterprise transfer setup

### Timeline
- **Paperwork:** Early next week (after babysitting weekend)
- **Development:** Build mostly before Christmas
- **Go-Live:** After New Year's (January 5, 2025 target)
- **Reason for delay:** Holiday rush at shops (day before Thanksgiving = busiest day)
- **Pilot duration:** 30 days minimum
- **Evaluation:** First 3 days = critical, first week = good indicator, 30 days = full decision

### Rollout Strategy
- **Phase 1:** Single location pilot
- **Phase 2:** If successful, gradual rollout to remaining 11 locations
- **Client approach:** "Slow to roll" - quality over speed
- **Philosophy:** Better to keep current system than roll out bad experience

---

## Customer Experience Philosophy

### Transparency
- **Client is comfortable** with agent identifying as AI
- Possible opening: "Hi, I'm your AI assistant..."
- **Goal:** Not to trick people, but to provide convenience
- **Transfer option:** Always available for complex situations or stuck clients

### Transfer Criteria
- After 2 failed attempts to understand
- When request is out of scope (lost items, complaints, etc.)
- System errors or API failures
- Client preference (some people just want a human)

### Success Metric
- **Not about:** 100% automation
- **About:** Handling high-volume simple calls (especially "running late")
- **Example:** If only 10% of calls need human transfer, that's a win (reducing 300 calls to 30)

---

## Key Stakeholder Info

### Decision Makers
- **Jacob Meltzer:** Primary contact, co-founder
- **Business Partner:** Already discussed and approved
- **Other stakeholders:** Consulted and on board
- **Status:** Ready to move forward, no additional approvals needed

### Internal Resources
- **Dev team:** Available for technical integration support
- **Knowledge:** Familiar with all API logic from building online booking
- **Next step:** Technical call with dev team to get:
  - Exact API endpoints
  - Credentials for integration
  - Custom database schema
  - Webhook setup for caller ID

---

## Action Items

### For Mark (Developer)
- [ ] Send proposal, invoice, and contract by Monday
- [ ] Confirm delivery date (Jan 5, 2025 or nearby)
- [ ] Schedule technical call with Jacob's dev team
- [ ] Confirm specific API capabilities (week-at-a-glance availability)
- [ ] Get exact call volume numbers per shop from Jacob
- [ ] Clarify per-number routing capabilities in Retail AI

### For Jacob (Client)
- [ ] Review and sign paperwork by end of Monday
- [ ] Provide exact daily/weekly call volume data
- [ ] Prepare basic FAQ knowledge base before pilot
- [ ] Schedule technical meeting with dev team
- [ ] Confirm with devs:
  - API supports next-week availability view
  - Per-number routing feasibility
  - Cross-location lookup capability
  - Running-late API endpoint
  - Caller ID webhook integration

---

## Risks & Mitigations

### Identified Risks
1. **AI unpredictability:** May work 98% of time, but occasional hiccups
   - **Mitigation:** Thorough testing, gradual rollout, always offer human transfer

2. **Email capture over voice:** Difficult to get accurate emails via voice
   - **Mitigation:** Phonetic spelling, read-back confirmation, common domain auto-complete

3. **Database sync lag:** 5-minute delay could cause confusion
   - **Mitigation:** Agent acknowledges potential delay, offers transfer if issue persists

4. **Holiday timing:** Don't want to deploy during busy period
   - **Mitigation:** Build before Christmas, deploy after New Year's

5. **Cost overruns:** Potential for runaway call costs if abused
   - **Mitigation:** Rate limiting, concurrent call caps, cost alerts

### Client Risk Tolerance
- **Comfortable with:** AI sounding robotic occasionally
- **Not comfortable with:** Incorrect bookings, poor customer experience
- **Philosophy:** Will keep current system if AI doesn't meet quality bar

---

## Quotes & Notable Moments

> "23% of our calls are just people saying they're running late. We could handle that in 10 seconds." - Jacob

> "Our receptionist at every store is an extra $70,000 per store." - Jacob (explaining the business case)

> "I'd rather have people just have the current experience than a bad experience." - Jacob (on quality standards)

> "I kind of wanted to do it myself just for the intellectual challenge... then I was like, this is going to take me a lot more time than I have." - Jacob (on attempting to build it himself)

> "You just don't know that until you've experienced it." - Jacob (on complexity and hidden details)

> "It's 60-70% testing. The building is quicker. It's the testing that ensures quality." - Mark (on development process)

---

## Next Steps

1. **Immediate (This Week):**
   - Mark sends proposal/contract Monday
   - Jacob signs by end of Monday
   - Gets into this week's onboarding queue

2. **Next Week:**
   - Technical kickoff call with dev team
   - Get API documentation and credentials
   - Finalize technical architecture decisions

3. **Development Phase (Nov-Dec):**
   - Build agent with all core functionality
   - Internal testing (Mark's team)
   - Client testing (Jacob's team)
   - Refinement based on feedback

4. **Deployment Phase (Jan):**
   - Deploy to pilot location (early January)
   - Days 1-3: Intensive monitoring and tweaking
   - Week 1: Daily review and adjustments
   - Weeks 2-4: Weekly reviews and optimization
   - Day 30: Evaluation meeting

5. **Expansion Phase (Feb-Mar):**
   - If successful: Rollout to 2-3 locations at a time
   - 4-6 weeks to full deployment across 12 locations
   - Ongoing monthly support and optimization

---

## Technical Deep-Dive Topics for Dev Call

1. **Availability API:**
   - Can it return full week in one call?
   - What's the response time?
   - How are openings filtered by service type?

2. **Running Late API:**
   - Exact endpoint and parameters
   - Response time (must be <2 seconds)
   - How does stylist dashboard update?

3. **Cross-Location Queries:**
   - Custom DB endpoint for appointment lookup
   - Query by email vs. phone number
   - Response format and data included

4. **Caller ID:**
   - How is inbound caller ID passed to agent?
   - Webhook configuration
   - Timing (must be immediate for personalized greeting)

5. **Email Validation:**
   - Best practices for voice capture
   - Validation logic
   - Error handling for invalid formats

6. **Database Sync:**
   - Handling 5-minute sync lag
   - Real-time booking webhooks (if available)
   - Edge case handling
