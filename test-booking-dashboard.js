/**
 * Keep It Cut - Test Booking Dashboard Verification
 *
 * This script tests the full booking flow against Meevo's test environment
 * and verifies that appointments appear in the dashboard.
 *
 * Usage: node test-booking-dashboard.js
 *
 * Credentials: TenantId 4, LocationId 5
 */

const axios = require('axios');

// Meevo Test Environment Configuration
const CONFIG = {
  AUTH_URL: 'https://d18devmarketplace.meevodev.com/oauth2/token',
  API_URL: 'https://d18devpub.meevodev.com/publicapi/v1',
  CLIENT_ID: 'a7139b22-775f-4938-8ecb-54aa23a1948d',
  CLIENT_SECRET: 'b566556f-e65d-47dd-a27d-dd1060d9fe2d',
  TENANT_ID: '4',
  LOCATION_ID: '5'
};

// ==================== HELPER FUNCTIONS ====================

async function getToken() {
  console.log('🔐 Getting OAuth2 token...');
  const response = await axios.post(CONFIG.AUTH_URL, {
    client_id: CONFIG.CLIENT_ID,
    client_secret: CONFIG.CLIENT_SECRET
  });
  console.log('✅ Token obtained\n');
  return response.data.access_token;
}

async function makeRequest(token, method, endpoint, data = null, contentType = 'application/json') {
  const config = {
    method,
    url: `${CONFIG.API_URL}${endpoint}`,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': contentType
    }
  };

  if (data) {
    config.data = data;
  }

  return axios(config);
}

function formatDate(date) {
  return date.toISOString().split('T')[0];
}

// ==================== DISCOVERY FUNCTIONS ====================

async function getServices(token) {
  console.log('📋 Finding available services...');
  try {
    const response = await makeRequest(
      token,
      'GET',
      `/cdc/entity/Service/changes?tenantid=${CONFIG.TENANT_ID}&locationid=${CONFIG.LOCATION_ID}&StartDate=2020-01-01&PageNumber=0&ItemsPerPage=50`
    );

    const services = response.data?.data || [];
    console.log(`   Found ${services.length} services\n`);

    if (services.length > 0) {
      console.log('   Available Services:');
      services.slice(0, 10).forEach((svc, idx) => {
        console.log(`   ${idx + 1}. ${svc.Name || 'Unnamed'} (ID: ${svc.Id})`);
      });
      console.log('');
    }

    return services;
  } catch (error) {
    console.log('   ❌ Error getting services:', error.response?.data || error.message);
    return [];
  }
}

async function getEmployees(token) {
  console.log('👨‍💼 Finding employees at Location 5...');
  try {
    const response = await makeRequest(
      token,
      'GET',
      `/cdc/entity/Employee/changes?tenantid=${CONFIG.TENANT_ID}&locationid=${CONFIG.LOCATION_ID}&StartDate=2020-01-01&PageNumber=0&ItemsPerPage=50`
    );

    const employees = response.data?.data || [];
    console.log(`   Found ${employees.length} employees\n`);

    if (employees.length > 0) {
      console.log('   Employees:');
      employees.slice(0, 10).forEach((emp, idx) => {
        console.log(`   ${idx + 1}. ${emp.FirstName || ''} ${emp.LastName || ''} (ID: ${emp.Id})`);
      });
      console.log('');
    }

    return employees;
  } catch (error) {
    console.log('   ❌ Error getting employees:', error.response?.data || error.message);
    return [];
  }
}

async function getClients(token) {
  console.log('👤 Finding existing clients...');
  try {
    const response = await makeRequest(
      token,
      'GET',
      `/cdc/entity/Client/changes?tenantid=${CONFIG.TENANT_ID}&locationid=${CONFIG.LOCATION_ID}&StartDate=2020-01-01&PageNumber=0&ItemsPerPage=50`
    );

    const clients = response.data?.data || [];
    console.log(`   Found ${clients.length} clients\n`);

    if (clients.length > 0) {
      console.log('   Clients:');
      clients.slice(0, 5).forEach((client, idx) => {
        console.log(`   ${idx + 1}. ${client.FirstName || ''} ${client.LastName || ''} (ID: ${client.Id})`);
        console.log(`      Phone: ${client.MobilePhone || client.HomePhone || 'N/A'}`);
      });
      console.log('');
    }

    return clients;
  } catch (error) {
    console.log('   ❌ Error getting clients:', error.response?.data || error.message);
    return [];
  }
}

