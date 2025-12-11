const axios = require('axios');

const CONFIG = {
  AUTH_URL: 'https://d18devmarketplace.meevodev.com/oauth2/token',
  API_URL: 'https://d18devpub.meevodev.com/publicapi/v1',
  CLIENT_ID: 'a7139b22-775f-4938-8ecb-54aa23a1948d',
  CLIENT_SECRET: 'b566556f-e65d-47dd-a27d-dd1060d9fe2d',
  TENANT_ID: '4',
  LOCATION_ID: '5'
};

async function main() {
  // Get token
  const tokenRes = await axios.post(CONFIG.AUTH_URL, {
    client_id: CONFIG.CLIENT_ID,
    client_secret: CONFIG.CLIENT_SECRET
  });
  const token = tokenRes.data.access_token;

  // Get services
  const response = await axios.get(
    `${CONFIG.API_URL}/services?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`,
    { headers: { 'Authorization': `Bearer ${token}` } }
  );

  console.log('Response status:', response.status);
  console.log('Response type:', typeof response.data);
  console.log('Response text length:', response.data ? JSON.stringify(response.data).length : 0);

  if (!response.data || (typeof response.data === 'string' && response.data.trim() === '')) {
    console.log('❌ Empty response!');
    return;
  }

  const services = response.data?.data || [];
  console.log('\nNumber of services:', services.length);

  console.log('\nFirst 5 services:');
  services.slice(0, 5).forEach((svc, i) => {
    console.log(`${i + 1}. ${svc.displayName} (ID: ${svc.serviceId})`);
  });
}

main().catch(e => console.error('Error:', e.message));
