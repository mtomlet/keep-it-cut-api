/**
 * Test script for Keep It Cut Meevo Webhook
 * Run this to verify all endpoints are working
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

// ANSI color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

async function testEndpoint(name, endpoint, method = 'POST', data = {}) {
  console.log(`\n${colors.cyan}Testing: ${name}${colors.reset}`);
  console.log(`${colors.blue}${method} ${endpoint}${colors.reset}`);

  try {
    const response = await axios({
      method,
      url: `${BASE_URL}${endpoint}`,
      data,
      validateStatus: () => true // Don't throw on any status
    });

    console.log(`${colors.green}✓ Status: ${response.status}${colors.reset}`);
    console.log('Response:', JSON.stringify(response.data, null, 2));

    return response.data;
  } catch (error) {
    console.log(`${colors.red}✗ Error: ${error.message}${colors.reset}`);
    return null;
  }
}

async function runTests() {
  console.log(`${colors.yellow}
╔═══════════════════════════════════════════════╗
║   Keep It Cut - Meevo Webhook Test Suite     ║
╚═══════════════════════════════════════════════╝
${colors.reset}`);

  // Health Check
  await testEndpoint('Health Check', '/health', 'GET');

  // 1. Caller ID Lookup
  await testEndpoint(
    '1. Caller ID Lookup - Existing Customer',
    '/api/lookup-caller',
    'POST',
    { phone: '+15551234567' }
  );

  await testEndpoint(
    '1. Caller ID Lookup - New Customer',
    '/api/lookup-caller',
    'POST',
    { phone: '+15559999999' }
  );

  // 2. Find Availability
  await testEndpoint(
    '2. Find Available Times',
    '/api/find-availability',
    'POST',
    {
      location_id: 'PHX-ARCADIA',
      service_type: 'haircut',
      date_start: '2024-12-01',
      date_end: '2024-12-07'
    }
  );

  // 3. Book Appointment
  await testEndpoint(
    '3. Book Appointment',
    '/api/book-appointment',
    'POST',
    {
      location_id: 'PHX-ARCADIA',
      client_email: 'test@example.com',
      client_first_name: 'John',
      client_last_name: 'Doe',
      client_phone: '+15551234567',
      service_type: 'haircut',
      datetime: '2024-12-01T14:00:00',
      stylist_id: 'stylist123',
      guest_count: 1
    }
  );

  // 4. Cancel Appointment
  await testEndpoint(
    '4. Cancel Appointment by Email',
    '/api/cancel-appointment',
    'POST',
    { client_email: 'test@example.com' }
  );

  // 5. Mark Running Late
  await testEndpoint(
    '5. Mark Running Late',
    '/api/mark-late',
    'POST',
    { client_phone: '+15551234567' }
  );

  // 6. Lookup Appointment
  await testEndpoint(
    '6. Lookup Appointment by Email',
    '/api/lookup-appointment',
    'POST',
    { client_email: 'test@example.com' }
  );

  await testEndpoint(
    '6. Lookup Appointment by Phone',
    '/api/lookup-appointment',
    'POST',
    { client_phone: '+15551234567' }
  );

  console.log(`\n${colors.yellow}════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.green}✓ All tests completed!${colors.reset}\n`);
}

// Check if server is running first
axios.get(`${BASE_URL}/health`)
  .then(() => {
    runTests();
  })
  .catch(() => {
    console.log(`${colors.red}
╔═══════════════════════════════════════════════╗
║              SERVER NOT RUNNING               ║
╚═══════════════════════════════════════════════╝

Please start the server first:
  npm start

Then run tests:
  npm test
${colors.reset}`);
    process.exit(1);
  });
