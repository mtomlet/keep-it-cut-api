# Technical Notes & Development Considerations

## Architecture Decisions

### Multi-Location Strategy

**Option 1: Single Agent with Routing Logic**
- One agent handles all 12 locations
- Uses inbound phone number to determine location
- Pros: Single agent to maintain, unified logic
- Cons: More complex routing, harder to troubleshoot, potential issues with location-specific customization

**Option 2: Cloned Agents per Location (RECOMMENDED)**
- 12 separate agent instances (clones of master)
- Each tied to specific phone number and location ID
- Pros: Easier troubleshooting, cleaner code, location-specific tweaks possible
- Cons: Updates must be pushed to all 12 instances

**Decision:** Recommend Option 2 based on:
- Client has 12 locations with unique phone numbers
- Easier to pilot with one location
- Simpler to troubleshoot when issues arise
- Can clone master agent once proven

---

## Critical Questions for Dev Team

### 1. Availability API Capabilities ⚠️ HIGH PRIORITY
**Question:** Can the "scan for openings" API return availability for an entire week in a single call?

**Why it matters:**
- **If YES:** Agent can say "I have availability Monday at 10am, Wednesday at 2pm, Friday at 11am..." (good UX)
- **If NO:** Agent has to query day-by-day, which adds latency and complexity

**Impact on design:**
- Single call: Smoother conversation, faster response
- Multiple calls: Need to implement smart querying logic (ask client preferred day first, then query that day)

**Recommended approach if multi-call:**
```
Agent: "What day were you hoping to come in?"
Client: "Thursday"
Agent: "Let me check Thursday... [queries Thursday only]"
```

---

### 2. Caller ID Webhook Configuration
**Question:** How is inbound caller ID passed to the agent?

**Options:**
- Retail AI automatic caller ID parameter
- Custom webhook on call initiation
- API lookup after call starts

**Required data:**
- Phone number (from caller ID)
- Immediate lookup in database
- Return client profile if exists

**Performance requirement:**
- Must happen within first 1-2 seconds of call to enable personalized greeting

---

### 3. Cross-Location Appointment Query
**Question:** Confirm custom database has API endpoint for cross-location appointment lookup

**Requirements:**
- Query by email OR phone number
- Return ALL appointments across all 12 locations
- Include location name/address in response (human-readable)

**Example scenario:**
- Client calls Phoenix Canto location
- Their appointment is actually at Phoenix Arcadia
- Agent must find and inform them correctly

**Without this:** Agent can only see appointments at the specific location being called (poor UX)

---

### 4. Running Late API Endpoint
**Question:** Exact API endpoint and parameters for marking "running late"

**Speed requirement:**
- Total call time target: 10 seconds
- API response time must be < 2 seconds

**Testing needed:**
- Load testing to confirm API can handle quick successive calls
- Verify stylist dashboard updates in real-time

---

### 5. Email Validation Over Voice
**Challenge:** Capturing accurate email addresses via voice is difficult

**Potential solutions:**
1. **Phonetic spelling:** Agent asks client to spell email
2. **Read-back confirmation:** Agent reads back captured email for verification
3. **Common pattern recognition:** Auto-complete common domains (gmail.com, yahoo.com, etc.)
4. **Fallback:** If email fails multiple times, transfer to human

**Recommended flow:**
```
Agent: "What's your email address?"
Client: "john.smith@gmail.com"
Agent: "Just to confirm, that's john.smith@gmail.com?"
Client: "Yes"
```

**Edge cases to test:**
- Dots in email (john.smith vs johnsmith)
- Numbers (john123@...)
- Uncommon domains

---

### 6. Database Sync Timing
**Current:** Custom DB syncs with Mevo every 5 minutes

**Potential issue:**
- Client books online
- Calls within 5 minutes to check/modify appointment
- Agent doesn't see it yet

**Solutions:**
- Agent acknowledges potential delay: "If you just booked in the last few minutes, it may take a moment to show up in our system"
- Offer transfer if client insists they have appointment but agent can't find it
- Consider real-time webhook from Mevo on new bookings (if feasible)

---

## Voice Agent Technical Stack

