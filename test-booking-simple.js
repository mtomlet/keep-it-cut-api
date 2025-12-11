/**
 * Keep It Cut - Simple Booking Test
 *
 * Uses known working IDs to test booking at Location 5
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

// Known IDs from previous tests
const KNOWN_IDS = {
  // From Location 5 employee list (Mark Tomlet)
  EMPLOYEE_ID: '93f41bbc-0f79-4ce6-9f0c-b3a401123f3d', // Mark Tomlet
  // Service ID from services list
  SERVICE_ID: '480b1fd6-1c42-4c8a-add3-a7600102a9b1'  // Men's Haircut (hopefully exists at L5 too)
};

async function getToken() {
  console.log('🔐 Getting OAuth2 token...');
  const response = await axios.post(CONFIG.AUTH_URL, {
    client_id: CONFIG.CLIENT_ID,
    client_secret: CONFIG.CLIENT_SECRET
  });
  console.log('✅ Token obtained\n');
  return response.data.access_token;
}

async function getOrCreateClient(token) {
  console.log('👤 Getting clients from Location 5...');

  // Try the non-CDC endpoint first
  try {
    const response = await axios.get(
      `${CONFIG.API_URL}/clients?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const clients = response.data?.data || [];
    console.log(`   Found ${clients.length} clients\n`);

    if (clients.length > 0) {
      const client = clients[0];
      console.log(`   Using client: ${client.firstName || client.FirstName} ${client.lastName || client.LastName}`);
      console.log(`   Client ID: ${client.id || client.Id}\n`);
      return client.id || client.Id;
    }
  } catch (error) {
    console.log('   Note: /clients endpoint returned:', error.response?.status || error.message);
  }

  // Create a new client
  console.log('   Creating new test client...');
  const timestamp = Date.now();
  const newClient = {
    FirstName: 'VoiceAgent',
    LastName: `Test${timestamp}`,
    Email: `voicetest${timestamp}@keepitcut.com`,
    MobilePhone: `480${String(timestamp).slice(-7)}`
  };

  try {
    const response = await axios.post(
      `${CONFIG.API_URL}/client?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`,
      newClient,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('   ✅ Client created!');
    console.log('   Response:', JSON.stringify(response.data, null, 2));
    return response.data?.id || response.data?.Id || response.data;
  } catch (error) {
    console.log('   ❌ Failed to create client:', error.response?.status);
    console.log('   Error:', JSON.stringify(error.response?.data, null, 2));
    return null;
  }
}

async function getServices(token) {
  console.log('📋 Getting services...');
  try {
    const response = await axios.get(
      `${CONFIG.API_URL}/services?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const services = response.data?.data || [];
    console.log(`   Found ${services.length} services\n`);

    if (services.length > 0) {
      console.log('   First 5 services:');
      services.slice(0, 5).forEach((s, i) => {
        console.log(`   ${i + 1}. ${s.name || s.Name || 'Unnamed'} (ID: ${s.id || s.Id})`);
      });
      console.log('');
      return services[0]?.id || services[0]?.Id || KNOWN_IDS.SERVICE_ID;
    }

    return KNOWN_IDS.SERVICE_ID;
  } catch (error) {
    console.log('   Using fallback service ID:', KNOWN_IDS.SERVICE_ID);
    return KNOWN_IDS.SERVICE_ID;
  }
}

async function scanOpenings(token, serviceId) {
  console.log('🔍 Scanning for openings...');

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dateStr = tomorrow.toISOString().split('T')[0];

  const scanRequest = {
    LocationId: parseInt(CONFIG.LOCATION_ID),
    TenantId: parseInt(CONFIG.TENANT_ID),
    StartDate: `${dateStr}T00:00:00`,
    EndDate: `${dateStr}T23:59:59`,
    ScanServices: [{
      ServiceId: serviceId
    }],
    MaxOpeningsPerDay: 20
  };

  console.log(`   Date: ${dateStr}`);
  console.log(`   Service ID: ${serviceId}`);

  try {
    const response = await axios.post(
      `${CONFIG.API_URL}/scan/openings?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`,
      scanRequest,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('   ✅ Scan completed');
    console.log('   Response type:', typeof response.data);
    console.log('   Response:', JSON.stringify(response.data, null, 2).slice(0, 500));
    return response.data;
  } catch (error) {
    console.log('   ❌ Scan failed:', error.response?.status);
    console.log('   Error:', JSON.stringify(error.response?.data, null, 2));
    return null;
  }
}

async function bookAppointment(token, serviceId, clientId, startTime, employeeId) {
  console.log('\n📅 BOOKING APPOINTMENT');
  console.log('='.repeat(50));
  console.log(`   Service ID: ${serviceId}`);
  console.log(`   Client ID: ${clientId}`);
  console.log(`   Start Time: ${startTime}`);
  console.log(`   Employee ID: ${employeeId}`);

  const bookingData = new URLSearchParams({
    ServiceId: serviceId,
    StartTime: startTime,
    ClientId: clientId,
    EmployeeId: employeeId
  });

  console.log('\n   Request body (form-urlencoded):');
  console.log('   ' + bookingData.toString());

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

    console.log('\n   🎉 BOOKING SUCCESSFUL!');
    console.log('   Response:', JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    console.log('\n   ❌ BOOKING FAILED');
    console.log('   Status:', error.response?.status);
    console.log('   Error:', JSON.stringify(error.response?.data, null, 2));
    return null;
  }
}

async function main() {
  console.log('=' .repeat(70));
  console.log('   KEEP IT CUT - SIMPLE BOOKING TEST');
  console.log('   TenantId: 4 | LocationId: 5');
  console.log('=' .repeat(70));
  console.log('');

  try {
    const token = await getToken();

    // Get or create a client
    const clientId = await getOrCreateClient(token);
    if (!clientId) {
      console.log('❌ Cannot proceed without a client ID');
      return;
    }

    // Get services
    const serviceId = await getServices(token);

    // Scan for openings
    const openings = await scanOpenings(token, serviceId);

    // Prepare booking time
    let startTime;
    let employeeId = KNOWN_IDS.EMPLOYEE_ID;

    if (openings && Array.isArray(openings) && openings.length > 0) {
      startTime = openings[0].StartTime || openings[0].startTime;
      employeeId = openings[0].EmployeeId || openings[0].employeeId || employeeId;
    } else {
      // Use tomorrow at 10 AM
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(10, 0, 0, 0);
      startTime = tomorrow.toISOString().slice(0, 19) + '-07:00';
    }

    console.log('\n   Using start time:', startTime);
    console.log('   Using employee:', employeeId);

    // Book it!
    await bookAppointment(token, serviceId, clientId, startTime, employeeId);

    console.log('\n' + '=' .repeat(70));
    console.log('   TEST COMPLETE - Check Meevo dashboard!');
    console.log('=' .repeat(70));

  } catch (error) {
    console.log('FATAL ERROR:', error.message);
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Data:', error.response.data);
    }
  }
}

main();
