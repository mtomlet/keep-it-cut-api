const axios = require('axios');

const CONFIG = {
  AUTH_URL: 'https://d18devmarketplace.meevodev.com/oauth2/token',
  API_URL: 'https://d18devpub.meevodev.com/publicapi/v1',
  CLIENT_ID: 'a7139b22-775f-4938-8ecb-54aa23a1948d',
  CLIENT_SECRET: 'b566556f-e65d-47dd-a27d-dd1060d9fe2d',
  TENANT_ID: 4,
  LOCATION_ID: 5
};

async function test() {
  // Get token
  const tokenResp = await axios.post(CONFIG.AUTH_URL, {
    client_id: CONFIG.CLIENT_ID,
    client_secret: CONFIG.CLIENT_SECRET
  });
  const token = tokenResp.data.access_token;

  // Test variations
  const tests = [
    { desc: "No employee, with timezone", req: {
      LocationId: 5, TenantId: 4,
      StartDate: "2025-12-12T08:00:00-07:00",
      EndDate: "2025-12-12T20:00:00-07:00",
      ScanServices: [{ ServiceId: "480b1fd6-1c42-4c8a-add3-a7600102a9b1" }],
      MaxOpeningsPerDay: 50
    }},
    { desc: "Mark Tomlet, with timezone", req: {
      LocationId: 5, TenantId: 4,
      StartDate: "2025-12-12T08:00:00-07:00",
      EndDate: "2025-12-12T20:00:00-07:00",
      ScanServices: [{ ServiceId: "480b1fd6-1c42-4c8a-add3-a7600102a9b1", EmployeeId: "93f41bbc-0f79-4ce6-9f0c-b3a401123f3d" }],
      MaxOpeningsPerDay: 50
    }},
    { desc: "Today, no timezone", req: {
      LocationId: 5, TenantId: 4,
      StartDate: "2025-12-11T00:00:00",
      EndDate: "2025-12-11T23:59:59",
      ScanServices: [{ ServiceId: "480b1fd6-1c42-4c8a-add3-a7600102a9b1" }],
      MaxOpeningsPerDay: 50
    }},
    { desc: "Wide range Dec 11-15", req: {
      LocationId: 5, TenantId: 4,
      StartDate: "2025-12-11T00:00:00",
      EndDate: "2025-12-15T23:59:59",
      ScanServices: [{ ServiceId: "480b1fd6-1c42-4c8a-add3-a7600102a9b1" }],
      MaxOpeningsPerDay: 50
    }}
  ];

  for (const test of tests) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`TEST: ${test.desc}`);
    console.log(`${'='.repeat(60)}`);
    console.log('Request:', JSON.stringify(test.req, null, 2));

    try {
      const resp = await axios.post(
        `${CONFIG.API_URL}/scan/openings?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`,
        test.req,
        { headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } }
      );
      console.log('Response:', JSON.stringify(resp.data, null, 2));
    } catch (e) {
      console.log('Error:', e.response?.data || e.message);
    }
  }
}

test().catch(console.error);