### Platform: Retail AI
- Client-hosted (in their account)
- Enterprise transfer fee: $1,500
- Full control and ownership

### Voice Provider: TBD
Options to evaluate:
- Retell AI
- Vapi
- ElevenLabs + custom orchestration
- Bland AI

**Selection criteria:**
- Low latency (critical for "running late" speed goal)
- Natural voice quality
- Robust interruption handling
- Cost per minute
- API reliability

---

## Security Considerations

### Rate Limiting & Abuse Prevention
**Risk:** Malicious actor floods phone line with calls, racking up per-minute charges

**Mitigations:**
1. **Per-number caps:** Max X calls per hour from same number
2. **Concurrent call limits:** Max Y simultaneous calls per location
3. **Anomaly detection:** Alert if sudden spike in call volume
4. **Cost caps:** Hard limit on monthly minutes budget

**Recommended caps:**
- Same number: 5 calls per hour
- Per location: 10 concurrent calls max
- Monthly budget alert: Notify client at 80% of expected usage

---

### Data Privacy & PCI Compliance
**Data collected:**
- Name, email, phone, appointment details

**NO payment data collected** (in-person payment only)

**Requirements:**
- Secure storage of client PII
- Comply with California privacy laws (CCPA - client is in Arizona but serves California residents potentially)
- Call recording retention policy (for QA and training)
- Client opt-in for call recording (check state laws)

**Recording disclosure:**
- "This call may be recorded for quality and training purposes"
- Or: No disclosure needed if Arizona law allows (verify)

---

## Performance Optimization

### Latency Reduction Strategies

**Goal: Sub-1-second response time**

1. **Pre-fetch caller data:**
   - Caller ID lookup happens immediately on call connect
   - Have client profile ready before first agent response

2. **Parallel API calls where possible:**
   - Example: While client is speaking their service preference, pre-query general availability

3. **Smart caching:**
   - Cache location hours, service menu (rarely changes)
   - Don't re-query static data mid-call

4. **Optimize "running late" flow:**
   - Shortest possible path: ID caller → confirm appointment → mark late → end
   - Pre-confirm appointment in greeting if detected

---

## Error Handling & Fallbacks

### API Failure Modes

**Scenario 1: Mevo API Down**
- Agent cannot book appointments
- Fallback: Transfer all booking calls to human
- Notify client immediately of outage

**Scenario 2: Custom DB Sync Lag**
- Appointment lookup may be outdated
- Agent discloses: "I'm checking our system... if you just booked, it may take a few minutes to appear"
- Offer callback or transfer

**Scenario 3: Caller ID Lookup Fails**
- Fall back to asking for email/phone manually
- Graceful degradation (still functional, just less personalized)

**Scenario 4: No Availability Found**
- Offer alternative days
- Offer different location (if client open to it)
- Transfer to human for special accommodation

---

## Testing Strategy

### Phase 1: Internal Testing (Pre-Pilot)
**Duration:** 1 week

**Test cases:**
- All 6 core call flows (booking, reschedule, cancel, running late, lookup, transfer)
- Edge cases (no availability, multiple appointments, new vs. returning client)
- Error scenarios (API failures, unclear speech, invalid data)
- Load testing ("running late" speed goal)

**Testers:**
- Development team (20+ test calls)
- Client team (Jacob + partners, 10+ test calls)
- Friends & family (external perspective, 10+ test calls)

**Success criteria:**
- 95%+ call completion rate (no crashes)
- "Running late" flow under 15 seconds
- Accurate booking in test environment
- Graceful handling of all error scenarios

---

### Phase 2: Pilot (One Location)
**Duration:** 30 days minimum

**Metrics to track:**
- Total calls received
- Calls handled by agent vs. transferred to human
- Call duration by type
- Booking success rate
- Customer complaints or issues
- Stylist feedback

**Monitoring:**
- Daily review of call recordings (first 3 days)
- Weekly review of metrics and outliers
- Real-time alerts for:
  - API failures
  - Unusually long calls (>5 min)
  - High transfer rate (>30% in a day)

**Adjustments:**
- Real-time prompt tuning based on call recordings
- API optimization if latency issues
- Flow refinements based on customer patterns

