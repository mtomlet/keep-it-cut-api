/**
 * Deep exploration of /book/* endpoints since that's where booking lives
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

async function tryEndpoint(token, method, path) {
  try {
    const response = await axios({
      method,
      url: CONFIG.API_URL + path,
      headers: { 'Authorization': 'Bearer ' + token },
      validateStatus: function() { return true; }
    });
    return { status: response.status, data: response.data };
  } catch (e) {
    return { status: 0, error: e.message };
  }
}

async function main() {
  const token = await getToken();
  console.log('Token obtained\n');

  console.log('='.repeat(60));
  console.log('  EXPLORING /book/* ENDPOINTS');
  console.log('='.repeat(60) + '\n');

  // All possible /book/ variations
  const bookEndpoints = [
    '/book',
    '/book/service',
    '/book/appointment',
    '/book/appointments',
    '/book/cancel',
    '/book/reschedule',
    '/book/update',
    '/book/modify',
    '/book/status',
    '/book/confirm',
    '/book/noshow',
    '/book/checkin',
    '/book/checkout',
    '/book/arrived',
    '/book/late',
    '/book/runninglate'
  ];

  const methods = ['GET', 'POST', 'DELETE', 'PATCH', 'PUT'];

  for (const endpoint of bookEndpoints) {
    const path = endpoint + '?TenantId=' + CONFIG.TENANT_ID + '&LocationId=' + CONFIG.LOCATION_ID;
    console.log('\n' + endpoint);

    for (const method of methods) {
      const result = await tryEndpoint(token, method, path);
      const marker = result.status === 200 || result.status === 201 ? '✅' :
                     result.status === 404 ? '❌' :
                     result.status === 405 ? '🚫' : '⚠️';
      const info = result.status !== 404 && result.status !== 405 ?
                   ' - ' + (result.data?.error?.message || JSON.stringify(result.data).slice(0, 50)) : '';
      console.log('  ' + method.padEnd(6) + ' ' + marker + ' ' + result.status + info);
    }
  }

  // Try the scan endpoint variations
  console.log('\n\n' + '='.repeat(60));
  console.log('  EXPLORING /scan/* ENDPOINTS');
  console.log('='.repeat(60) + '\n');

  const scanEndpoints = [
    '/scan',
    '/scan/openings',
    '/scan/availability',
    '/scan/slots',
    '/scan/appointments'
  ];

  for (const endpoint of scanEndpoints) {
    const path = endpoint + '?TenantId=' + CONFIG.TENANT_ID + '&LocationId=' + CONFIG.LOCATION_ID;
    console.log('\n' + endpoint);

    for (const method of ['GET', 'POST']) {
      const result = await tryEndpoint(token, method, path);
      const marker = result.status === 200 || result.status === 201 ? '✅' : result.status === 404 ? '❌' : '⚠️';
      console.log('  ' + method.padEnd(6) + ' ' + marker + ' ' + result.status);
    }
  }

  // Try CDC entity types
  console.log('\n\n' + '='.repeat(60));
  console.log('  EXPLORING CDC ENTITY TYPES');
  console.log('='.repeat(60) + '\n');

  const entityTypes = [
    'Appointment',
    'Client',
    'Employee',
    'Service',
    'Location',
    'Schedule',
    'EmployeeSchedule',
    'Transaction',
    'Invoice',
    'Payment',
    'Ticket',
    'TicketItem',
    'AppointmentCancel',
    'AppointmentNote',
    'ClientNote'
  ];

  for (const entity of entityTypes) {
    const path = '/cdc/entity/' + entity + '/changes?tenantid=' + CONFIG.TENANT_ID + '&locationid=' + CONFIG.LOCATION_ID + '&StartDate=2025-01-01&PageNumber=0&ItemsPerPage=1';
    const result = await tryEndpoint(token, 'GET', path);
    const marker = result.status === 200 ? '✅' : '❌';
    const count = result.data?.data?.length || 0;
    console.log('  ' + entity.padEnd(20) + ' ' + marker + ' ' + result.status + (result.status === 200 ? ' (' + count + ' records)' : ''));
  }

  console.log('\n\nDone!');
}

main().catch(function(e) { console.log('Error:', e.message); });
