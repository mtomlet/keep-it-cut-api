/**
 * Keep It Cut - Meevo API Webhook for Retell AI
 *
 * This webhook handles all Meevo API calls for the barber shop voice agent.
 * Retell AI calls these endpoints with simple parameters.
 *
 * IMPORTANT: Uses OAuth2 authentication (not simple Bearer token)
 */

const express = require('express');
const axios = require('axios');
require('dotenv').config();

const app = express();
app.use(express.json());

// ==================== CONFIGURATION ====================

const CONFIG = {
  // OAuth2 Authentication
  AUTH_URL: process.env.MEEVO_AUTH_URL || 'https://d18devmarketplace.meevodev.com/oauth2/token',
  API_URL: process.env.MEEVO_API_URL || 'https://d18devpub.meevodev.com/publicapi/v1',
  CLIENT_ID: process.env.MEEVO_CLIENT_ID || 'a7139b22-775f-4938-8ecb-54aa23a1948d',
  CLIENT_SECRET: process.env.MEEVO_CLIENT_SECRET || 'b566556f-e65d-47dd-a27d-dd1060d9fe2d',
  TENANT_ID: process.env.MEEVO_TENANT_ID || '4',
  DEFAULT_LOCATION_ID: process.env.MEEVO_DEFAULT_LOCATION_ID || '5'
};

// ==================== TOKEN MANAGEMENT ====================

let cachedToken = null;
let tokenExpiry = null;

async function getMeevoToken() {
  // Return cached token if still valid (with 5 min buffer)
  if (cachedToken && tokenExpiry && Date.now() < tokenExpiry - (5 * 60 * 1000)) {
    return cachedToken;
  }

  console.log('🔄 Getting fresh Meevo OAuth2 token...');

  try {
    const response = await axios.post(CONFIG.AUTH_URL, {
      client_id: CONFIG.CLIENT_ID,
      client_secret: CONFIG.CLIENT_SECRET
    }, {
      headers: { 'Content-Type': 'application/json' }
    });

    cachedToken = response.data.access_token;
    tokenExpiry = Date.now() + (response.data.expires_in * 1000);

    console.log('✅ Token obtained, expires in', response.data.expires_in, 'seconds');
    return cachedToken;
  } catch (error) {
    console.error('❌ Failed to get Meevo token:', error.response?.data || error.message);
    throw new Error('Failed to authenticate with Meevo');
  }
}

// Helper function to make authenticated Meevo API calls
async function callMeevoAPI(endpoint, method = 'GET', data = null, contentType = 'application/json', retries = 1) {
  const token = await getMeevoToken();

  try {
    const config = {
      method,
      url: `${CONFIG.API_URL}${endpoint}`,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': contentType
      }
    };

    if (data && method !== 'GET') {
      config.data = data;
    }

    const response = await axios(config);
    return { success: true, data: response.data };

  } catch (error) {
    // If token expired (401), retry once with fresh token
    if (error.response?.status === 401 && retries > 0) {
      console.log('⚠️ Token expired, refreshing and retrying...');
      cachedToken = null;
      return callMeevoAPI(endpoint, method, data, contentType, retries - 1);
    }

    console.error('❌ Meevo API Error:', error.response?.data || error.message);
    return {
      success: false,
      error: error.response?.data?.error?.message || error.response?.data?.message || error.message
    };
  }
}

// ==================== RETELL AI ENDPOINTS ====================

/**
 * 1. CALLER ID LOOKUP
 * Called automatically when a call comes in
 * POST /api/lookup-caller
 * Body: { "phone": "+15551234567" }
 */