---

### Phase 3: Rollout (11 Remaining Locations)
**Strategy:** Gradual rollout, 2-3 locations at a time

**Timeline:** 4-6 weeks for full rollout

**Per-location checklist:**
- Clone master agent
- Configure location-specific variables (name, address, phone)
- Test with 5+ internal calls
- Go live
- Monitor for 48 hours before next rollout

---

## Maintenance & Updates

### Ongoing Support Structure

**Monthly Support Scope:**
- Monitor call quality and metrics
- Review recordings for improvement opportunities
- Prompt tuning and optimization
- Bug fixes and error handling
- API updates (if Mevo changes endpoints)

**Client Self-Service:**
- Access to call logs and recordings
- Dashboard for metrics (if available in Retail AI)
- Ability to pause agent if needed

**Escalation Path:**
- Critical issues (agent down, API failures): 2-hour response time
- Non-critical (optimization requests, new features): 48-hour response time

---

## Cost Projections

### Per-Minute Costs (Estimate)
- Voice AI per minute: $0.05 - $0.15 (varies by provider)
- Average call duration: 2-3 minutes
- Cost per call: $0.10 - $0.45

### Monthly Volume (Estimated)
- Current: ~300 calls/month across 12 locations
- Per location: ~25 calls/month
- Average: Less than 1 call per day per location

### Monthly Cost Estimate
- 300 calls × 2.5 min avg × $0.10/min = $75/month
- High estimate: 300 calls × 3 min × $0.15/min = $135/month

**Compared to receptionist cost:**
- Receptionist: $70,000/year = $5,833/month per location
- 12 locations: $70,000/month saved
- AI cost: <$150/month
- **ROI: 99.7% cost reduction**

---

## Knowledge Base Requirements

### FAQ Topics to Document

**Services:**
- What services do you offer?
- What's the difference between a standard haircut and skin fade?
- What add-on services are available?
- Do you do kids' haircuts?

**Pricing:**
- How much is a haircut?
- What's the membership price?
- Is there a membership required?
- Do you take walk-ins?

**Locations:**
- Where are you located?
- What are your hours?
- Do all locations have the same hours?

**Policies:**
- What's your cancellation policy?
- How far in advance can I book?
- Can I request a specific stylist?
- Do you take walk-ins or appointment only?

**Other:**
- Do you sell products?
- Do you offer student/military discounts?
- Is there parking available?

**Out of scope (transfer to human):**
- Lost & found items
- Complaints or issues with service
- Employment inquiries
- Partnership/marketing inquiries

### Knowledge Base Format
- Simple markdown FAQ document
- Or: Structured JSON for better parsing
- Include location-specific details (hours, address)

**Client task:** Prepare this before pilot launch

---

## Multilingual Support (Future)

### Spanish Language Implementation

**Current status:** English only for pilot

**Future enhancement:**
- Detect language preference
- Seamless switch to Spanish mid-call
- Filter for bilingual stylists
- All confirmations sent in preferred language

**Technical requirements:**
- Spanish voice model
- Translated prompts and scripts
- Bilingual stylist tagging in database

**Rollout strategy:**
- Phase 1: English only (current)
- Phase 2: After successful 30-day pilot, evaluate demand for Spanish
- Phase 3: Implement if >10% of calls request Spanish

---

## Documentation Deliverables

### For Client

1. **User Guide:**
   - How to access call logs
   - How to pause/resume agent
   - How to interpret metrics
   - Troubleshooting common issues

2. **Training Materials:**
   - Staff training: What the agent can/cannot do
   - How to take transferred calls
   - When to escalate issues

3. **Technical Documentation:**
   - API integration details
   - System architecture diagram
   - Security and compliance overview

### For Development Team

1. **Agent Configuration:**
   - Full prompt engineering documentation
   - API endpoint specifications
   - Environment variables and secrets
   - Deployment process

2. **Testing Documentation:**
   - Test case library
   - Regression testing scripts
   - Performance benchmarks

3. **Runbooks:**
   - Incident response procedures
   - Rollback process
   - Update/deployment workflow