async function getExistingAppointments(token) {
  console.log('📅 Finding existing appointments...');
  try {
    const response = await makeRequest(
      token,
      'GET',
      `/cdc/entity/Appointment/changes?tenantid=${CONFIG.TENANT_ID}&locationid=${CONFIG.LOCATION_ID}&StartDate=2020-01-01&PageNumber=0&ItemsPerPage=50`
    );

    const appointments = response.data?.data || [];
    console.log(`   Found ${appointments.length} appointments\n`);

    if (appointments.length > 0) {
      console.log('   Recent Appointments:');
      appointments.slice(0, 5).forEach((appt, idx) => {
        console.log(`   ${idx + 1}. ID: ${appt.Id}`);
        console.log(`      Client: ${appt.ClientFirstName || 'N/A'} ${appt.ClientLastName || ''}`);
        console.log(`      Date: ${appt.StartDateTime || 'N/A'}`);
        console.log(`      Status: ${appt.Status || 'N/A'}`);
      });
      console.log('');
    }

    return appointments;
  } catch (error) {
    console.log('   ❌ Error getting appointments:', error.response?.data || error.message);
    return [];
  }
}

// ==================== AVAILABILITY CHECK ====================

async function scanOpenings(token, serviceId) {
  console.log('🔍 Scanning for available appointment slots...');

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const weekLater = new Date();
  weekLater.setDate(weekLater.getDate() + 7);

  const scanRequest = {
    LocationId: parseInt(CONFIG.LOCATION_ID),
    TenantId: parseInt(CONFIG.TENANT_ID),
    StartDate: `${formatDate(tomorrow)}T00:00:00`,
    EndDate: `${formatDate(weekLater)}T23:59:59`,
    ScanServices: [{
      ServiceId: serviceId
    }],
    MaxOpeningsPerDay: 10
  };

  console.log(`   Date range: ${formatDate(tomorrow)} to ${formatDate(weekLater)}`);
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

    const openings = response.data || [];
    console.log(`\n   ✅ Found ${Array.isArray(openings) ? openings.length : 0} available slots\n`);

    if (Array.isArray(openings) && openings.length > 0) {
      console.log('   First 5 available slots:');
      openings.slice(0, 5).forEach((slot, idx) => {
        console.log(`   ${idx + 1}. ${slot.StartTime || slot.startTime || 'Unknown time'}`);
        console.log(`      Employee: ${slot.EmployeeName || slot.employeeName || slot.EmployeeId || 'Any'}`);
      });
      console.log('');
    }

    return openings;
  } catch (error) {
    console.log('   ❌ Error scanning openings:');
    console.log('   Status:', error.response?.status);
    console.log('   Data:', JSON.stringify(error.response?.data, null, 2));
    return [];
  }
}

// ==================== BOOKING ====================

async function createClient(token) {
  console.log('👤 Creating a test client...');

  const timestamp = Date.now();
  const newClient = {
    FirstName: 'Test',
    LastName: `Customer${timestamp}`,
    Email: `test${timestamp}@example.com`,
    MobilePhone: `555${String(timestamp).slice(-7)}`,
    Gender: 1
  };

  console.log(`   Name: ${newClient.FirstName} ${newClient.LastName}`);
  console.log(`   Email: ${newClient.Email}`);
  console.log(`   Phone: ${newClient.MobilePhone}`);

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

    console.log('\n   ✅ Client created successfully!');
    console.log('   Response:', JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    console.log('\n   ❌ Error creating client:');
    console.log('   Status:', error.response?.status);
    console.log('   Data:', JSON.stringify(error.response?.data, null, 2));
    return null;
  }
}

async function bookAppointment(token, serviceId, clientId, startTime, employeeId = null) {
  console.log('\n📅 BOOKING APPOINTMENT...');
  console.log('=' .repeat(50));

  // Format the start time with timezone
  let formattedTime = startTime;
  if (!startTime.includes('-05:00') && !startTime.includes('-07:00')) {
    formattedTime = startTime.slice(0, 19) + '-07:00'; // Arizona timezone
  }

  console.log(`   Service ID: ${serviceId}`);
  console.log(`   Client ID: ${clientId}`);
  console.log(`   Start Time: ${formattedTime}`);
  console.log(`   Employee ID: ${employeeId || 'Any available'}`);

  // Meevo booking uses form-urlencoded data!
  const bookingData = new URLSearchParams({
    ServiceId: serviceId,
    StartTime: formattedTime,
    ClientId: clientId
  });

  if (employeeId) {
    bookingData.append('EmployeeId', employeeId);
  }

  console.log('\n   Sending booking request (form-urlencoded)...');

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
    console.log('\n   ❌ BOOKING FAILED!');
    console.log('   Status:', error.response?.status);
    console.log('   Error:', JSON.stringify(error.response?.data, null, 2));
    return null;
  }
}