app.post('/api/lookup-caller', async (req, res) => {
  const { phone, location_id } = req.body;
  const locationId = location_id || CONFIG.DEFAULT_LOCATION_ID;

  if (!phone) {
    return res.json({
      is_existing: false,
      message: 'No phone number provided'
    });
  }

  try {
    // Get clients from Meevo
    const result = await callMeevoAPI(
      `/clients?TenantId=${CONFIG.TENANT_ID}&LocationId=${locationId}`
    );

    if (result.success && result.data?.data) {
      // Normalize phone for comparison (remove non-digits)
      const normalizedPhone = phone.replace(/\D/g, '').slice(-10);

      // Find matching client by phone
      const client = result.data.data.find(c => {
        const clientPhone = (c.primaryPhoneNumber || '').replace(/\D/g, '').slice(-10);
        return clientPhone === normalizedPhone;
      });

      if (client) {
        return res.json({
          is_existing: true,
          client_id: client.clientId,
          first_name: client.firstName,
          last_name: client.lastName,
          email: client.emailAddress,
          phone: client.primaryPhoneNumber
        });
      }
    }

    // New caller
    return res.json({
      is_existing: false,
      message: 'New customer'
    });

  } catch (error) {
    console.error('Lookup error:', error);
    return res.json({
      is_existing: false,
      error: 'Lookup failed'
    });
  }
});

/**
 * 2. FIND AVAILABLE TIMES
 * POST /api/find-availability
 * Body: {
 *   "location_id": "5",
 *   "service_id": "uuid",
 *   "date_start": "2024-12-10",
 *   "date_end": "2024-12-17",
 *   "employee_id": "optional uuid"
 * }
 */
app.post('/api/find-availability', async (req, res) => {
  const {
    location_id,
    service_id,
    date_start,
    date_end,
    employee_id,
    max_per_day = 10
  } = req.body;

  const locationId = location_id || CONFIG.DEFAULT_LOCATION_ID;

  if (!service_id || !date_start || !date_end) {
    return res.json({
      success: false,
      error: 'Missing required fields: service_id, date_start, date_end'
    });
  }

  try {
    const scanRequest = {
      LocationId: parseInt(locationId),
      TenantId: parseInt(CONFIG.TENANT_ID),
      StartDate: `${date_start}T00:00:00`,
      EndDate: `${date_end}T23:59:59`,
      ScanServices: [{
        ServiceId: service_id,
        ...(employee_id && { EmployeeId: employee_id })
      }],
      MaxOpeningsPerDay: parseInt(max_per_day)
    };

    const result = await callMeevoAPI(
      `/scan/openings?TenantId=${CONFIG.TENANT_ID}&LocationId=${locationId}`,
      'POST',
      scanRequest
    );

    console.log('🔍 Meevo scan request:', JSON.stringify(scanRequest, null, 2));
    console.log('🔍 Meevo scan result:', JSON.stringify(result, null, 2));

    if (result.success) {
      const openings = result.data?.data || [];
      return res.json({
        success: true,
        available_slots: openings,
        total_openings: openings.length
      });
    } else {
      return res.json({
        success: false,
        available_slots: [],
        message: result.error || 'No availability found'
      });
    }
  } catch (error) {
    console.error('Availability error:', error);
    return res.json({
      success: false,
      available_slots: [],
      error: 'Failed to check availability'
    });
  }
});

/**
 * 3. BOOK APPOINTMENT
 * POST /api/book-appointment
 * Body: {
 *   "location_id": "5",
 *   "client_id": "uuid" (or client info for new client),
 *   "client_email": "customer@email.com",
 *   "client_first_name": "John",
 *   "client_last_name": "Doe",
 *   "client_phone": "+15551234567",
 *   "service_id": "uuid",
 *   "datetime": "2024-11-30T14:00:00",
 *   "employee_id": "uuid"
 * }
 */
