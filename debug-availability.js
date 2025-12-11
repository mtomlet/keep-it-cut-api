/**
 * Debug script to investigate availability issues
 * Gets fresh token every time and tests thoroughly
 */

const axios = require('axios');

const CONFIG = {
  AUTH_URL: 'https://d18devmarketplace.meevodev.com/oauth2/token',
  API_URL: 'https://d18devpub.meevodev.com/publicapi/v1',
  CLIENT_ID: 'a7139b22-775f-4938-8ecb-54aa23a1948d',
  CLIENT_SECRET: 'b566556f-e65d-47dd-a27d-dd1060d9fe2d',
  TENANT_ID: '4',
  LOCATION_ID: '5'
};

// Always get fresh token - no caching
async function getFreshToken() {
  console.log('🔄 Getting FRESH token (no cache)...');
  const response = await axios.post(CONFIG.AUTH_URL, {
    client_id: CONFIG.CLIENT_ID,
    client_secret: CONFIG.CLIENT_SECRET
  });
  console.log('✅ Token obtained, expires in:', response.data.expires_in, 'seconds');
  console.log('   Token preview:', response.data.access_token.substring(0, 50) + '...\n');
  return response.data.access_token;
}

async function makeRequest(token, method, endpoint, data = null) {
  const url = `${CONFIG.API_URL}${endpoint}`;
  try {
    const config = {
      method,
      url,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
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
  console.log('  AVAILABILITY DEBUG - ' + new Date().toISOString());
  console.log('='.repeat(70) + '\n');

  const token = await getFreshToken();

  // Step 1: Get all employees
  console.log('STEP 1: Getting employees at Location 5...\n');
  const empResult = await makeRequest(token, 'GET', `/employees?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`);

  if (empResult.status === 200 && empResult.data?.data) {
    const employees = empResult.data.data;
    console.log(`Found ${employees.length} employees:\n`);
    employees.forEach((e, i) => {
      console.log(`  ${i+1}. ${e.firstName} ${e.lastName}`);
      console.log(`     ID: ${e.id}`);
      console.log(`     Categories: ${e.employeeCategories?.map(c => c.employeeCategoryDisplayName).join(', ') || 'None'}`);
      console.log('');
    });

    // Find Chelsea specifically
    const chelsea = employees.find(e => e.firstName?.toLowerCase() === 'chelsea');
    if (chelsea) {
      console.log('🎯 Found CHELSEA:');
      console.log(JSON.stringify(chelsea, null, 2));
    }
  } else {
    console.log('❌ Failed to get employees:', empResult.status, empResult.data);
  }

  // Step 2: Get services
  console.log('\n' + '-'.repeat(70));
  console.log('STEP 2: Getting services at Location 5...\n');
  const svcResult = await makeRequest(token, 'GET', `/services?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`);

  let serviceId = null;
  if (svcResult.status === 200 && svcResult.data?.data) {
    const services = svcResult.data.data;
    console.log(`Found ${services.length} services:\n`);
    services.slice(0, 10).forEach((s, i) => {
      console.log(`  ${i+1}. ${s.displayName || s.name}`);
      console.log(`     ID: ${s.serviceId}`);
      console.log(`     Duration: ${s.durationMinutes || 'N/A'} min`);
      console.log('');
    });

    // Find a haircut service
    const haircut = services.find(s =>
      s.displayName?.toLowerCase().includes('haircut') ||
      s.name?.toLowerCase().includes('haircut')
    );
    if (haircut) {
      serviceId = haircut.serviceId;
      console.log('🎯 Using service:', haircut.displayName || haircut.name, '- ID:', serviceId);
    } else if (services.length > 0) {
      serviceId = services[0].serviceId;
      console.log('🎯 Using first service:', services[0].displayName, '- ID:', serviceId);
    }
  } else {
    console.log('❌ Failed to get services:', svcResult.status, svcResult.data);
  }

  if (!serviceId) {
    console.log('\n❌ Cannot proceed without a service ID');
    return;
  }

  // Step 3: Scan for availability - ANY employee
  console.log('\n' + '-'.repeat(70));
  console.log('STEP 3: Scanning availability (ANY employee)...\n');

  const today = new Date();
  const startDate = today.toISOString().split('T')[0];
  const endDate = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const scanRequest = {
    LocationId: parseInt(CONFIG.LOCATION_ID),
    TenantId: parseInt(CONFIG.TENANT_ID),
    StartDate: `${startDate}T00:00:00`,
    EndDate: `${endDate}T23:59:59`,
    ScanServices: [{ ServiceId: serviceId }],
    MaxOpeningsPerDay: 20
  };

  console.log('Scan request:', JSON.stringify(scanRequest, null, 2));

  const scanResult = await makeRequest(
    token,
    'POST',
    `/scan/openings?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`,
    scanRequest
  );

  console.log('\nScan response status:', scanResult.status);

  if (scanResult.status === 200) {
    const openings = scanResult.data?.data || [];
    console.log(`\n✅ Found ${openings.length} openings`);

    if (openings.length > 0) {
      console.log('\nFirst 15 slots:');
      openings.slice(0, 15).forEach((slot, i) => {
        console.log(`  ${i+1}. ${slot.StartTime} - ${slot.EmployeeName || 'Unknown'} (ID: ${slot.EmployeeId})`);
      });
    } else {
      console.log('\n⚠️  NO AVAILABILITY returned by API');
      console.log('Full response:', JSON.stringify(scanResult.data, null, 2));
    }
  } else {
    console.log('❌ Scan failed:', JSON.stringify(scanResult.data, null, 2));
  }

  // Step 4: Try different locations
  console.log('\n' + '-'.repeat(70));
  console.log('STEP 4: Trying other locations (3, 9)...\n');

  for (const locId of ['3', '9']) {
    console.log(`Location ${locId}:`);

    // Get employees for this location
    const locEmp = await makeRequest(token, 'GET', `/employees?TenantId=${CONFIG.TENANT_ID}&LocationId=${locId}`);
    const empCount = locEmp.data?.data?.length || 0;
    console.log(`  Employees: ${empCount}`);

    // Scan for availability
    const locScan = await makeRequest(
      token,
      'POST',
      `/scan/openings?TenantId=${CONFIG.TENANT_ID}&LocationId=${locId}`,
      {
        LocationId: parseInt(locId),
        TenantId: parseInt(CONFIG.TENANT_ID),
        StartDate: `${startDate}T00:00:00`,
        EndDate: `${endDate}T23:59:59`,
        ScanServices: [{ ServiceId: serviceId }],
        MaxOpeningsPerDay: 10
      }
    );

    const openings = locScan.data?.data || [];
    console.log(`  Availability: ${openings.length} slots`);

    if (openings.length > 0) {
      console.log(`  Sample: ${openings[0].StartTime} with ${openings[0].EmployeeName}`);
    }
    console.log('');
  }

  // Step 5: Check CDC for employee schedules
  console.log('-'.repeat(70));
  console.log('STEP 5: Checking CDC for schedule data...\n');

  const scheduleEntities = ['EmployeeSchedule', 'Schedule', 'EmployeeWorkSchedule'];
  for (const entity of scheduleEntities) {
    const cdcResult = await makeRequest(
      token,
      'GET',
      `/cdc/entity/${entity}/changes?tenantid=${CONFIG.TENANT_ID}&locationid=${CONFIG.LOCATION_ID}&StartDate=2020-01-01&PageNumber=0&ItemsPerPage=5`
    );
    console.log(`  ${entity}: ${cdcResult.status === 200 ? '✅ ' + (cdcResult.data?.data?.length || 0) + ' records' : '❌ ' + cdcResult.status}`);
  }

  console.log('\n' + '='.repeat(70));
  console.log('  DEBUG COMPLETE');
  console.log('='.repeat(70) + '\n');
}

main().catch(e => {
  console.log('FATAL ERROR:', e.message);
  if (e.response) {
    console.log('Response:', e.response.status, e.response.data);
  }
});
