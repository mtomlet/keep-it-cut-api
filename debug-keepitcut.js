/**
 * Test with Keep It Cut specific tenant/location
 * TenantId: 200507
 * LocationId: 201539 (Keep It Cut - Arcadia)
 */

const axios = require('axios');

const CONFIG = {
  AUTH_URL: 'https://d18devmarketplace.meevodev.com/oauth2/token',
  API_URL: 'https://d18devpub.meevodev.com/publicapi/v1',
  CLIENT_ID: 'a7139b22-775f-4938-8ecb-54aa23a1948d',
  CLIENT_SECRET: 'b566556f-e65d-47dd-a27d-dd1060d9fe2d',
  // KEEP IT CUT specific tenant/location!
  TENANT_ID: '200507',
  LOCATION_ID: '201539'
};

async function getFreshToken() {
  const response = await axios.post(CONFIG.AUTH_URL, {
    client_id: CONFIG.CLIENT_ID,
    client_secret: CONFIG.CLIENT_SECRET
  });
  console.log('✅ Token obtained (expires in', response.data.expires_in, 'seconds)\n');
  return response.data.access_token;
}

async function makeRequest(token, method, endpoint, data = null) {
  const url = `${CONFIG.API_URL}${endpoint}`;
  try {
    const config = {
      method,
      url,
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
  console.log('  TESTING WITH KEEP IT CUT TENANT');
  console.log('  Tenant: 200507 | Location: 201539 (Arcadia)');
  console.log('='.repeat(70) + '\n');

  const token = await getFreshToken();

  // Get employees
  console.log('STEP 1: Getting employees...\n');
  const empResult = await makeRequest(
    token,
    'GET',
    `/employees?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`
  );

  if (empResult.status === 200 && empResult.data?.data) {
    const employees = empResult.data.data;
    console.log(`Found ${employees.length} employees:\n`);
    employees.forEach((e, i) => {
      console.log(`  ${i+1}. ${e.firstName} ${e.lastName} (ID: ${e.id})`);
      console.log(`     Categories: ${e.employeeCategories?.map(c => c.employeeCategoryDisplayName).join(', ') || 'None'}`);
    });

    // Find Chelsea
    const chelsea = employees.find(e => e.firstName?.toLowerCase() === 'chelsea');
    if (chelsea) {
      console.log('\n🎯 CHELSEA FOUND:');
      console.log(JSON.stringify(chelsea, null, 2));
    }
  } else {
    console.log('❌ Failed:', empResult.status, JSON.stringify(empResult.data).slice(0, 200));
  }

  // Get services
  console.log('\n' + '-'.repeat(70));
  console.log('STEP 2: Getting services...\n');
  const svcResult = await makeRequest(
    token,
    'GET',
    `/services?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`
  );

  let haircutId = null;
  if (svcResult.status === 200 && svcResult.data?.data) {
    const services = svcResult.data.data;
    console.log(`Found ${services.length} services:\n`);
    services.slice(0, 15).forEach((s, i) => {
      console.log(`  ${i+1}. ${s.displayName} (ID: ${s.serviceId})`);
    });

    // Find haircut
    const haircut = services.find(s =>
      s.displayName?.toLowerCase().includes('haircut') ||
      s.displayName?.toLowerCase().includes('cut')
    );
    if (haircut) {
      haircutId = haircut.serviceId;
      console.log('\n🎯 Using service:', haircut.displayName, '- ID:', haircutId);
    } else if (services.length > 0) {
      haircutId = services[0].serviceId;
      console.log('\n🎯 Using first service:', services[0].displayName);
    }
  } else {
    console.log('❌ Failed:', svcResult.status, JSON.stringify(svcResult.data).slice(0, 200));
  }

  // Check for appointments
  console.log('\n' + '-'.repeat(70));
  console.log('STEP 3: Checking for appointments...\n');
  const aptResult = await makeRequest(
    token,
    'GET',
    `/cdc/entity/Appointment/changes?tenantid=${CONFIG.TENANT_ID}&locationid=${CONFIG.LOCATION_ID}&StartDate=2020-01-01&PageNumber=0&ItemsPerPage=20`
  );

  if (aptResult.status === 200) {
    const appointments = aptResult.data?.data || [];
    console.log(`Total appointments: ${aptResult.data?.totalCount || 0}`);
    if (appointments.length > 0) {
      console.log('\nRecent appointments:');
      appointments.slice(0, 10).forEach((apt, i) => {
        console.log(`  ${i+1}. ${apt.StartDateTime}`);
        console.log(`     Employee: ${apt.EmployeeName || apt.EmployeeFirstName || 'Unknown'}`);
        console.log(`     Client: ${apt.ClientFirstName || 'Unknown'} ${apt.ClientLastName || ''}`);
        console.log(`     Service: ${apt.ServiceName || 'Unknown'}`);
      });
    }
  } else {
    console.log('❌ Failed:', aptResult.status, JSON.stringify(aptResult.data).slice(0, 200));
  }

  // Check employee schedules
  console.log('\n' + '-'.repeat(70));
  console.log('STEP 4: Checking employee schedules...\n');
  const schedResult = await makeRequest(
    token,
    'GET',
    `/cdc/entity/EmployeeSchedule/changes?tenantid=${CONFIG.TENANT_ID}&locationid=${CONFIG.LOCATION_ID}&StartDate=2020-01-01&PageNumber=0&ItemsPerPage=20`
  );

  if (schedResult.status === 200) {
    const schedules = schedResult.data?.data || [];
    console.log(`Total schedules: ${schedResult.data?.totalCount || 0}`);
    if (schedules.length > 0) {
      console.log('\nSchedule records:');
      schedules.slice(0, 5).forEach((s, i) => {
        console.log(`  ${i+1}.`, JSON.stringify(s).slice(0, 150));
      });
    }
  } else {
    console.log('Response:', schedResult.status, JSON.stringify(schedResult.data).slice(0, 200));
  }

  // Scan for availability
  if (haircutId) {
    console.log('\n' + '-'.repeat(70));
    console.log('STEP 5: Scanning for availability...\n');

    const today = new Date();
    const startDate = today.toISOString().split('T')[0];
    const endDate = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const scanResult = await makeRequest(
      token,
      'POST',
      `/scan/openings?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`,
      {
        LocationId: parseInt(CONFIG.LOCATION_ID),
        TenantId: parseInt(CONFIG.TENANT_ID),
        StartDate: `${startDate}T00:00:00`,
        EndDate: `${endDate}T23:59:59`,
        ScanServices: [{ ServiceId: haircutId }],
        MaxOpeningsPerDay: 20
      }
    );

    console.log('Scan status:', scanResult.status);
    const openings = scanResult.data?.data || [];
    console.log(`Openings found: ${openings.length}`);

    if (openings.length > 0) {
      console.log('\n🎉 AVAILABLE SLOTS:');
      openings.slice(0, 15).forEach((slot, i) => {
        console.log(`  ${i+1}. ${slot.StartTime} - ${slot.EmployeeName || 'Any'}`);
      });
    } else {
      console.log('\n⚠️ No availability found');
      console.log('Full response:', JSON.stringify(scanResult.data, null, 2));
    }
  }

  // Also check other Keep It Cut locations
  console.log('\n' + '-'.repeat(70));
  console.log('STEP 6: Checking for other Keep It Cut locations...\n');

  // Try nearby location IDs
  for (const locId of ['201539', '201540', '201541', '201542']) {
    const locEmp = await makeRequest(
      token,
      'GET',
      `/employees?TenantId=${CONFIG.TENANT_ID}&LocationId=${locId}`
    );
    const count = locEmp.data?.data?.length || 0;
    if (locEmp.status === 200 && count > 0) {
      console.log(`  Location ${locId}: ${count} employees`);
    }
  }

  console.log('\n' + '='.repeat(70));
  console.log('  COMPLETE');
  console.log('='.repeat(70) + '\n');
}

main().catch(e => console.log('ERROR:', e.message, e.response?.data));
