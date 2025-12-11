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

  // Create client
  const clientData = {
    FirstName: "John",
    LastName: "Tomlet",
    Email: "johntomlet@gmail.com",
    MobilePhone: "7577123977",
    ObjectState: 2026,  // Active
    OnlineBookingAccess: true
  };

  console.log('Creating client with data:');
  console.log(JSON.stringify(clientData, null, 2));

  try {
    const response = await axios.post(
      `${CONFIG.API_URL}/client?TenantId=${CONFIG.TENANT_ID}&LocationId=${CONFIG.LOCATION_ID}`,
      clientData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('\n✅ SUCCESS!');
    console.log('Response status:', response.status);
    console.log('Response data structure:');
    console.log(JSON.stringify(response.data, null, 2));

    // Check for ID fields
    const data = response.data;
    console.log('\n--- ID EXTRACTION ---');
    console.log('data.id:', data.id);
    console.log('data.clientId:', data.clientId);
    console.log('data.data:', data.data);
    if (data.data) {
      console.log('data.data.id:', data.data.id);
      console.log('data.data.clientId:', data.data.clientId);
    }

  } catch (error) {
    console.log('\n❌ FAILED');
    console.log('Status:', error.response?.status);
    console.log('Error:', JSON.stringify(error.response?.data, null, 2));
  }
}

main();