app.post('/api/book-appointment', async (req, res) => {
  const {
    location_id,
    client_id,
    client_email,
    client_first_name,
    client_last_name,
    client_phone,
    service_id,
    datetime,
    employee_id
  } = req.body;

  const locationId = location_id || CONFIG.DEFAULT_LOCATION_ID;

  // Validate required fields
  if (!service_id || !datetime) {
    return res.json({
      success: false,
      error: 'Missing required fields: service_id, datetime'
    });
  }

  if (!client_id && (!client_email || !client_first_name || !client_last_name)) {
    return res.json({
      success: false,
      error: 'Missing client information'
    });
  }

  try {
    let bookingClientId = client_id;

    // If no client_id, create a new client first
    if (!bookingClientId) {
      const newClient = {
        FirstName: client_first_name,
        LastName: client_last_name,
        Email: client_email,
        MobilePhone: client_phone?.replace(/\D/g, '')
      };

      const clientResult = await callMeevoAPI(
        `/client?TenantId=${CONFIG.TENANT_ID}&LocationId=${locationId}`,
        'POST',
        newClient
      );

      if (clientResult.success) {
        bookingClientId = clientResult.data?.id || clientResult.data?.clientId;
        console.log('✅ Created new client:', bookingClientId);
      } else {
        return res.json({
          success: false,
          error: 'Failed to create client: ' + clientResult.error
        });
      }
    }

    // Format datetime with timezone if not present
    let formattedTime = datetime;
    if (!datetime.includes('-07:00') && !datetime.includes('-05:00') && !datetime.includes('Z')) {
      formattedTime = datetime.slice(0, 19) + '-07:00';
    }

    // IMPORTANT: Booking uses form-urlencoded, NOT JSON!
    const bookingData = new URLSearchParams({
      ServiceId: service_id,
      StartTime: formattedTime,
      ClientId: bookingClientId
    });

    if (employee_id) {
      bookingData.append('EmployeeId', employee_id);
    }

    const result = await callMeevoAPI(
      `/book/service?TenantId=${CONFIG.TENANT_ID}&LocationId=${locationId}`,
      'POST',
      bookingData.toString(),
      'application/x-www-form-urlencoded'
    );

    if (result.success) {
      return res.json({
        success: true,
        appointment_id: result.data?.appointmentId || result.data?.id,
        confirmation_code: result.data?.confirmationCode,
        status: 'confirmed',
        message: 'Appointment booked successfully'
      });
    } else {
      return res.json({
        success: false,
        error: result.error || 'Booking failed'
      });
    }
  } catch (error) {
    console.error('Booking error:', error);
    return res.json({
      success: false,
      error: 'Failed to book appointment'
    });
  }
});

/**
 * 4. CANCEL APPOINTMENT
 * POST /api/cancel-appointment
 * Body: {
 *   "appointment_service_id": "uuid",  (from lookup-appointment response)
 *   "concurrency_check": 12345678       (from lookup-appointment response)
 * }
 *
 * OR lookup by phone first:
 * Body: {
 *   "client_phone": "+15551234567"      (will cancel their next upcoming appointment)
 * }
 */
app.post('/api/cancel-appointment', async (req, res) => {
  const { appointment_service_id, concurrency_check, client_phone, client_email, location_id } = req.body;
  const locationId = location_id || CONFIG.DEFAULT_LOCATION_ID;

  try {
    let serviceId = appointment_service_id;
    let concurrency = concurrency_check;

    // If no direct IDs provided, lookup by phone/email first
    if (!serviceId && (client_phone || client_email)) {
      console.log('🔍 Looking up appointment to cancel...');

      // Find client
      const clientsResult = await callMeevoAPI(
        `/clients?TenantId=${CONFIG.TENANT_ID}&LocationId=${locationId}`
      );

      let clientId = null;
      if (clientsResult.success && clientsResult.data?.data) {
        const normalizedPhone = client_phone?.replace(/\D/g, '').slice(-10);
        const normalizedEmail = client_email?.toLowerCase();

        const client = clientsResult.data.data.find(c => {
          if (normalizedPhone) {
            const cPhone = (c.primaryPhoneNumber || '').replace(/\D/g, '').slice(-10);
            if (cPhone === normalizedPhone) return true;
          }
          if (normalizedEmail && c.emailAddress?.toLowerCase() === normalizedEmail) return true;
          return false;
        });

        if (client) clientId = client.clientId;
      }

      if (!clientId) {
        return res.json({
          success: false,
          error: 'No client found with that phone number or email'
        });
      }

      // Get their appointments
      const aptsResult = await callMeevoAPI(
        `/book/client/${clientId}/services?TenantId=${CONFIG.TENANT_ID}&LocationId=${locationId}`
      );

      if (!aptsResult.success || !aptsResult.data?.data?.length) {
        return res.json({
          success: false,
          error: 'No appointments found to cancel'
        });
      }

      // Get the next upcoming appointment
      const now = new Date();
      const upcoming = aptsResult.data.data
        .filter(a => !a.isCancelled && new Date(a.startTime) >= now)
        .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))[0];

      if (!upcoming) {
        return res.json({
          success: false,
          error: 'No upcoming appointments found to cancel'
        });
      }

      serviceId = upcoming.appointmentServiceId;
      concurrency = upcoming.concurrencyCheckDigits;
    }

    if (!serviceId || !concurrency) {
      return res.json({
        success: false,
        error: 'Missing appointment_service_id and concurrency_check, or client_phone to lookup'
      });
    }

    // Cancel the appointment
    console.log('🗑️ Cancelling appointment service:', serviceId);

    const result = await callMeevoAPI(
      `/book/service/${serviceId}?TenantId=${CONFIG.TENANT_ID}&LocationId=${locationId}&ConcurrencyCheckDigits=${concurrency}`,
      'DELETE'
    );

    if (result.success && result.data?.data?.isCancelled) {
      return res.json({
        success: true,
        cancelled: true,
        message: 'Your appointment has been cancelled',
        appointment_service_id: serviceId
      });
    } else {
      return res.json({
        success: false,
        error: result.error || 'Failed to cancel appointment'
      });
    }

  } catch (error) {
    console.error('Cancel error:', error);
    return res.json({
      success: false,
      error: 'Failed to cancel appointment'
    });
  }
});

