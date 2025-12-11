# Caller ID Lookup - Modal Deployment

**Status:** ✅ **DEPLOYED AND WORKING**
**Date:** December 11, 2025
**Endpoint:** `https://techtomlet--keep-it-cut-caller-lookup-lookup.modal.run`

---

## What This Does

This Modal function identifies whether a caller is a **new** or **returning** customer by looking up their phone number in the Meevo POS system. It's designed to be called on **every inbound call** to Retell AI.

### Speed & Performance
- **Fast:** Typical response time < 2 seconds
- **Lightweight:** Single-purpose function, no unnecessary features
- **Auto-scaling:** Modal handles traffic spikes automatically

---

## API Usage

### Request

```bash
POST https://techtomlet--keep-it-cut-caller-lookup-lookup.modal.run
Content-Type: application/json

{
  "phone": "+15551234567"
}
```

### Response - New Customer

```json
{
  "is_existing": false
}
```

### Response - Returning Customer

```json
{
  "is_existing": true,
  "first_name": "John",
  "last_name": "Doe"
}
```

### Response - Error

```json
{
  "is_existing": false,
  "error": "Error message here",
  "details": "Additional error details"
}
```

---

## Phone Number Formats Supported

The function normalizes phone numbers automatically, so all of these work:

- `+15551234567`
- `5551234567`
- `555-123-4567`
- `(555) 123-4567`
- `1-555-123-4567`

It extracts the last 10 digits for matching.

---

## Testing the Endpoint

### Test with curl

```bash
# Test new customer (random phone)
curl -X POST 'https://techtomlet--keep-it-cut-caller-lookup-lookup.modal.run' \
  -H 'Content-Type: application/json' \
  -d '{"phone": "+15551234567"}'

# Test with different format
curl -X POST 'https://techtomlet--keep-it-cut-caller-lookup-lookup.modal.run' \
  -H 'Content-Type: application/json' \
  -d '{"phone": "555-123-4567"}'
```

### Expected Results

Both should return:
```json
{"is_existing":false}
```

(These are test phone numbers not in the system)

---

## Integrating with Retell AI

### 1. Add Custom Tool in Retell AI

Go to your Retell AI agent configuration and add this custom tool:

```json
{
  "name": "lookup_caller",
  "description": "Identify if caller is a new or returning customer by phone number",
  "url": "https://techtomlet--keep-it-cut-caller-lookup-lookup.modal.run",
  "method": "POST",
  "parameters": {
    "type": "object",
    "properties": {
      "phone": {
        "type": "string",
        "description": "The caller's phone number in any format"
      }
    },
    "required": ["phone"]
  }
}
```

### 2. Update System Prompt

Add this to your Retell AI agent's system prompt:

```
When a call begins, you MUST immediately call the lookup_caller tool using the caller's phone number from caller ID.

- If is_existing is true: Greet them by name: "Hi [first_name], welcome back to Keep It Cut!"
- If is_existing is false: Greet as new customer: "Hi, welcome to Keep It Cut Barbershop!"

Call this tool BEFORE asking any questions.
```

### 3. Configure Retell to Pass Caller ID

Make sure Retell AI is configured to pass the caller's phone number to your agent so you can use it in the lookup_caller tool.

---

## What's Currently Deployed on Modal

| App | Endpoint | Status | Purpose |
|-----|----------|--------|---------|
| `keep-it-cut-caller-lookup` | `/lookup` | ✅ Active | Identify returning customers |
| `keep-it-cut-booking` | `/book` | ✅ Active | Book appointments |
| `keep-it-cut-booking` | `/health` | ✅ Active | Health check for booking |

---

## Management Commands

### View deployment status
```bash
modal app list
```

### Check logs
```bash
modal app logs keep-it-cut-caller-lookup
```

### Stop the app
```bash
modal app stop keep-it-cut-caller-lookup
```

### Redeploy after changes
```bash
cd "/Users/marktomlet/Keep It Cut Barbershop Voice Agent"
modal deploy modal_lookup_caller.py
```

---

## File Location

**Source code:** `/Users/marktomlet/Keep It Cut Barbershop Voice Agent/modal_lookup_caller.py`

---

## How It Works Internally

1. **Receives phone number** from Retell AI
2. **Gets OAuth2 token** from Meevo (cached for performance)
3. **Fetches all clients** from Meevo for the configured location
4. **Normalizes phone numbers** (strips formatting, takes last 10 digits)
5. **Searches for match** in client database
6. **Returns result**:
   - If found: `is_existing: true` + name
   - If not found: `is_existing: false`

---

## Configuration

The function uses these Meevo credentials (hardcoded for test environment):

```python
CONFIG = {
    "AUTH_URL": "https://d18devmarketplace.meevodev.com/oauth2/token",
    "API_URL": "https://d18devpub.meevodev.com/publicapi/v1",
    "CLIENT_ID": "a7139b22-775f-4938-8ecb-54aa23a1948d",
    "CLIENT_SECRET": "b566556f-e65d-47dd-a27d-dd1060d9fe2d",
    "TENANT_ID": "4",
    "LOCATION_ID": "5"
}
```

**For production:** Update these values in `modal_lookup_caller.py` before deploying.

---

## Error Handling

The function gracefully handles errors:

- **No phone provided:** Returns `is_existing: false`
- **Meevo API down:** Returns `is_existing: false` with error details
- **Invalid token:** Automatically retries token refresh
- **Network issues:** Returns `is_existing: false` with error message

In all error cases, it **defaults to treating caller as new** to avoid blocking the call.

---

## Performance Notes

- **Cold start:** ~5 seconds (first call after idle period)
- **Warm start:** ~1-2 seconds (subsequent calls)
- **Token caching:** OAuth token is obtained once per function instance
- **Client list:** Currently fetches all clients each time (could be optimized with caching if needed)

---

## Next Steps

1. ✅ **Done:** Deploy caller lookup function
2. ⏳ **Pending:** Integrate with Retell AI agent
3. ⏳ **Pending:** Test end-to-end with live phone call
4. ⏳ **Optional:** Add caching for client list to improve performance
5. ⏳ **Optional:** Support multi-location lookup

---

## Troubleshooting

### Problem: Returns `is_existing: false` for known customer

**Check:**
- Is the customer in the same location (Location ID: 5)?
- Does their phone number in Meevo match exactly (last 10 digits)?
- Are you using the test environment? Customer might only exist in production.

### Problem: Slow response times

**Solutions:**
- Modal function might be cold-starting (normal for first call)
- Check Meevo API status
- Consider adding client list caching

### Problem: Error "reached limit of 8 web endpoints"

**Solution:**
- Stop unused Modal apps: `modal app stop <app-name>`
- Or upgrade Modal plan

---

**✅ Deployment complete! The caller lookup function is ready to use.**
