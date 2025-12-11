# Cancel Membership Flow Directive

## Status
- [x] Not Started
- [ ] In Progress
- [ ] Testing
- [ ] Complete

**Last Updated:** 2025-12-10
**Priority:** LOW

---

## Implementation Progress

| Component | Status | Notes |
|-----------|--------|-------|
| Collect Info | Not Started | Name, phone, email, reason |
| Send Email | Not Started | To info@keepitcut.com |
| Confirm to Caller | Not Started | |
| Retell AI Tool | Not Started | |

---

## Flow

This flow does NOT require Meevo API - it's email-based.

```
1. Caller: "I want to cancel my membership"

2. Collect information:
   - Name
   - Phone number
   - Email address
   - Reason for cancelling

3. Send email to info@keepitcut.com
   Subject: Membership Cancellation Request
   Body: [collected info]

4. Confirm to caller:
   "I've submitted your cancellation request. You can expect a response within 2 business days.
   You can continue to use your membership until the end of your billing term, which is [MEMBERSHIP RENEWAL DATE]."
```

---

## Technical Implementation

Use NodeMailer or similar to send email:
```javascript
const nodemailer = require('nodemailer');

async function sendCancellationRequest(name, phone, email, reason) {
  // Configure email transport
  // Send to info@keepitcut.com
}
```

---

## Data to Collect

| Field | Required | Notes |
|-------|----------|-------|
| Name | Yes | Full name |
| Phone | Yes | Contact number |
| Email | Yes | For confirmation |
| Reason | Yes | Why cancelling |

---

## Challenges

1. **Membership Renewal Date:** How to get this? May need to:
   - Query Meevo for membership info
   - Have caller provide it
   - Omit from confirmation

---

## Next Steps

1. [ ] Determine how to get membership renewal date
2. [ ] Set up email sending capability
3. [ ] Implement flow
4. [ ] Configure Retell AI tool