// ==================== MAIN TEST FLOW ====================

async function runTests() {
  console.log('=' .repeat(70));
  console.log('   KEEP IT CUT - MEEVO BOOKING TEST');
  console.log('   TenantId: 4 | LocationId: 5');
  console.log('=' .repeat(70));
  console.log('');

  try {
    // Step 1: Get token
    const token = await getToken();

    // Step 2: Discover what's in the system
    console.log('=' .repeat(70));
    console.log('   STEP 1: DISCOVERY - What\'s in the Meevo system?');
    console.log('=' .repeat(70));
    console.log('');

    const services = await getServices(token);
    const employees = await getEmployees(token);
    const clients = await getClients(token);
    const existingAppts = await getExistingAppointments(token);

    // Step 3: Pick a service for testing
    if (services.length === 0) {
      console.log('❌ No services found! Cannot proceed with booking test.');
      console.log('   Please create services in the Meevo dashboard first.');
      return;
    }

    // Look for a haircut service or use the first one
    const haircutService = services.find(s =>
      s.Name?.toLowerCase().includes('haircut') ||
      s.Name?.toLowerCase().includes('cut')
    ) || services[0];

    console.log('=' .repeat(70));
    console.log('   STEP 2: CHECK AVAILABILITY');
    console.log('=' .repeat(70));
    console.log('');
    console.log(`   Using service: ${haircutService.Name || 'Unknown'} (${haircutService.Id})`);
    console.log('');

    const openings = await scanOpenings(token, haircutService.Id);

    // Step 4: Create a test client if needed
    console.log('=' .repeat(70));
    console.log('   STEP 3: GET OR CREATE CLIENT');
    console.log('=' .repeat(70));
    console.log('');

    let clientId;
    if (clients.length > 0) {
      clientId = clients[0].Id;
      console.log(`   Using existing client: ${clients[0].FirstName} ${clients[0].LastName} (${clientId})`);
    } else {
      const newClient = await createClient(token);
      if (newClient?.Id || newClient?.id) {
        clientId = newClient.Id || newClient.id;
      } else {
        console.log('❌ Could not create or find a client. Cannot proceed.');
        return;
      }
    }

    // Step 5: Book an appointment
    console.log('\n' + '=' .repeat(70));
    console.log('   STEP 4: BOOK APPOINTMENT');
    console.log('=' .repeat(70));

    if (Array.isArray(openings) && openings.length > 0) {
      // Use the first available opening
      const slot = openings[0];
      const startTime = slot.StartTime || slot.startTime;
      const employeeId = slot.EmployeeId || slot.employeeId;

      await bookAppointment(token, haircutService.Id, clientId, startTime, employeeId);
    } else {
      // Try a fixed time tomorrow at 10 AM
      console.log('\n   No openings from scan - trying fixed time (tomorrow 10 AM)...');

      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(10, 0, 0, 0);
      const startTime = tomorrow.toISOString().slice(0, 19);

      const employeeId = employees.length > 0 ? employees[0].Id : null;

      await bookAppointment(token, haircutService.Id, clientId, startTime, employeeId);
    }

    // Step 6: Check if appointment was created
    console.log('\n' + '=' .repeat(70));
    console.log('   STEP 5: VERIFY - Check appointments again');
    console.log('=' .repeat(70));
    console.log('');

    await getExistingAppointments(token);

    console.log('=' .repeat(70));
    console.log('   TEST COMPLETE');
    console.log('=' .repeat(70));
    console.log('');
    console.log('👉 Now check your Meevo dashboard to verify the appointment appeared!');
    console.log('   Dashboard URL: https://d18devpub.meevodev.com');
    console.log('');

  } catch (error) {
    console.log('\n❌ FATAL ERROR:');
    console.log(error.message);
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Data:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

// Run the tests
runTests();