/**
 * 5. RESCHEDULE APPOINTMENT
 * POST /api/reschedule-appointment
 * Body: {
 *   "client_phone": "+15551234567",
 *   "new_datetime": "2024-12-12T15:00:00"
 * }
 *
 * OR with direct IDs:
 * Body: {
 *   "appointment_service_id": "uuid",
 *   "service_id": "uuid",
 *   "client_id": "uuid",
 *   "employee_id": "uuid",
 *   "concurrency_check": 12345678,
 *   "new_datetime": "2024-12-12T15:00:00"
 * }
 */
app.post('/api/reschedule-appointment', async (req, res) => {
  const {
    appointment_service_id,
    service_id,
    client_id,
    employee_id,
    concurrency_check,
    client_phone,
    client_email,
    new_datetime,
    location_id
  } = req.body;

  const locationId = location_id || CONFIG.DEFAULT_LOCATION_ID;

  if (!new_datetime) {
    return res.json({
      success: false,
      error: 'Missing new_datetime for rescheduling'
    });
  }

  try {
    let aptServiceId = appointment_service_id;
    let serviceId = service_id;
    let clientId = client_id;
    let employeeId = employee_id;
    let concurrency = concurrency_check;

    // If no direct IDs, lookup by phone/email
    if (!aptServiceId && (client_phone || client_email)) {
      console.log('🔍 Looking up appointment to reschedule...');

      // Find client
      const clientsResult = await callMeevoAPI(
        `/clients?TenantId=${CONFIG.TENANT_ID}&LocationId=${locationId}`
      );

      if (clientsResult.success && clientsResult.data?.data) {
        const normalizedPhone = client_phone?.replace(/\D/g, '').slice(-10);
        const normalizedEmail = client_email?.toLowerCase();

        const client = clientsResult.data.data.find(c => {
          if (normalizedPhone) {
            const cPhone = (c.primaryPhoneNumber || '').replace(/\D/g, '').slice(-10);
            if (cPhone === normalizedPhone) return true;
          }
          if (normalizedEmail && c.emailAddress?.toLowerCase() === normalizedEmail) return true;
          return false;
        });

        if (!client) {
          return res.json({
            success: false,
            error: 'No client found with that phone number or email'
          });
        }

        clientId = client.clientId;
      }

      // Get their appointments
      const aptsResult = await callMeevoAPI(
        `/book/client/${clientId}/services?TenantId=${CONFIG.TENANT_ID}&LocationId=${locationId}`
      );

      if (!aptsResult.success || !aptsResult.data?.data?.length) {
        return res.json({
          success: false,
          error: 'No appointments found to reschedule'
        });
      }

      // Get the next upcoming appointment
      const now = new Date();
      const upcoming = aptsResult.data.data
        .filter(a => !a.isCancelled && new Date(a.startTime) >= now)
        .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))[0];

      if (!upcoming) {
        return res.json({
          success: false,
          error: 'No upcoming appointments found to reschedule'
        });
      }

      aptServiceId = upcoming.appointmentServiceId;
      serviceId = upcoming.serviceId;
      employeeId = upcoming.employeeId;
      concurrency = upcoming.concurrencyCheckDigits;
    }

    if (!aptServiceId || !serviceId || !clientId || !employeeId || !concurrency) {
      return res.json({
        success: false,
        error: 'Missing required appointment details for reschedule'
      });
    }

    // Format datetime with timezone if not present
    let formattedTime = new_datetime;
    if (!new_datetime.includes('-07:00') && !new_datetime.includes('-08:00') && !new_datetime.includes('Z')) {
      formattedTime = new_datetime.slice(0, 19) + '-08:00';
    }

    // Reschedule using PUT with form-urlencoded (same as booking)
    console.log('📅 Rescheduling appointment to:', formattedTime);

    const rescheduleData = new URLSearchParams({
      ServiceId: serviceId,
      StartTime: formattedTime,
      ClientId: clientId,
      EmployeeId: employeeId,
      ConcurrencyCheckDigits: concurrency
    });

    const result = await callMeevoAPI(
      `/book/service/${aptServiceId}?TenantId=${CONFIG.TENANT_ID}&LocationId=${locationId}`,
      'PUT',
      rescheduleData.toString(),
      'application/x-www-form-urlencoded'
    );

    if (result.success) {
      return res.json({
        success: true,
        rescheduled: true,
        new_datetime: result.data?.data?.startTime,
        message: 'Your appointment has been rescheduled',
        appointment_service_id: aptServiceId
      });
    } else {
      return res.json({
        success: false,
        error: result.error || 'Failed to reschedule appointment'
      });
    }

  } catch (error) {
    console.error('Reschedule error:', error);
    return res.json({
      success: false,
      error: 'Failed to reschedule appointment'
    });
  }
});

