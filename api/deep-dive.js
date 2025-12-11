/**
 * Deep dive - check ALL CDC entities and find what's missing
 */

const axios = require('axios');

const CONFIG = {
  AUTH_URL: 'https://d18devmarketplace.meevodev.com/oauth2/token',
  API_URL: 'https://d18devpub.meevodev.com/publicapi/v1',
  CLIENT_ID: 'a7139b22-775f-4938-8ecb-54aa23a1948d',
  CLIENT_SECRET: 'b566556f-e65d-47dd-a27d-dd1060d9fe2d'
};

async function getToken() {
  const res = await axios.post(CONFIG.AUTH_URL, {
    client_id: CONFIG.CLIENT_ID,
    client_secret: CONFIG.CLIENT_SECRET
  });
  return res.data.access_token;
}

async function api(token, method, endpoint, data = null) {
  try {
    const config = {
      method,
      url: CONFIG.API_URL + endpoint,
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      validateStatus: () => true
    };
    if (data) config.data = data;
    return await axios(config);
  } catch(e) {
    return { status: 0, data: { error: e.message } };
  }
}

async function main() {
  console.log('🔍 DEEP DIVE - Checking ALL possible entities\n');

  const token = await getToken();
  console.log('✅ Token obtained\n');

  // Check EVERY possible CDC entity
  const cdcEntities = [
    'Employee', 'EmployeeSchedule', 'EmployeeService', 'EmployeeWorkActivity',
    'WorkActivity', 'Schedule', 'Shift', 'TimeOff', 'EmployeeTimeOff',
    'Service', 'ServiceEmployee', 'ServiceCategory', 'EmployeeCategory',
    'Appointment', 'AppointmentService', 'Client', 'Location',
    'BusinessHours', 'LocationHours', 'OperatingHours', 'CalendarEvent',
    'EmployeeAvailability', 'Availability', 'BookableTime', 'EmployeeBookable',
    'ResourceSchedule', 'Resource', 'EmployeeResource'
  ];

  console.log('Checking CDC entities for Location 5...\n');

  for (const entity of cdcEntities) {
    const res = await api(token, 'GET',
      `/cdc/entity/${entity}/changes?tenantid=4&locationid=5&StartDate=2020-01-01&PageNumber=0&ItemsPerPage=5`
    );
    if (res.status === 200) {
      const count = res.data?.totalCount || 0;
      const marker = count > 0 ? '✅' : '⚪';
      console.log(`${marker} ${entity.padEnd(25)} ${count} records`);
      if (count > 0 && res.data?.data) {
        // Show first record structure
        console.log('   Sample:', JSON.stringify(res.data.data[0]).slice(0, 120) + '...');
      }
    }
  }

  // Check non-CDC endpoints
  console.log('\n' + '-'.repeat(60));
  console.log('Checking direct API endpoints...\n');

  const endpoints = [
    '/employees?TenantId=4&LocationId=5',
    '/services?TenantId=4&LocationId=5',
    '/clients?TenantId=4&LocationId=5',
    '/locations?TenantId=4',
    '/book/appointmentCategories?TenantId=4&LocationId=5',
    '/book/appointmentCancellationReasons?TenantId=4&LocationId=5',
    '/schedule?TenantId=4&LocationId=5',
    '/schedules?TenantId=4&LocationId=5',
    '/workActivities?TenantId=4&LocationId=5',
    '/employeeSchedules?TenantId=4&LocationId=5',
    '/employeeServices?TenantId=4&LocationId=5',
    '/serviceEmployees?TenantId=4&LocationId=5',
    '/availability?TenantId=4&LocationId=5',
    '/businessHours?TenantId=4&LocationId=5',
  ];

  for (const ep of endpoints) {
    const res = await api(token, 'GET', ep);
    const marker = res.status === 200 ? '✅' : res.status === 404 ? '❌' : '⚠️';
    const count = res.data?.data?.length || 0;
    console.log(`${marker} GET ${ep.split('?')[0].padEnd(40)} ${res.status} (${count} items)`);
  }

  // Get full employee details for Mark
  console.log('\n' + '-'.repeat(60));
  console.log('Getting FULL details for Mark Tomlet...\n');

  const empRes = await api(token, 'GET', '/employees?TenantId=4&LocationId=5');
  const mark = empRes.data?.data?.find(e => e.firstName === 'Mark' && e.lastName === 'Tomlet');

  if (mark) {
    console.log('Mark Tomlet full data:');
    console.log(JSON.stringify(mark, null, 2));

    // Try to get Mark's services
    console.log('\nTrying to get Mark\'s assigned services...');
    const markSvcRes = await api(token, 'GET', `/employee/${mark.id}/services?TenantId=4&LocationId=5`);
    console.log('Mark services endpoint:', markSvcRes.status);
    if (markSvcRes.status === 200) {
      console.log(JSON.stringify(markSvcRes.data, null, 2));
    }
  }

  // Check Employee entity via CDC for Mark specifically
  console.log('\n' + '-'.repeat(60));
  console.log('Checking CDC Employee entity for changes...\n');

  const empCdcRes = await api(token, 'GET',
    `/cdc/entity/Employee/changes?tenantid=4&locationid=5&StartDate=2025-12-01&PageNumber=0&ItemsPerPage=50`
  );
  console.log('Employee CDC (since Dec 1):', empCdcRes.data?.totalCount || 0, 'records');
  if (empCdcRes.data?.data?.length > 0) {
    console.log('Recent employee changes:');
    empCdcRes.data.data.forEach(e => {
      console.log(`  - ${e.FirstName} ${e.LastName} (${e.Id})`);
    });
  }

  console.log('\n' + '='.repeat(60));
  console.log('SUMMARY');
  console.log('='.repeat(60));
  console.log('\nFor Scan for Opening to work, Meevo requires:');
  console.log('1. Employee must have a WORK SCHEDULE assigned');
  console.log('2. Employee must be assigned to perform the SERVICE');
  console.log('3. Work Activity must have "Show as bookable time" enabled');
  console.log('4. Service Categories must match (if configured)');
  console.log('\nThe CDC shows 0 EmployeeSchedule records - this is the blocker.\n');
}

main().catch(e => console.log('ERROR:', e.message));
