/**
 * Check Mark Tomlet's availability for Friday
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

// Mark Tomlet's employee ID
const MARK_ID = '93f41bbc-0f79-4ce6-9f0c-b3a401123f3d';
const MENS_HAIRCUT_ID = '480b1fd6-1c42-4c8a-add3-a7600102a9b1';

async function main() {
  console.log('='.repeat(60));
  console.log('  CHECKING MARK TOMLET\'S AVAILABILITY FOR FRIDAY');
  console.log('='.repeat(60) + '\n');

  // Get fresh token
  const authRes = await axios.post(CONFIG.AUTH_URL, {
    client_id: CONFIG.CLIENT_ID,
    client_secret: CONFIG.CLIENT_SECRET
  });
  const token = authRes.data.access_token;
  console.log('✅ Fresh token obtained\n');

  // Calculate this Friday and next Friday
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0=Sun, 1=Mon, ..., 5=Fri
  const daysUntilFriday = (5 - dayOfWeek + 7) % 7 || 7; // days until next Friday

  const thisFriday = new Date(today);
  thisFriday.setDate(today.getDate() + daysUntilFriday);

  const nextFriday = new Date(thisFriday);
  nextFriday.setDate(thisFriday.getDate() + 7);

  const fridayStr = thisFriday.toISOString().split('T')[0];
  const nextFridayStr = nextFriday.toISOString().split('T')[0];

  console.log('This Friday:', fridayStr);
  console.log('Next Friday:', nextFridayStr);
  console.log('');

  // First, verify Mark exists
  console.log('Verifying Mark Tomlet...');
  const empRes = await axios.get(
    `${CONFIG.API_URL}/employees?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`,
    { headers: { 'Authorization': `Bearer ${token}` } }
  );

  const mark = empRes.data?.data?.find(e => e.id === MARK_ID);
  if (mark) {
    console.log(`✅ Found: ${mark.firstName} ${mark.lastName}`);
    console.log(`   ID: ${mark.id}`);
    console.log(`   Categories: ${mark.employeeCategories?.map(c => c.employeeCategoryDisplayName).join(', ')}`);
  } else {
    console.log('❌ Mark Tomlet not found!');
    return;
  }

  // Check Mark's schedule via CDC
  console.log('\nChecking if Mark has schedules configured...');
  const schedRes = await axios.get(
    `${CONFIG.API_URL}/cdc/entity/EmployeeSchedule/changes?tenantid=${CONFIG.TENANT_ID}&locationid=${CONFIG.LOCATION_ID}&StartDate=2020-01-01&PageNumber=0&ItemsPerPage=100`,
    { headers: { 'Authorization': `Bearer ${token}` }, validateStatus: () => true }
  );

  const allSchedules = schedRes.data?.data || [];
  const markSchedules = allSchedules.filter(s => s.EmployeeId === MARK_ID);
  console.log(`Total schedules in system: ${schedRes.data?.totalCount || 0}`);
  console.log(`Mark's schedules: ${markSchedules.length}`);

  // Scan for Mark's availability on Friday
  console.log('\n' + '-'.repeat(60));
  console.log('SCANNING MARK\'S AVAILABILITY FOR FRIDAY...\n');

  const scanRequest = {
    LocationId: parseInt(CONFIG.LOCATION_ID),
    TenantId: parseInt(CONFIG.TENANT_ID),
    StartDate: `${fridayStr}T00:00:00`,
    EndDate: `${fridayStr}T23:59:59`,
    ScanServices: [{
      ServiceId: MENS_HAIRCUT_ID,
      EmployeeId: MARK_ID
    }],
    MaxOpeningsPerDay: 50
  };

  console.log('Request:', JSON.stringify(scanRequest, null, 2));

  const scanRes = await axios.post(
    `${CONFIG.API_URL}/scan/openings?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`,
    scanRequest,
    { headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }, validateStatus: () => true }
  );

  console.log('\nResponse status:', scanRes.status);
  const openings = scanRes.data?.data || [];
  console.log('Openings found:', openings.length);

  if (openings.length > 0) {
    console.log('\n🎉 MARK\'S AVAILABLE SLOTS ON FRIDAY:');
    openings.forEach((slot, i) => {
      console.log(`  ${i+1}. ${slot.StartTime}`);
    });
  } else {
    console.log('\n⚠️  NO AVAILABILITY for Mark on Friday');
    console.log('\nFull API response:');
    console.log(JSON.stringify(scanRes.data, null, 2));
  }

  // Also try scanning without employee filter to see if ANYONE is available
  console.log('\n' + '-'.repeat(60));
  console.log('CHECKING IF ANYONE IS AVAILABLE ON FRIDAY...\n');

  const anyoneRequest = {
    LocationId: parseInt(CONFIG.LOCATION_ID),
    TenantId: parseInt(CONFIG.TENANT_ID),
    StartDate: `${fridayStr}T00:00:00`,
    EndDate: `${fridayStr}T23:59:59`,
    ScanServices: [{ ServiceId: MENS_HAIRCUT_ID }],
    MaxOpeningsPerDay: 20
  };

  const anyoneRes = await axios.post(
    `${CONFIG.API_URL}/scan/openings?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`,
    anyoneRequest,
    { headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }, validateStatus: () => true }
  );

  const anyOpenings = anyoneRes.data?.data || [];
  console.log('Any barber available on Friday:', anyOpenings.length, 'slots');

  if (anyOpenings.length > 0) {
    console.log('Available with:');
    const byEmployee = {};
    anyOpenings.forEach(s => {
      byEmployee[s.EmployeeName || 'Unknown'] = (byEmployee[s.EmployeeName || 'Unknown'] || 0) + 1;
    });
    Object.entries(byEmployee).forEach(([name, count]) => {
      console.log(`  - ${name}: ${count} slots`);
    });
  }

  console.log('\n' + '='.repeat(60));
  console.log('  RESULT');
  console.log('='.repeat(60));

  if (openings.length === 0 && markSchedules.length === 0) {
    console.log('\n❌ Mark has NO SCHEDULES configured in Meevo.');
    console.log('   You need to set up his working hours in the Meevo UI first.');
    console.log('   Go to: Schedule > Employee Schedules > Mark Tomlet');
    console.log('   Add his working hours for Friday.\n');
  }
}

main().catch(e => {
  console.log('ERROR:', e.message);
  if (e.response) console.log('Response:', e.response.data);
});