/**
 * 6. MARK RUNNING LATE (High Priority - Must be FAST!)
 * POST /api/mark-late
 *
 * NOTE: This endpoint is NOT AVAILABLE in Meevo Public API.
 * Returns instructions to transfer to human staff.
 */
app.post('/api/mark-late', async (req, res) => {
  const { appointment_id, client_phone, estimated_arrival } = req.body;

  console.log('⚠️ Mark running late requested - NOT AVAILABLE IN MEEVO PUBLIC API');

  // Since Meevo doesn't support status updates via API, return transfer instruction
  return res.json({
    success: false,
    transfer_required: true,
    message: 'To let the team know you\'re running late, I\'ll connect you with a team member.',
    reason: 'Meevo Public API does not support appointment status updates'
  });
});

/**
 * 6. LOOKUP APPOINTMENT (Cross-location)
 * POST /api/lookup-appointment
 * Body: {
 *   "client_phone": "+15551234567",  (preferred)
 *   OR
 *   "client_email": "customer@email.com"
 * }
 *
 * Returns upcoming appointments with service and stylist names.
 * Voice agent should collect: phone number (primary) or email (fallback)
 */
app.post('/api/lookup-appointment', async (req, res) => {
  const { client_email, client_phone, location_id } = req.body;
  const locationId = location_id || CONFIG.DEFAULT_LOCATION_ID;

  if (!client_email && !client_phone) {
    return res.json({
      success: false,
      error: 'Phone number or email required to look up appointments'
    });
  }

  try {
    // Step 1: Find the client by phone or email
    const clientsResult = await callMeevoAPI(
      `/clients?TenantId=${CONFIG.TENANT_ID}&LocationId=${locationId}`
    );

    let clientId = null;
    let clientName = null;
    if (clientsResult.success && clientsResult.data?.data) {
      const normalizedPhone = client_phone?.replace(/\D/g, '').slice(-10);
      const normalizedEmail = client_email?.toLowerCase();

      const client = clientsResult.data.data.find(c => {
        if (normalizedPhone) {
          const clientPhone = (c.primaryPhoneNumber || '').replace(/\D/g, '').slice(-10);
          if (clientPhone === normalizedPhone) return true;
        }
        if (normalizedEmail && c.emailAddress?.toLowerCase() === normalizedEmail) return true;
        return false;
      });

      if (client) {
        clientId = client.clientId;
        clientName = `${client.firstName} ${client.lastName}`;
      }
    }

    if (!clientId) {
      return res.json({
        success: true,
        found: false,
        appointments: [],
        message: 'No client found with that phone number or email'
      });
    }

    // Step 2: Get services and employees for name enrichment (parallel)
    const [servicesResult, employeesResult, appointmentsResult] = await Promise.all([
      callMeevoAPI(`/services?TenantId=${CONFIG.TENANT_ID}&LocationId=${locationId}`),
      callMeevoAPI(`/employees?TenantId=${CONFIG.TENANT_ID}&LocationId=${locationId}`),
      callMeevoAPI(`/book/client/${clientId}/services?TenantId=${CONFIG.TENANT_ID}&LocationId=${locationId}`)
    ]);

    // Build lookup maps
    const serviceMap = {};
    if (servicesResult.success && servicesResult.data?.data) {
      servicesResult.data.data.forEach(s => { serviceMap[s.serviceId] = s.displayName; });
    }

    const employeeMap = {};
    if (employeesResult.success && employeesResult.data?.data) {
      employeesResult.data.data.forEach(e => { employeeMap[e.id] = `${e.firstName} ${e.lastName}`; });
    }

    // Step 3: Process appointments
    if (appointmentsResult.success && appointmentsResult.data?.data) {
      const now = new Date();

      // Filter for upcoming, non-cancelled appointments
      const appointments = appointmentsResult.data.data
        .filter(apt => {
          if (apt.isCancelled) return false;
          const aptDate = new Date(apt.startTime);
          return aptDate >= now;
        })
        .map(apt => ({
          appointment_id: apt.appointmentId,
          datetime: apt.startTime,
          end_time: apt.bookingEndTime,
          service_name: serviceMap[apt.serviceId] || 'Service',
          stylist_name: employeeMap[apt.employeeId] || 'Stylist',
          service_id: apt.serviceId,
          employee_id: apt.employeeId,
          status: apt.isCheckedIn ? 'checked_in' : 'confirmed'
        }))
        .sort((a, b) => new Date(a.datetime) - new Date(b.datetime));

      return res.json({
        success: true,
        found: true,
        client_name: clientName,
        client_id: clientId,
        appointments,
        total: appointments.length,
        message: appointments.length > 0
          ? `Found ${appointments.length} upcoming appointment(s)`
          : 'No upcoming appointments found'
      });
    }

    return res.json({
      success: true,
      found: true,
      client_name: clientName,
      client_id: clientId,
      appointments: [],
      total: 0,
      message: 'No upcoming appointments found'
    });

  } catch (error) {
    console.error('Lookup error:', error);
    return res.json({
      success: false,
      error: 'Failed to lookup appointments'
    });
  }
});

