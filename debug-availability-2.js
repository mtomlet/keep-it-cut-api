/**
 * Deeper debug - check service-employee relationships and more CDC data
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

async function getFreshToken() {
  const response = await axios.post(CONFIG.AUTH_URL, {
    client_id: CONFIG.CLIENT_ID,
    client_secret: CONFIG.CLIENT_SECRET
  });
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
  console.log('  DEEP AVAILABILITY DEBUG');
  console.log('='.repeat(70) + '\n');

  const token = await getFreshToken();
  console.log('✅ Token obtained\n');

  // Check what CDC entities are available
  console.log('STEP 1: Discovering all CDC entities...\n');
  const cdcEntities = [
    'Appointment', 'Client', 'Employee', 'Service', 'Location',
    'EmployeeSchedule', 'EmployeeWorkSchedule', 'WorkSchedule',
    'EmployeeService', 'ServiceEmployee', 'EmployeeCategory',
    'ServiceCategory', 'TimeOff', 'EmployeeTimeOff', 'Shift',
    'EmployeeShift', 'ScheduleException', 'BusinessHours',
    'LocationHours', 'OperatingHours'
  ];

  for (const entity of cdcEntities) {
    const result = await makeRequest(
      token,
      'GET',
      `/cdc/entity/${entity}/changes?tenantid=${CONFIG.TENANT_ID}&locationid=${CONFIG.LOCATION_ID}&StartDate=2020-01-01&PageNumber=0&ItemsPerPage=3`
    );
    const status = result.status === 200 ? '✅' : '❌';
    const count = result.data?.data?.length || 0;
    const total = result.data?.totalCount || 0;
    console.log(`  ${entity.padEnd(25)} ${status} ${result.status} ${result.status === 200 ? `(${count} shown / ${total} total)` : ''}`);
  }

  // Get full service details
  console.log('\n' + '-'.repeat(70));
  console.log('STEP 2: Getting FULL service details (with employee assignments)...\n');

  const svcResult = await makeRequest(token, 'GET', `/services?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`);
  if (svcResult.status === 200 && svcResult.data?.data) {
    // Show first service in full detail
    console.log('First service FULL structure:');
    console.log(JSON.stringify(svcResult.data.data[0], null, 2));

    // Check if services have employee assignments
    const menHaircut = svcResult.data.data.find(s => s.displayName?.includes("Men's Haircut"));
    if (menHaircut) {
      console.log("\n\nMen's Haircut service FULL structure:");
      console.log(JSON.stringify(menHaircut, null, 2));
    }
  }

  // Get full employee details
  console.log('\n' + '-'.repeat(70));
  console.log('STEP 3: Getting FULL employee details for a Stylist...\n');

  const empResult = await makeRequest(token, 'GET', `/employees?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`);
  if (empResult.status === 200 && empResult.data?.data) {
    // Find a stylist
    const stylist = empResult.data.data.find(e =>
      e.employeeCategories?.some(c => c.employeeCategoryDisplayName === 'Stylist')
    );
    if (stylist) {
      console.log('Stylist FULL structure:');
      console.log(JSON.stringify(stylist, null, 2));
    }
  }

  // Try scan with specific stylist
  console.log('\n' + '-'.repeat(70));
  console.log('STEP 4: Scanning with SPECIFIC stylist (Mark Tomlet)...\n');

  const markId = '93f41bbc-0f79-4ce6-9f0c-b3a401123f3d';
  const haircutId = '480b1fd6-1c42-4c8a-add3-a7600102a9b1';

  const today = new Date();
  const startDate = today.toISOString().split('T')[0];
  const endDate = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const scanResult = await makeRequest(
    token,
    'POST',
    `/scan/openings?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`,
    {
      LocationId: 5,
      TenantId: 4,
      StartDate: `${startDate}T00:00:00`,
      EndDate: `${endDate}T23:59:59`,
      ScanServices: [{
        ServiceId: haircutId,
        EmployeeId: markId
      }],
      MaxOpeningsPerDay: 30
    }
  );

  console.log('Scan for Mark Tomlet (Stylist) - Men\'s Haircut:');
  console.log('Status:', scanResult.status);
  console.log('Openings:', scanResult.data?.data?.length || 0);
  if (scanResult.data?.data?.length > 0) {
    console.log('First slots:', scanResult.data.data.slice(0, 5).map(s => s.StartTime));
  }

  // Try to find any endpoint for schedules
  console.log('\n' + '-'.repeat(70));
  console.log('STEP 5: Looking for schedule-related endpoints...\n');

  const scheduleEndpoints = [
    '/schedules',
    '/schedule',
    '/employee-schedules',
    '/employeeschedules',
    '/work-schedules',
    '/workschedules',
    '/shifts',
    '/employee/schedules',
    `/employee/${markId}/schedule`,
    `/employee/${markId}/schedules`,
    `/employees/${markId}/schedule`,
  ];

  for (const ep of scheduleEndpoints) {
    const path = `${ep}?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`;
    const result = await makeRequest(token, 'GET', path);
    const status = result.status === 200 ? '✅' : result.status === 404 ? '❌' : '⚠️';
    console.log(`  GET ${ep.padEnd(35)} ${status} ${result.status}`);
  }

  // Check all locations for any availability
  console.log('\n' + '-'.repeat(70));
  console.log('STEP 6: Checking ALL locations for ANY availability...\n');

  for (let locId = 1; locId <= 15; locId++) {
    const locScan = await makeRequest(
      token,
      'POST',
      `/scan/openings?TenantId=${CONFIG.TENANT_ID}&LocationId=${locId}`,
      {
        LocationId: locId,
        TenantId: 4,
        StartDate: `${startDate}T00:00:00`,
        EndDate: `${endDate}T23:59:59`,
        ScanServices: [{ ServiceId: haircutId }],
        MaxOpeningsPerDay: 5
      }
    );

    const openings = locScan.data?.data?.length || 0;
    if (openings > 0) {
      console.log(`  Location ${locId}: ✅ ${openings} openings found!`);
      console.log(`    Sample: ${locScan.data.data[0].StartTime} with ${locScan.data.data[0].EmployeeName}`);
    } else if (locScan.status === 200) {
      console.log(`  Location ${locId}: ⚪ 0 openings`);
    }
  }

  console.log('\n' + '='.repeat(70));
  console.log('  DEBUG COMPLETE');
  console.log('='.repeat(70));
}

main().catch(e => console.log('ERROR:', e.message));
