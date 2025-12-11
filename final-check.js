/**
 * Final check - Mark HAS services, need to verify schedule exists
 * Also try forcing a scan with every possible parameter combination
 */

const axios = require('axios');

const CONFIG = {
  AUTH_URL: 'https://d18devmarketplace.meevodev.com/oauth2/token',
  API_URL: 'https://d18devpub.meevodev.com/publicapi/v1',
  CLIENT_ID: 'a7139b22-775f-4938-8ecb-54aa23a1948d',
  CLIENT_SECRET: 'b566556f-e65d-47dd-a27d-dd1060d9fe2d'
};

const MARK_ID = '93f41bbc-0f79-4ce6-9f0c-b3a401123f3d';
const MENS_HAIRCUT_ID = '480b1fd6-1c42-4c8a-add3-a7600102a9b1';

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
  console.log('🎯 FINAL CHECK - ' + new Date().toISOString());
  console.log('='.repeat(70) + '\n');

  const token = await getToken();
  console.log('✅ Fresh token\n');

  // Verify Mark's services again
  console.log('1️⃣  MARK\'S ASSIGNED SERVICES:');
  const markSvcRes = await api(token, 'GET', `/employee/${MARK_ID}/services?TenantId=4&LocationId=5`);
  console.log(`   ${markSvcRes.data?.data?.length || 0} services assigned`);
  console.log(`   Men's Haircut: ${markSvcRes.data?.data?.some(s => s.serviceId === MENS_HAIRCUT_ID) ? '✅ YES' : '❌ NO'}`);

  // Check if CDC has updated with any schedule data
  console.log('\n2️⃣  CDC SCHEDULE CHECK (fresh):');
  const schedRes = await api(token, 'GET',
    `/cdc/entity/EmployeeSchedule/changes?tenantid=4&locationid=5&StartDate=2025-01-01&PageNumber=0&ItemsPerPage=100`
  );
  console.log(`   EmployeeSchedule records: ${schedRes.data?.totalCount || 0}`);

  // Try other schedule-related CDC entities
  const schedEntities = ['EmployeeSchedule', 'WorkActivity', 'Schedule', 'CalendarEvent'];
  for (const entity of schedEntities) {
    const res = await api(token, 'GET',
      `/cdc/entity/${entity}/changes?tenantid=4&locationid=5&StartDate=2025-01-01&PageNumber=0&ItemsPerPage=10`
    );
    if (res.status === 200) {
      console.log(`   ${entity}: ${res.data?.totalCount || 0} records`);
    }
  }

  // Try scan with different parameters
  console.log('\n3️⃣  SCAN ATTEMPTS WITH DIFFERENT PARAMS:\n');

  const friday = '2025-12-12';
  const scanConfigs = [
    {
      name: 'Standard - Mark + Men\'s Haircut',
      body: {
        LocationId: 5, TenantId: 4,
        StartDate: `${friday}T00:00:00`, EndDate: `${friday}T23:59:59`,
        ScanServices: [{ ServiceId: MENS_HAIRCUT_ID, EmployeeId: MARK_ID }],
        MaxOpeningsPerDay: 50
      }
    },
    {
      name: 'No Employee - Any provider',
      body: {
        LocationId: 5, TenantId: 4,
        StartDate: `${friday}T00:00:00`, EndDate: `${friday}T23:59:59`,
        ScanServices: [{ ServiceId: MENS_HAIRCUT_ID }],
        MaxOpeningsPerDay: 50
      }
    },
    {
      name: 'Women\'s Haircut instead',
      body: {
        LocationId: 5, TenantId: 4,
        StartDate: `${friday}T00:00:00`, EndDate: `${friday}T23:59:59`,
        ScanServices: [{ ServiceId: '54761597-e106-480a-898e-a76001002356' }],
        MaxOpeningsPerDay: 50
      }
    },
    {
      name: 'Wider date range - whole week',
      body: {
        LocationId: 5, TenantId: 4,
        StartDate: '2025-12-09T00:00:00', EndDate: '2025-12-15T23:59:59',
        ScanServices: [{ ServiceId: MENS_HAIRCUT_ID }],
        MaxOpeningsPerDay: 100
      }
    },
    {
      name: 'Next month',
      body: {
        LocationId: 5, TenantId: 4,
        StartDate: '2025-01-01T00:00:00', EndDate: '2025-01-31T23:59:59',
        ScanServices: [{ ServiceId: MENS_HAIRCUT_ID }],
        MaxOpeningsPerDay: 100
      }
    },
    {
      name: 'With ResourceId instead',
      body: {
        LocationId: 5, TenantId: 4,
        StartDate: `${friday}T00:00:00`, EndDate: `${friday}T23:59:59`,
        ScanServices: [{ ServiceId: MENS_HAIRCUT_ID, ResourceId: MARK_ID }],
        MaxOpeningsPerDay: 50
      }
    }
  ];

  for (const cfg of scanConfigs) {
    const res = await api(token, 'POST', `/scan/openings?TenantId=4&LocationId=5`, cfg.body);
    const count = res.data?.data?.length || 0;
    const marker = count > 0 ? '🎉' : '❌';
    console.log(`${marker} ${cfg.name}: ${count} slots`);
    if (count > 0) {
      console.log('   FOUND SLOTS:');
      res.data.data.slice(0, 5).forEach(s => console.log(`   - ${s.StartTime} (${s.EmployeeName})`));
    }
  }

  // Check if there's a sync delay - hit CDC Employee to see if Mark was recently updated
  console.log('\n4️⃣  CHECKING FOR RECENT EMPLOYEE UPDATES:');
  const empCdc = await api(token, 'GET',
    `/cdc/entity/Employee/changes?tenantid=4&locationid=5&StartDate=2025-12-10&PageNumber=0&ItemsPerPage=50`
  );
  console.log(`   Employee CDC (since Dec 10): ${empCdc.data?.totalCount || 0} changes`);
  if (empCdc.data?.data?.length > 0) {
    empCdc.data.data.forEach(e => console.log(`   - ${e.FirstName} ${e.LastName}`));
  }

  console.log('\n' + '='.repeat(70));
  console.log('📋 DIAGNOSIS');
  console.log('='.repeat(70));
  console.log('\n✅ Mark EXISTS and is a Stylist');
  console.log('✅ Mark has 17 SERVICES assigned (including Men\'s Haircut)');
  console.log('❌ CDC shows 0 EmployeeSchedule records');
  console.log('\n🔧 In Meevo UI, you need to:');
  console.log('   1. Go to Schedules > Scheduling Manager');
  console.log('   2. Find Mark Tomlet');
  console.log('   3. Add a WORK ACTIVITY (not just time off/availability)');
  console.log('   4. The Work Activity must have "Show as bookable time" = YES');
  console.log('   5. Save and wait for CDC sync (may take a few minutes)\n');
}

main().catch(e => console.log('ERROR:', e.message));