/**
 * 7. GET SERVICES
 * GET /api/services
 * Returns list of available services
 */
app.get('/api/services', async (req, res) => {
  const { location_id } = req.query;
  const locationId = location_id || CONFIG.DEFAULT_LOCATION_ID;

  try {
    const result = await callMeevoAPI(
      `/services?TenantId=${CONFIG.TENANT_ID}&LocationId=${locationId}`
    );

    if (result.success) {
      const services = (result.data?.data || []).map(s => ({
        service_id: s.serviceId,
        name: s.displayName,
        description: s.shortDesc
      }));

      return res.json({
        success: true,
        services
      });
    }

    return res.json({
      success: false,
      services: [],
      error: result.error
    });

  } catch (error) {
    console.error('Services error:', error);
    return res.json({
      success: false,
      services: [],
      error: 'Failed to get services'
    });
  }
});

/**
 * 8. GET EMPLOYEES
 * GET /api/employees
 * Returns list of stylists/employees
 */
app.get('/api/employees', async (req, res) => {
  const { location_id } = req.query;
  const locationId = location_id || CONFIG.DEFAULT_LOCATION_ID;

  try {
    const result = await callMeevoAPI(
      `/employees?TenantId=${CONFIG.TENANT_ID}&LocationId=${locationId}`
    );

    if (result.success) {
      const employees = (result.data?.data || []).map(e => ({
        employee_id: e.id,
        name: `${e.firstName} ${e.lastName}`,
        categories: e.employeeCategories?.map(c => c.employeeCategoryDisplayName) || []
      }));

      return res.json({
        success: true,
        employees
      });
    }

    return res.json({
      success: false,
      employees: [],
      error: result.error
    });

  } catch (error) {
    console.error('Employees error:', error);
    return res.json({
      success: false,
      employees: [],
      error: 'Failed to get employees'
    });
  }
});

