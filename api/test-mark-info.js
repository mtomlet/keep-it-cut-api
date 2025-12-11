const axios = require('axios');

const CONFIG = {
  AUTH_URL: 'https://d18devmarketplace.meevodev.com/oauth2/token',
  API_URL: 'https://d18devpub.meevodev.com/publicapi/v1',
  CLIENT_ID: 'a7139b22-775f-4938-8ecb-54aa23a1948d',
  CLIENT_SECRET: 'b566556f-e65d-47dd-a27d-dd1060d9fe2d',
  TENANT_ID: 4
};

async function test() {
  const tokenResp = await axios.post(CONFIG.AUTH_URL, {
    client_id: CONFIG.CLIENT_ID,
    client_secret: CONFIG.CLIENT_SECRET
  });
  const token = tokenResp.data.access_token;
  const headers = { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' };

  console.log('='.repeat(60));
  console.log('CHECKING ALL LOCATIONS FOR MARK TOMLET');
  console.log('='.repeat(60));

  // Try different location IDs
  for (let locId = 1; locId <= 10; locId++) {
    try {
      const resp = await axios.get(
        `${CONFIG.API_URL}/employees?TenantId=${CONFIG.TENANT_ID}&LocationId=${locId}`,
        { headers }
      );

      const mark = resp.data.data?.find(e =>
        e.firstName?.toLowerCase().includes('mark') &&
        e.lastName?.toLowerCase().includes('tomlet')
      );

      if (mark) {
        console.log(`\n✅ FOUND at Location ${locId}:`);
        console.log(JSON.stringify(mark, null, 2));

        // Try to scan for this location
        console.log(`\nScanning availability at Location ${locId}...`);
        const scanResp = await axios.post(
          `${CONFIG.API_URL}/scan/openings?TenantId=${CONFIG.TENANT_ID}&LocationId=${locId}`,
          {
            LocationId: locId,
            TenantId: CONFIG.TENANT_ID,
            StartDate: "2025-12-12T00:00:00",
            EndDate: "2025-12-12T23:59:59",
            ScanServices: [{ ServiceId: "480b1fd6-1c42-4c8a-add3-a7600102a9b1", EmployeeId: mark.id }],
            MaxOpeningsPerDay: 50
          },
          { headers }
        );
        console.log('Scan result:', JSON.stringify(scanResp.data, null, 2));
      }
    } catch (e) {
      if (e.response?.status !== 404) {
        console.log(`Location ${locId}: ${e.message}`);
      }
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('CHECKING FOR ANY APPOINTMENTS ON DEC 12');
  console.log('='.repeat(60));

  // Check if appointments endpoint exists
  const appointmentTests = [
    '/appointments?TenantId=4&LocationId=5',
    '/appointments?TenantId=4&LocationId=5&startDate=2025-12-12&endDate=2025-12-12',
    '/book/appointments?TenantId=4&LocationId=5'
  ];

  for (const path of appointmentTests) {
    try {
      const resp = await axios.get(`${CONFIG.API_URL}${path}`, { headers });
      console.log(`\n✅ ${path}:`);
      console.log(JSON.stringify(resp.data, null, 2).slice(0, 500));
    } catch (e) {
      console.log(`\n❌ ${path}: ${e.response?.status || e.message}`);
    }
  }
}

test().catch(console.error);
