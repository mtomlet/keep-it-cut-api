/**
 * AGGRESSIVE TEST - Try EVERYTHING to get Mark's availability
 */

const axios = require('axios');

const CONFIG = {
  AUTH_URL: 'https://d18devmarketplace.meevodev.com/oauth2/token',
  API_URL: 'https://d18devpub.meevodev.com/publicapi/v1',
  CLIENT_ID: 'a7139b22-775f-4938-8ecb-54aa23a1948d',
  CLIENT_SECRET: 'b566556f-e65d-47dd-a27d-dd1060d9fe2d'
};

const MARK_ID = '93f41bbc-0f79-4ce6-9f0c-b3a401123f3d';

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
  console.log('🔥 CRACKING THIS NOW - ' + new Date().toISOString());
  console.log('='.repeat(70) + '\n');

  const token = await getToken();
  console.log('✅ Fresh token\n');

  // Friday Dec 12, 2025
  const friday = '2025-12-12';

  // Get ALL services first
  console.log('1️⃣  GETTING ALL SERVICES...\n');
  for (const loc of [3, 4, 5]) {
    const svcRes = await api(token, 'GET', `/services?TenantId=4&LocationId=${loc}`);
    const services = svcRes.data?.data || [];
    console.log(`Location ${loc}: ${services.length} services`);
    if (services.length > 0 && loc === 5) {
      console.log('Services at Location 5:');
      services.forEach(s => console.log(`  - ${s.displayName} (${s.serviceId})`));
    }
  }

  // Get all employees and find Mark in each location
  console.log('\n2️⃣  FINDING MARK IN ALL LOCATIONS...\n');
  let markLocation = null;
  for (const loc of [3, 4, 5, 6, 7, 8, 9, 10]) {
    const empRes = await api(token, 'GET', `/employees?TenantId=4&LocationId=${loc}`);
    if (empRes.status === 200) {
      const emps = empRes.data?.data || [];
      const mark = emps.find(e => e.firstName?.toLowerCase() === 'mark' && e.lastName?.toLowerCase() === 'tomlet');
      if (mark) {
        console.log(`✅ MARK FOUND at Location ${loc}!`);
        console.log(`   ID: ${mark.id}`);
        console.log(`   Categories: ${mark.employeeCategories?.map(c => c.employeeCategoryDisplayName).join(', ')}`);
        markLocation = loc;
      }
    }
  }

  // Try EVERY service with Mark at his location
  console.log('\n3️⃣  TRYING EVERY SERVICE WITH MARK...\n');
  const svcRes = await api(token, 'GET', `/services?TenantId=4&LocationId=5`);
  const allServices = svcRes.data?.data || [];

  for (const svc of allServices) {
    const scanRes = await api(token, 'POST', `/scan/openings?TenantId=4&LocationId=5`, {
      LocationId: 5,
      TenantId: 4,
      StartDate: `${friday}T00:00:00`,
      EndDate: `${friday}T23:59:59`,
      ScanServices: [{ ServiceId: svc.serviceId, EmployeeId: MARK_ID }],
      MaxOpeningsPerDay: 50
    });
    const count = scanRes.data?.data?.length || 0;
    if (count > 0) {
      console.log(`🎉 ${svc.displayName}: ${count} SLOTS FOUND!`);
      scanRes.data.data.slice(0, 5).forEach(s => console.log(`   ${s.StartTime}`));
    }
  }

  // Try WITHOUT employee filter - any stylist
  console.log('\n4️⃣  SCANNING WITHOUT EMPLOYEE FILTER (ANY PROVIDER)...\n');
  for (const loc of [3, 4, 5]) {
    for (const svc of allServices.slice(0, 5)) {
      const scanRes = await api(token, 'POST', `/scan/openings?TenantId=4&LocationId=${loc}`, {
        LocationId: loc,
        TenantId: 4,
        StartDate: `${friday}T00:00:00`,
        EndDate: `${friday}T23:59:59`,
        ScanServices: [{ ServiceId: svc.serviceId }],
        MaxOpeningsPerDay: 20
      });
      const openings = scanRes.data?.data || [];
      if (openings.length > 0) {
        console.log(`🎉 Location ${loc} - ${svc.displayName}: ${openings.length} slots!`);
        openings.slice(0, 3).forEach(s => console.log(`   ${s.StartTime} - ${s.EmployeeName}`));
      }
    }
  }

  // Try different date formats
  console.log('\n5️⃣  TRYING DIFFERENT DATE FORMATS...\n');
  const dateFormats = [
    { start: '2025-12-12T00:00:00', end: '2025-12-12T23:59:59' },
    { start: '2025-12-12T00:00:00-07:00', end: '2025-12-12T23:59:59-07:00' },
    { start: '2025-12-12T00:00:00-05:00', end: '2025-12-12T23:59:59-05:00' },
    { start: '2025-12-12T00:00:00Z', end: '2025-12-12T23:59:59Z' },
    { start: '2025-12-12T06:00:00', end: '2025-12-12T22:00:00' },
  ];

  for (const fmt of dateFormats) {
    const scanRes = await api(token, 'POST', `/scan/openings?TenantId=4&LocationId=5`, {
      LocationId: 5,
      TenantId: 4,
      StartDate: fmt.start,
      EndDate: fmt.end,
      ScanServices: [{ ServiceId: allServices[0]?.serviceId }],
      MaxOpeningsPerDay: 20
    });
    const count = scanRes.data?.data?.length || 0;
    console.log(`${fmt.start} -> ${count} slots`);
    if (count > 0) {
      console.log('  🎉 FOUND SLOTS!');
      scanRes.data.data.slice(0, 3).forEach(s => console.log(`   ${s.StartTime}`));
    }
  }

  // Check for wider date range
  console.log('\n6️⃣  CHECKING WIDER DATE RANGE (Next 30 days)...\n');
  const today = new Date().toISOString().split('T')[0];
  const in30days = new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0];

  for (const loc of [3, 4, 5]) {
    const scanRes = await api(token, 'POST', `/scan/openings?TenantId=4&LocationId=${loc}`, {
      LocationId: loc,
      TenantId: 4,
      StartDate: `${today}T00:00:00`,
      EndDate: `${in30days}T23:59:59`,
      ScanServices: [{ ServiceId: allServices[0]?.serviceId }],
      MaxOpeningsPerDay: 100
    });
    const openings = scanRes.data?.data || [];
    console.log(`Location ${loc} (next 30 days): ${openings.length} total slots`);
    if (openings.length > 0) {
      console.log('  🎉 SLOTS FOUND!');
      const byDate = {};
      openings.forEach(s => {
        const date = s.StartTime?.split('T')[0];
        byDate[date] = (byDate[date] || 0) + 1;
      });
      Object.entries(byDate).slice(0, 10).forEach(([d, c]) => console.log(`   ${d}: ${c} slots`));
    }
  }

  // Check CDC for schedule changes
  console.log('\n7️⃣  CHECKING CDC FOR RECENT SCHEDULE CHANGES...\n');
  const cdcRes = await api(token, 'GET',
    `/cdc/entity/EmployeeSchedule/changes?tenantid=4&locationid=5&StartDate=2025-12-01&PageNumber=0&ItemsPerPage=100`
  );
  console.log('EmployeeSchedule CDC status:', cdcRes.status);
  console.log('Total records:', cdcRes.data?.totalCount || 0);
  if (cdcRes.data?.data?.length > 0) {
    console.log('Schedule records:');
    cdcRes.data.data.forEach(s => console.log('  ', JSON.stringify(s).slice(0, 150)));
  }

  // Try the book/client services endpoint
  console.log('\n8️⃣  CHECKING BOOK ENDPOINTS...\n');

  // Get appointment categories
  const catRes = await api(token, 'GET', `/book/appointmentCategories?TenantId=4&LocationId=5`);
  console.log('Appointment categories:', catRes.data?.data?.length || 0);

  // Check if there are any existing appointments we can learn from
  const aptRes = await api(token, 'GET',
    `/cdc/entity/Appointment/changes?tenantid=4&locationid=5&StartDate=2025-12-01&PageNumber=0&ItemsPerPage=50`
  );
  console.log('Recent appointments:', aptRes.data?.totalCount || 0);
  if (aptRes.data?.data?.length > 0) {
    console.log('Appointment data:');
    aptRes.data.data.forEach(a => console.log('  ', JSON.stringify(a).slice(0, 200)));
  }

  console.log('\n' + '='.repeat(70));
  console.log('DONE - Check above for any 🎉 results');
  console.log('='.repeat(70));
}

main().catch(e => console.log('FATAL:', e.message, e.response?.data));