// ==================== HEALTH CHECK ====================

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Keep It Cut Meevo Webhook',
    timestamp: new Date().toISOString(),
    config: {
      api_url: CONFIG.API_URL,
      tenant_id: CONFIG.TENANT_ID,
      default_location_id: CONFIG.DEFAULT_LOCATION_ID
    }
  });
});

// ==================== START SERVER ====================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('\n' + '='.repeat(60));
  console.log('✅ Keep It Cut Webhook running on port', PORT);
  console.log('='.repeat(60));
  console.log('📍 Meevo API:', CONFIG.API_URL);
  console.log('🏢 Tenant:', CONFIG.TENANT_ID, '| Location:', CONFIG.DEFAULT_LOCATION_ID);
  console.log('');
  console.log('Available endpoints:');
  console.log('  POST /api/lookup-caller');
  console.log('  POST /api/find-availability');
  console.log('  POST /api/book-appointment');
  console.log('  POST /api/cancel-appointment');
  console.log('  POST /api/reschedule-appointment');
  console.log('  POST /api/mark-late (BLOCKED - transfers to human)');
  console.log('  POST /api/lookup-appointment');
  console.log('  GET  /api/services');
  console.log('  GET  /api/employees');
  console.log('  GET  /health');
  console.log('='.repeat(60) + '\n');
});

module.exports = app;

// Simple booking endpoint (Retell AI friendly)
app.post('/api/book-simple', async (req, res) => {
  const {first_name, last_name, phone, email, service_type, stylist_name, appointment_date, appointment_time} = req.body;
  
  try {
    const token = await getMeevoToken();
    
    // Find/create client
    let client = await findClientByPhone(token, phone);
    if (!client) {
      client = await createMeevoClient(token, {firstName: first_name, lastName: last_name, email, phone});
    }
    
    // Get service
    const services = await axios.get(`${MEEVO_API_URL}/services?TenantId=${MEEVO_TENANT_ID}&LocationId=${MEEVO_DEFAULT_LOCATION_ID}`, {headers: {Authorization: `Bearer ${token}`}});
    const service = services.data?.data?.find(s => s.displayName?.toLowerCase().includes(service_type?.toLowerCase() || 'haircut')) || services.data?.data?.[0];
    
    // Get employee if specified  
    let employee_id = null;
    if (stylist_name) {
      const employees = await axios.get(`${MEEVO_API_URL}/employees?TenantId=${MEEVO_TENANT_ID}&LocationId=${MEEVO_DEFAULT_LOCATION_ID}`, {headers: {Authorization: `Bearer ${token}`}});
      const emp = employees.data?.data?.find(e => `${e.firstName} ${e.lastName}`.toLowerCase().includes(stylist_name.toLowerCase()));
      employee_id = emp?.id;
    }
    
    // Book
    const datetime = appointment_time ? `${appointment_date}T${appointment_time}:00` : `${appointment_date}T10:00:00`;
    const bookingData = new URLSearchParams({ServiceId: service.serviceId, StartTime: datetime, ClientId: client.clientId, EmployeeId: employee_id || services.data?.data?.[0]?.defaultEmployeeId || '93f41bbc-0f79-4ce6-9f0c-b3a401123f3d'});
    
    const result = await axios.post(`${MEEVO_API_URL}/book/service?TenantId=${MEEVO_TENANT_ID}&LocationId=${MEEVO_DEFAULT_LOCATION_ID}`, bookingData, {headers: {Authorization: `Bearer ${token}`, 'Content-Type': 'application/x-www-form-urlencoded'}});
    
    res.json({success: true, appointment_id: result.data?.appointmentId, confirmation: `Booked for ${first_name} ${last_name}`});
  } catch (err) {
    res.json({success: false, error: err.message});
  }
});
