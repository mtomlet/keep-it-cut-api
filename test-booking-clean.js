/**
 * Keep It Cut - Clean Booking Test
 * Tests booking with correct field names and known working IDs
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

async function getToken() {
  const response = await axios.post(CONFIG.AUTH_URL, {
    client_id: CONFIG.CLIENT_ID,
    client_secret: CONFIG.CLIENT_SECRET
  });
  return response.data.access_token;
}

async function findDataForBooking(token) {
  console.log('📊 GATHERING BOOKING DATA\n');

  // Get first client
  const clientsRes = await axios.get(
    `${CONFIG.API_URL}/clients?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`,
    { headers: { 'Authorization': `Bearer ${token}` } }
  );
  const client = clientsRes.data?.data?.[0];
  console.log(`✅ Client: ${client.firstName} ${client.lastName} (${client.clientId})`);

  // Get first service
  const servicesRes = await axios.get(
    `${CONFIG.API_URL}/services?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`,
    { headers: { 'Authorization': `Bearer ${token}` } }
  );
  const service = servicesRes.data?.data?.[0];
  console.log(`✅ Service: ${service.displayName} (${service.serviceId})`);

  // Get first employee
  const employeesRes = await axios.get(
    `${CONFIG.API_URL}/employees?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`,
    { headers: { 'Authorization': `Bearer ${token}` } }
  );
  const employees = employeesRes.data?.data || [];
  const employee = employees[0];
  console.log(`✅ Employee: ${employee?.firstName || 'N/A'} ${employee?.lastName || ''} (${employee?.id})`);

  return { client, service, employee };
}

async function scanOpenings(token, serviceId) {
  console.log('\n🔍 SCANNING FOR OPENINGS\n');

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dateStr = tomorrow.toISOString().split('T')[0];

  console.log(`   Date: ${dateStr}`);
  console.log(`   Service: ${serviceId}`);

  const scanRequest = {
    LocationId: parseInt(CONFIG.LOCATION_ID),
    TenantId: parseInt(CONFIG.TENANT_ID),
    StartDate: `${dateStr}T00:00:00`,
    EndDate: `${dateStr}T23:59:59`,
    ScanServices: [{ ServiceId: serviceId }],
    MaxOpeningsPerDay: 20
  };

  try {
    const response = await axios.post(
      `${CONFIG.API_URL}/scan/openings?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`,
      scanRequest,
      { headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } }
    );

    const openings = response.data;
    console.log(`\n   Result: ${Array.isArray(openings) ? openings.length + ' openings' : typeof openings}`);

    if (Array.isArray(openings) && openings.length > 0) {
      console.log('\n   First 3 openings:');
      openings.slice(0, 3).forEach((o, i) => {
        console.log(`   ${i + 1}. ${JSON.stringify(o)}`);
      });
      return openings[0];
    }

    // If empty array, check response structure
    console.log('   Full response:', JSON.stringify(response.data, null, 2).slice(0, 500));
    return null;
  } catch (error) {
    console.log('   ❌ Error:', error.response?.status, error.response?.data || error.message);
    return null;
  }
}

async function bookAppointment(token, clientId, serviceId, startTime, employeeId) {
  console.log('\n📅 BOOKING APPOINTMENT\n');
  console.log(`   Client: ${clientId}`);
  console.log(`   Service: ${serviceId}`);
  console.log(`   Start: ${startTime}`);
  console.log(`   Employee: ${employeeId}`);

  // Meevo requires form-urlencoded for booking
  const bookingData = new URLSearchParams({
    ServiceId: serviceId,
    StartTime: startTime,
    ClientId: clientId,
    EmployeeId: employeeId
  });

  console.log('\n   Request body:', bookingData.toString());

  try {
    const response = await axios.post(
      `${CONFIG.API_URL}/book/service?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`,
      bookingData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );

    console.log('\n   🎉 SUCCESS!');
    console.log('   Response:', JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    console.log('\n   ❌ FAILED');
    console.log('   Status:', error.response?.status);
    console.log('   Error:', JSON.stringify(error.response?.data, null, 2));
    return null;
  }
}

async function main() {
  console.log('='.repeat(60));
  console.log('  KEEP IT CUT - BOOKING TEST');
  console.log('  TenantId: 4 | LocationId: 5');
  console.log('='.repeat(60) + '\n');

  try {
    const token = await getToken();
    console.log('✅ Token obtained\n');

    const { client, service, employee } = await findDataForBooking(token);

    const opening = await scanOpenings(token, service.serviceId);

    // Prepare booking time
    let startTime;
    let employeeId;

    if (opening) {
      startTime = opening.StartTime || opening.startTime;
      employeeId = opening.EmployeeId || opening.employeeId || employee?.id;
    } else {
      // Fallback: tomorrow at 10 AM
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(10, 0, 0, 0);
      startTime = tomorrow.toISOString().slice(0, 19) + '-07:00';
      employeeId = employee?.id;
    }

    console.log('\n   Final booking params:');
    console.log(`   - Start Time: ${startTime}`);
    console.log(`   - Employee ID: ${employeeId}`);

    // Book it
    const result = await bookAppointment(
      token,
      client.clientId,
      service.serviceId,
      startTime,
      employeeId
    );

    console.log('\n' + '='.repeat(60));
    if (result) {
      console.log('  ✅ BOOKING TEST PASSED - Check Meevo dashboard!');
    } else {
      console.log('  ❌ BOOKING TEST FAILED - See error above');
    }
    console.log('='.repeat(60) + '\n');

  } catch (error) {
    console.log('\nFATAL ERROR:', error.message);
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Data:', error.response.data);
    }
  }
}

main();
