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

  // Get all clients
  const response = await axios.get(
    `${CONFIG.API_URL}/clients?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`,
    { headers: { 'Authorization': `Bearer ${token}` } }
  );

  console.log('Response status:', response.status);
  console.log('Response data type:', typeof response.data);
  console.log('Response data:', JSON.stringify(response.data, null, 2));

  const clients = response.data?.data || [];
  console.log('\n\nNumber of clients:', clients.length);

  // Find phone +17577123977
  const phone = '+17577123977';
  const normalized = phone.replace(/\D/g, '').slice(-10);
  console.log('\nLooking for phone:', normalized);

  for (const client of clients) {
    const clientPhone = (client.primaryPhoneNumber || '').replace(/\D/g, '').slice(-10);
    if (clientPhone === normalized) {
      console.log('\n✅ FOUND CLIENT:');
      console.log(JSON.stringify(client, null, 2));
      break;
    }
  }
}

main().catch(e => console.error('Error:', e.message));
