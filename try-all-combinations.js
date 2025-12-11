/**
 * Try ALL tenant/location combinations to find where data lives
 * Also test new endpoints from the welcome kit
 */

const axios = require('axios');

const CONFIG = {
  AUTH_URL: 'https://d18devmarketplace.meevodev.com/oauth2/token',
  API_URL: 'https://d18devpub.meevodev.com/publicapi/v1',
  CLIENT_ID: 'a7139b22-775f-4938-8ecb-54aa23a1948d',
  CLIENT_SECRET: 'b566556f-e65d-47dd-a27d-dd1060d9fe2d'
};

async function getFreshToken() {
  const response = await axios.post(CONFIG.AUTH_URL, {
    client_id: CONFIG.CLIENT_ID,
    client_secret: CONFIG.CLIENT_SECRET
  });
  console.log('✅ Token obtained (expires in', response.data.expires_in, 's)\n');
  return response.data.access_token;
}

async function makeRequest(token, method, endpoint, data = null) {
  try {
    const config = {
      method,
      url: `${CONFIG.API_URL}${endpoint}`,
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      validateStatus: () => true
    };
    if (data) config.data = data;
    const response = await axios(config);
    return { status: response.status, data: response.data };
  } catch (e) {
    return { status: 0, error: e.message };
  }
}

async function main() {
  console.log('='.repeat(70));
  console.log('  TRYING ALL TENANT/LOCATION COMBINATIONS');
  console.log('='.repeat(70) + '\n');

  const token = await getFreshToken();

  // Known tenant/location combinations to try
  const combinations = [
    { tenant: 4, location: 3, name: 'Test - Location 3' },
    { tenant: 4, location: 4, name: 'Test - Location 4' },
    { tenant: 4, location: 5, name: 'Test - Location 5' },
    { tenant: 4, location: 6, name: 'Test - Location 6' },
    { tenant: 4, location: 7, name: 'Test - Location 7' },
    { tenant: 4, location: 8, name: 'Test - Location 8' },
    { tenant: 4, location: 9, name: 'Test - Location 9' },
    { tenant: 4, location: 10, name: 'Test - Location 10' },
    // Also try some common tenant IDs
    { tenant: 1, location: 1, name: 'Tenant 1 - Location 1' },
    { tenant: 2, location: 1, name: 'Tenant 2 - Location 1' },
    { tenant: 3, location: 1, name: 'Tenant 3 - Location 1' },
    { tenant: 5, location: 1, name: 'Tenant 5 - Location 1' },
  ];

  console.log('Testing tenant/location combinations for data...\n');

  for (const combo of combinations) {
    const { tenant, location, name } = combo;

    // Check employees
    const empResult = await makeRequest(
      token, 'GET',
      `/employees?TenantId=${tenant}&LocationId=${location}`
    );
    const empCount = empResult.data?.data?.length || 0;

    // Check appointments (CDC)
    const aptResult = await makeRequest(
      token, 'GET',
      `/cdc/entity/Appointment/changes?tenantid=${tenant}&locationid=${location}&StartDate=2020-01-01&PageNumber=0&ItemsPerPage=5`
    );
    const aptCount = aptResult.data?.totalCount || 0;

    // Check employee schedules
    const schedResult = await makeRequest(
      token, 'GET',
      `/cdc/entity/EmployeeSchedule/changes?tenantid=${tenant}&locationid=${location}&StartDate=2020-01-01&PageNumber=0&ItemsPerPage=5`
    );
    const schedCount = schedResult.data?.totalCount || 0;

    // Only show if we have access
    if (empResult.status === 200) {
      const hasData = empCount > 0 || aptCount > 0 || schedCount > 0;
      const marker = hasData ? '✅' : '⚪';
      console.log(`${marker} ${name} (T:${tenant} L:${location})`);
      console.log(`   Employees: ${empCount} | Appointments: ${aptCount} | Schedules: ${schedCount}`);

      // If schedules exist, this is what we want!
      if (schedCount > 0) {
        console.log('   🎯 HAS SCHEDULES! Testing availability...');
        const scanResult = await makeRequest(
          token, 'POST',
          `/scan/openings?TenantId=${tenant}&LocationId=${location}`,
          {
            LocationId: location,
            TenantId: tenant,
            StartDate: new Date().toISOString().split('T')[0] + 'T00:00:00',
            EndDate: new Date(Date.now() + 14*24*60*60*1000).toISOString().split('T')[0] + 'T23:59:59',
            ScanServices: [{ ServiceId: '480b1fd6-1c42-4c8a-add3-a7600102a9b1' }],
            MaxOpeningsPerDay: 10
          }
        );
        console.log(`   Availability openings: ${scanResult.data?.data?.length || 0}`);
      }
    }
  }

  // Test new endpoints from the welcome kit
  console.log('\n' + '-'.repeat(70));
  console.log('Testing additional endpoints from Welcome Kit...\n');

  // Appointment cancellation reasons - this exists!
  const cancelReasons = await makeRequest(
    token, 'GET',
    `/book/appointmentCancellationReasons?TenantId=4&LocationId=5`
  );
  console.log('Cancellation reasons:', cancelReasons.status);
  if (cancelReasons.status === 200 && cancelReasons.data?.data) {
    console.log('  Found', cancelReasons.data.data.length, 'reasons:');
    cancelReasons.data.data.slice(0, 5).forEach(r => {
      console.log(`    - ${r.name || r.displayName || JSON.stringify(r).slice(0,50)}`);
    });
  }

  // Appointment categories
  const categories = await makeRequest(
    token, 'GET',
    `/book/appointmentCategories?TenantId=4&LocationId=5`
  );
  console.log('\nAppointment categories:', categories.status);
  if (categories.status === 200 && categories.data?.data) {
    console.log('  Found', categories.data.data.length, 'categories');
  }

  // Try to get locations list for tenant 4
  console.log('\n' + '-'.repeat(70));
  console.log('Looking for all accessible locations...\n');

  for (let loc = 1; loc <= 20; loc++) {
    const result = await makeRequest(token, 'GET', `/employees?TenantId=4&LocationId=${loc}`);
    if (result.status === 200) {
      const count = result.data?.data?.length || 0;
      if (count > 0) {
        console.log(`  Location ${loc}: ${count} employees`);
      }
    }
  }

  console.log('\n' + '='.repeat(70));
  console.log('  KEY FINDING');
  console.log('='.repeat(70));
  console.log('\nThe testbed (d18devpub.meevodev.com) IS the public API.');
  console.log('Same endpoints, different base URL than production.');
  console.log('\nTo get availability, employees need SCHEDULES configured');
  console.log('in the Meevo UI. Without schedules = no availability.\n');
}

main().catch(e => console.log('ERROR:', e.message));
