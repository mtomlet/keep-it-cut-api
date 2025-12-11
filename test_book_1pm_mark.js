/**
 * Test booking at 1PM with Mark Tomlet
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

async function findMarkTomlet(token) {
  console.log('🔍 Looking for Mark Tomlet...');
  const response = await axios.get(
    `${CONFIG.API_URL}/employees?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`,
    { headers: { 'Authorization': `Bearer ${token}` } }
  );

  const employees = response.data?.data || [];
  const mark = employees.find(emp =>
    emp.firstName?.toLowerCase().includes('mark') &&
    emp.lastName?.toLowerCase().includes('tomlet')
  );

  if (mark) {
    console.log(`✅ Found: ${mark.firstName} ${mark.lastName} (ID: ${mark.id})`);
    return mark.id;
  }

  console.log('⚠️  Mark Tomlet not found, using first employee');
  return employees[0]?.id;
}

async function getClient(token) {
  console.log('🔍 Getting client...');
  const response = await axios.get(
    `${CONFIG.API_URL}/clients?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`,
    { headers: { 'Authorization': `Bearer ${token}` } }
  );

  const client = response.data?.data?.[0];
  if (client) {
    console.log(`✅ Client: ${client.firstName} ${client.lastName} (ID: ${client.clientId})`);
    return client.clientId;
  }

  throw new Error('No clients found');
}

async function getHaircutService(token) {
  console.log('🔍 Getting haircut service...');
  const response = await axios.get(
    `${CONFIG.API_URL}/services?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`,
    { headers: { 'Authorization': `Bearer ${token}` } }
  );

  const services = response.data?.data || [];
  const haircut = services.find(s => s.displayName?.toLowerCase().includes('haircut')) || services[0];

  if (haircut) {
    console.log(`✅ Service: ${haircut.displayName} (ID: ${haircut.serviceId})`);
    return haircut.serviceId;
  }

  throw new Error('No services found');
}

async function bookAt1PM(token, clientId, serviceId, employeeId) {
  console.log('\n📅 BOOKING APPOINTMENT AT 1PM');

  // Build date/time for tomorrow at 1PM (13:00)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(13, 0, 0, 0); // 1PM
  const startTime = tomorrow.toISOString().slice(0, 19) + '-07:00';

  console.log(`   Date/Time: ${startTime}`);
  console.log(`   Client: ${clientId}`);
  console.log(`   Service: ${serviceId}`);
  console.log(`   Employee: ${employeeId}`);

  const bookingData = new URLSearchParams({
    ServiceId: serviceId,
    StartTime: startTime,
    ClientId: clientId,
    EmployeeId: employeeId
  });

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

  return response.data;
}

async function main() {
  console.log('='.repeat(60));
  console.log('  BOOKING TEST: 1PM with Mark Tomlet');
  console.log('='.repeat(60) + '\n');

  try {
    const token = await getToken();
    console.log('✅ Token obtained\n');

    const employeeId = await findMarkTomlet(token);
    const clientId = await getClient(token);
    const serviceId = await getHaircutService(token);

    const result = await bookAt1PM(token, clientId, serviceId, employeeId);

    console.log('\n✅ SUCCESS!');
    console.log('Response:', JSON.stringify(result, null, 2));

  } catch (error) {
    console.log('\n❌ FAILED:', error.message);
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Error:', error.response.data);
    }
  }
}

main();
