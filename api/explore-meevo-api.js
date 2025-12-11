/**
 * Keep It Cut - Meevo API Explorer
 *
 * Discovers available API endpoints, especially for:
 * - Cancel appointment
 * - Update appointment / Mark running late
 * - Reschedule appointment
 *
 * Usage: node explore-meevo-api.js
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

let results = {
  working: [],
  notFound: [],
  errors: []
};

async function getToken() {
  const response = await axios.post(CONFIG.AUTH_URL, {
    client_id: CONFIG.CLIENT_ID,
    client_secret: CONFIG.CLIENT_SECRET
  });
  return response.data.access_token;
}

async function tryEndpoint(token, method, endpoint, data = null, contentType = 'application/json') {
  const url = CONFIG.API_URL + endpoint;
  const config = {
    method,
    url,
    headers: {
      'Authorization': 'Bearer ' + token,
      'Content-Type': contentType
    },
    validateStatus: function() { return true; } // Don't throw on errors
  };

  if (data) {
    config.data = data;
  }

  try {
    const response = await axios(config);
    return {
      status: response.status,
      data: response.data,
      success: response.status >= 200 && response.status < 300
    };
  } catch (e) {
    return {
      status: 0,
      error: e.message,
      success: false
    };
  }
}

async function exploreEndpoints(token) {
  console.log('\n' + '='.repeat(70));
  console.log('  MEEVO API ENDPOINT DISCOVERY');
  console.log('='.repeat(70) + '\n');

  // Common REST patterns for appointment management
  const endpoints = [
    // Appointment CRUD
    { method: 'GET', path: '/appointments?TenantId=4&LocationId=5' },
    { method: 'GET', path: '/appointment?TenantId=4&LocationId=5' },
    { method: 'GET', path: '/bookings?TenantId=4&LocationId=5' },

    // Cancel patterns
    { method: 'POST', path: '/cancel/appointment?TenantId=4&LocationId=5' },
    { method: 'POST', path: '/appointment/cancel?TenantId=4&LocationId=5' },
    { method: 'DELETE', path: '/appointment/{id}?TenantId=4&LocationId=5' },
    { method: 'DELETE', path: '/book/appointment/{id}?TenantId=4&LocationId=5' },
    { method: 'POST', path: '/book/cancel?TenantId=4&LocationId=5' },
    { method: 'POST', path: '/unbook?TenantId=4&LocationId=5' },

    // Update/Reschedule patterns
    { method: 'PUT', path: '/appointment/{id}?TenantId=4&LocationId=5' },
    { method: 'PATCH', path: '/appointment/{id}?TenantId=4&LocationId=5' },
    { method: 'POST', path: '/reschedule?TenantId=4&LocationId=5' },
    { method: 'POST', path: '/appointment/reschedule?TenantId=4&LocationId=5' },
    { method: 'POST', path: '/book/reschedule?TenantId=4&LocationId=5' },
    { method: 'POST', path: '/book/move?TenantId=4&LocationId=5' },

    // Status update patterns
    { method: 'POST', path: '/appointment/status?TenantId=4&LocationId=5' },
    { method: 'PATCH', path: '/appointment/status?TenantId=4&LocationId=5' },
    { method: 'POST', path: '/appointment/checkin?TenantId=4&LocationId=5' },
    { method: 'POST', path: '/appointment/checkout?TenantId=4&LocationId=5' },
    { method: 'POST', path: '/appointment/noshow?TenantId=4&LocationId=5' },
    { method: 'POST', path: '/appointment/confirm?TenantId=4&LocationId=5' },
    { method: 'POST', path: '/appointment/arrived?TenantId=4&LocationId=5' },
    { method: 'POST', path: '/book/confirm?TenantId=4&LocationId=5' },

    // CDC entities
    { method: 'GET', path: '/cdc/entity/Appointment/changes?tenantid=4&locationid=5&StartDate=2025-01-01&PageNumber=0&ItemsPerPage=10' },
    { method: 'GET', path: '/cdc/entity/AppointmentStatus/changes?tenantid=4&locationid=5&StartDate=2025-01-01&PageNumber=0&ItemsPerPage=10' },

    // Other useful endpoints
    { method: 'GET', path: '/clients?TenantId=4&LocationId=5' },
    { method: 'GET', path: '/services?TenantId=4&LocationId=5' },
    { method: 'GET', path: '/employees?TenantId=4&LocationId=5' },
    { method: 'GET', path: '/locations?TenantId=4' },

    // Notification/communication endpoints
    { method: 'POST', path: '/notification?TenantId=4&LocationId=5' },
    { method: 'POST', path: '/message?TenantId=4&LocationId=5' },
    { method: 'POST', path: '/sms?TenantId=4&LocationId=5' },

    // Swagger/OpenAPI
    { method: 'GET', path: '/swagger' },
    { method: 'GET', path: '/swagger.json' },
    { method: 'GET', path: '/api-docs' },
    { method: 'GET', path: '/openapi' },
    { method: 'GET', path: '/openapi.json' },
    { method: 'GET', path: '/docs' }
  ];

  for (const ep of endpoints) {
    process.stdout.write(ep.method + ' ' + ep.path.split('?')[0] + '... ');

    const result = await tryEndpoint(token, ep.method, ep.path);

    if (result.success) {
      console.log('✅ ' + result.status);
      results.working.push({
        method: ep.method,
        path: ep.path,
        status: result.status,
        sample: JSON.stringify(result.data).slice(0, 200)
      });
    } else if (result.status === 404) {
      console.log('❌ 404');
      results.notFound.push({ method: ep.method, path: ep.path });
    } else {
      console.log('⚠️ ' + result.status + ' - ' + (result.data?.error?.message || result.error || ''));
      results.errors.push({
        method: ep.method,
        path: ep.path,
        status: result.status,
        error: result.data?.error?.message || result.error
      });
    }
  }
}

async function exploreWithAppointmentId(token, appointmentId) {
  console.log('\n' + '='.repeat(70));
  console.log('  TESTING WITH APPOINTMENT ID: ' + appointmentId);
  console.log('='.repeat(70) + '\n');

  const endpoints = [
    { method: 'GET', path: '/appointment/' + appointmentId + '?TenantId=4&LocationId=5' },
    { method: 'GET', path: '/book/appointment/' + appointmentId + '?TenantId=4&LocationId=5' },
    { method: 'DELETE', path: '/appointment/' + appointmentId + '?TenantId=4&LocationId=5' },
    { method: 'DELETE', path: '/book/appointment/' + appointmentId + '?TenantId=4&LocationId=5' },
    { method: 'PATCH', path: '/appointment/' + appointmentId + '?TenantId=4&LocationId=5' },
    { method: 'POST', path: '/cancel/appointment/' + appointmentId + '?TenantId=4&LocationId=5' },
    { method: 'POST', path: '/book/cancel/' + appointmentId + '?TenantId=4&LocationId=5' }
  ];

  for (const ep of endpoints) {
    process.stdout.write(ep.method + ' ' + ep.path.split('?')[0] + '... ');
    const result = await tryEndpoint(token, ep.method, ep.path);

    if (result.success) {
      console.log('✅ ' + result.status);
      results.working.push({
        method: ep.method,
        path: ep.path,
        status: result.status,
        sample: JSON.stringify(result.data).slice(0, 200)
      });
    } else if (result.status === 404) {
      console.log('❌ 404');
    } else {
      console.log('⚠️ ' + result.status + ' - ' + (result.data?.error?.message || ''));
    }
  }
}

async function printReport() {
  console.log('\n' + '='.repeat(70));
  console.log('  API DISCOVERY REPORT');
  console.log('='.repeat(70) + '\n');

  console.log('WORKING ENDPOINTS (' + results.working.length + '):');
  results.working.forEach(function(e) {
    console.log('  ✅ ' + e.method + ' ' + e.path.split('?')[0]);
    if (e.sample) {
      console.log('     Sample: ' + e.sample.slice(0, 100) + '...');
    }
  });

  console.log('\nERROR RESPONSES (' + results.errors.length + '):');
  results.errors.slice(0, 10).forEach(function(e) {
    console.log('  ⚠️ ' + e.method + ' ' + e.path.split('?')[0] + ' -> ' + e.status);
    if (e.error) {
      console.log('     Error: ' + e.error.slice(0, 80));
    }
  });

  console.log('\nNOT FOUND (' + results.notFound.length + '):');
  results.notFound.slice(0, 10).forEach(function(e) {
    console.log('  ❌ ' + e.method + ' ' + e.path.split('?')[0]);
  });
}

async function main() {
  try {
    console.log('Getting OAuth2 token...');
    const token = await getToken();
    console.log('✅ Token obtained\n');

    await exploreEndpoints(token);

    // Try to get an appointment ID to test with
    console.log('\nLooking for an existing appointment ID...');
    const cdcResult = await tryEndpoint(
      token,
      'GET',
      '/cdc/entity/Appointment/changes?tenantid=4&locationid=5&StartDate=2020-01-01&PageNumber=0&ItemsPerPage=5'
    );

    if (cdcResult.success && cdcResult.data?.data?.length > 0) {
      const appointmentId = cdcResult.data.data[0].Id;
      console.log('Found appointment: ' + appointmentId);
      await exploreWithAppointmentId(token, appointmentId);
    } else {
      console.log('No appointments found to test with');
    }

    await printReport();

    console.log('\n' + '='.repeat(70));
    console.log('  NOTES FOR IMPLEMENTATION');
    console.log('='.repeat(70));
    console.log('\n1. Working endpoints can be used directly');
    console.log('2. 404s mean the endpoint doesnt exist');
    console.log('3. Other errors may need different params/body');
    console.log('4. Check Meevo API docs for additional endpoints');
    console.log('\n');

  } catch (e) {
    console.log('Fatal error:', e.message);
  }
}

main();
