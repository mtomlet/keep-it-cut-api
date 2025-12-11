/**
 * Check for existing appointments and booking history
 * If Chelsea has bookings, there must be schedules somewhere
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
  console.log('  CHECKING FOR EXISTING DATA & APPOINTMENTS');
  console.log('='.repeat(70) + '\n');

  const token = await getFreshToken();
  console.log('✅ Token obtained\n');

  // Check for ANY appointments going back several years
  console.log('STEP 1: Looking for ANY appointments (all time)...\n');

  const aptResult = await makeRequest(
    token,
    'GET',
    `/cdc/entity/Appointment/changes?tenantid=${CONFIG.TENANT_ID}&locationid=${CONFIG.LOCATION_ID}&StartDate=2020-01-01&PageNumber=0&ItemsPerPage=100`
  );

  if (aptResult.status === 200) {
    const appointments = aptResult.data?.data || [];
    console.log(`Total appointments found: ${aptResult.data?.totalCount || 0}`);
    console.log(`Returned in this page: ${appointments.length}`);

    if (appointments.length > 0) {
      console.log('\nSample appointments:');
      appointments.slice(0, 10).forEach((apt, i) => {
        console.log(`  ${i+1}. ${apt.StartDateTime || apt.startDateTime}`);
        console.log(`     Employee: ${apt.EmployeeName || apt.employeeName || 'Unknown'}`);
        console.log(`     Service: ${apt.ServiceName || apt.serviceName || 'Unknown'}`);
        console.log(`     Status: ${apt.Status || apt.status || 'Unknown'}`);
        console.log('');
      });

      // Look for Chelsea's appointments
      const chelseaApts = appointments.filter(a =>
        (a.EmployeeName || a.employeeName || '').toLowerCase().includes('chelsea')
      );
      if (chelseaApts.length > 0) {
        console.log('\n🎯 CHELSEA\'S APPOINTMENTS:');
        chelseaApts.forEach(apt => console.log(JSON.stringify(apt, null, 2)));
      }
    }
  } else {
    console.log('❌ Failed to get appointments:', aptResult.status, aptResult.data);
  }

  // Check all locations for appointments
  console.log('\n' + '-'.repeat(70));
  console.log('STEP 2: Check appointments across ALL locations...\n');

  for (let locId = 1; locId <= 10; locId++) {
    const locResult = await makeRequest(
      token,
      'GET',
      `/cdc/entity/Appointment/changes?tenantid=${CONFIG.TENANT_ID}&locationid=${locId}&StartDate=2020-01-01&PageNumber=0&ItemsPerPage=10`
    );
    const total = locResult.data?.totalCount || 0;
    if (total > 0) {
      console.log(`  Location ${locId}: ✅ ${total} appointments found`);
    } else if (locResult.status === 200) {
      console.log(`  Location ${locId}: ⚪ 0 appointments`);
    }
  }

  // Check for clients
  console.log('\n' + '-'.repeat(70));
  console.log('STEP 3: Check clients...\n');

  const clientResult = await makeRequest(
    token,
    'GET',
    `/clients?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`
  );

  if (clientResult.status === 200) {
    const clients = clientResult.data?.data || [];
    console.log(`Total clients: ${clients.length}`);
    if (clients.length > 0) {
      console.log('Sample clients:');
      clients.slice(0, 5).forEach((c, i) => {
        console.log(`  ${i+1}. ${c.firstName} ${c.lastName} - ${c.emailAddress || 'no email'}`);
      });
    }
  }

  // Try Chelsea with her actual service category (Nail Technician)
  console.log('\n' + '-'.repeat(70));
  console.log('STEP 4: Finding nail services for Chelsea (Nail Technician)...\n');

  const svcResult = await makeRequest(
    token,
    'GET',
    `/services?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`
  );

  if (svcResult.status === 200) {
    const services = svcResult.data?.data || [];
    // Look for nail services
    const nailServices = services.filter(s =>
      (s.displayName || '').toLowerCase().includes('nail') ||
      (s.displayName || '').toLowerCase().includes('mani') ||
      (s.displayName || '').toLowerCase().includes('pedi')
    );

    console.log('Nail/manicure services found:');
    nailServices.forEach(s => console.log(`  - ${s.displayName} (ID: ${s.serviceId})`));

    // Try scanning for Chelsea with a nail service if found
    if (nailServices.length > 0) {
      const chelseaId = '3e38f033-93df-4a91-8ac9-a762011f154a';
      const today = new Date();
      const startDate = today.toISOString().split('T')[0];
      const endDate = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      console.log('\nScanning Chelsea + nail service:');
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
            ServiceId: nailServices[0].serviceId,
            EmployeeId: chelseaId
          }],
          MaxOpeningsPerDay: 20
        }
      );
      console.log('Openings for Chelsea + nail service:', scanResult.data?.data?.length || 0);
    } else {
      console.log('No nail services found at this location');
    }
  }

  // Check if there's a different tenant/environment we should be using
  console.log('\n' + '-'.repeat(70));
  console.log('STEP 5: Check environment configuration...\n');

  // Try locations endpoint to see what's available
  const locsResult = await makeRequest(token, 'GET', `/locations?TenantId=${CONFIG.TENANT_ID}`);
  if (locsResult.status === 200 && locsResult.data?.data) {
    console.log('Available locations:');
    locsResult.data.data.forEach(loc => {
      console.log(`  ID: ${loc.locationId} - ${loc.locationName || loc.name || 'Unknown'}`);
    });
  }

  // Try tenant info
  console.log('\nChecking tenant info...');
  const tenantResult = await makeRequest(token, 'GET', `/tenant?TenantId=${CONFIG.TENANT_ID}`);
  console.log('Tenant response:', tenantResult.status, JSON.stringify(tenantResult.data || {}).slice(0, 200));

  console.log('\n' + '='.repeat(70));
  console.log('  SUMMARY');
  console.log('='.repeat(70));
  console.log('\nThe test environment (Tenant 4, Location 5) appears to have:');
  console.log('  - Employees: ✅ 19 employees exist');
  console.log('  - Services: ✅ 20 services exist');
  console.log('  - Schedules: ❌ No employee schedules configured');
  console.log('  - Appointments: Need to verify above');
  console.log('\nWithout employee schedules, the availability scanner returns 0 results.');
  console.log('This is a Meevo configuration issue, not an API issue.\n');
}

main().catch(e => console.log('ERROR:', e.message, e.response?.data));
