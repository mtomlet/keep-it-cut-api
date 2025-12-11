POST
Create an appointment book service
https://d18devpub.meevodev.com/publicapi/v1/book/service?TenantId=<integer>&LocationId=<integer>
Minimum: 2.21 Creates a new appointment service or adds a service to an existing appointment. Additional parameters may be required depending on the location's Business Preferences settings. This endpoint does not modify appointments that return warnings/exceptions (Employee does not perform; Double-booked; Conflicts with available time off; etc.).
AUTHORIZATION
API Key
Key
Authorization
Value
{{apiKey}}
HEADERS
Content-Type
application/x-www-form-urlencoded
Accept
application/json
PARAMS
TenantId
<integer>

(Required) TenantId of the business whose data is being accessed.
LocationId
<integer>

(Required) Specific LocationId within the Tenant being accessed.
RequestId
<string>

Guid used to track the request. It is recommended to pass in new guid for each request to quickly troubleshoot request specific issues.
Body
urlencoded
ServiceId
<string>

(Required)
StartTime
<dateTime>

(Required) Must be today or future date. Format is 'YYYY-MM-DDTHH:MM:SS-ZZ:ZZ'.
AppointmentId
<string>

Include this to add a service in an existing appointment.
ClientId
<string>

(Required if ClientGender is not being used.) ClientId and ClientGender are mutually exclusive.
ClientGender
<integer>

(Required if ClientId is not being used.) ClientId and ClientGender are mutually exclusive. Acceptable values are: Female, Male, Other
AddOnServiceIds
<string>

List of add-on services to include with service.
EmployeeId
<string>

(Required if ResourceId is not being used.) EmployeeId and ResourceId are mutually exclusive.
IsEmployeeRequestedByClient
<boolean>
ResourceId
<string>

(Required if EmployeeId is not being used.) EmployeeId and ResourceId are mutually exclusive.
GenderPreference
<string>

Available values are: FemaleOnly, FemalePreferred, MaleOnly, MalePreferred, NoPreference
Address1
<string>

AppointmentAddress
Address2
<string>

AppointmentAddress
State
<string>

AppointmentAddress
City
<string>

AppointmentAddress
PostalCode
<string>

AppointmentAddress
Country
<string>

AppointmentAddress
Channel
<string>

Promotion / referral campaign identifier

{
  "TenantId": "<integer>",
  "LocationId": "<integer>",
  "RequestId": "<string>",
  "ReferenceId": "<string>",
  "Error": {
    "ErrorCode": "<string>",
    "Message": "<string>",
    "ValidationFailures": [
      "<string>",
      "<string>"
    ]
  },
  "Data": {
    "AppointmentServiceId": "<string>",
    "AppointmentId": "<string>",
    "IsCheckedIn": "<boolean>",
    "IsNoShow": "<boolean>",
    "IsCheckedOut": "<boolean>",
    "IsCancelled": "<boolean>",
    "ServicingEndTime": "<dateTime>",
    "ClientEndTime": "<dateTime>",
    "BookingEndTime": "<dateTime>",
    "CreateDate": "<dateTime>",
    "UpdateDate": "<dateTime>",
    "ConcurrencyCheckDigits": "<long>",
    "ClientId": "<string>",
    "ClientGender": "<integer>",
    "ServiceId": "<string>",
    "AddOnServiceIds": [
      "<string>",
      "<string>"
    ],
    "EmployeeId": "<string>",
    "IsEmployeeRequestedByClient": "<boolean>",
    "ResourceId": "<string>",
    "StartTime": "<dateTime>",
    "GenderPreference": "<integer>",
    "Address": {
      "Address1": "<string>",
      "Address2": "<string>",
      "State": "<string>",
      "City": "<string>",
      "PostalCode": "<string>",
      "Country": "<string>"
    },
    "Channel": "<string>"
  }
} curl --location 'https://d18devpub.meevodev.com/publicapi/v1/book/service?TenantId=%3Cinteger%3E&LocationId=%3Cinteger%3E' \
--header 'Content-Type: application/x-www-form-urlencoded' \
--header 'Accept: application/json' \
--header 'Authorization: <API Key>' \
--data-urlencode 'LocationId=<integer>' \
--data-urlencode 'ServiceId=<string>' \
--data-urlencode 'StartTime=<dateTime>' \
--data-urlencode 'TenantId=<integer>'


GET
Get a list of services for a client
https://d18devpub.meevodev.com/publicapi/v1/book/client/:ClientId/services?TenantId=<integer>&LocationId=<integer>
Minimum: 2.21
AUTHORIZATION
API Key
Key
Authorization
Value
{{apiKey}}
HEADERS
Accept
application/json
PARAMS
StartDate
<dateTime>

Start date. Defaults to 6 months in past. Format is 'YYYY-MM-DDTHH:MM:SS-ZZ:ZZ'.
EndDate
<dateTime>

End date. Defaults to all future. Format is 'YYYY-MM-DDTHH:MM:SS-ZZ:ZZ'.
TenantId
<integer>

(Required) TenantId of the business whose data is being accessed.
LocationId
<integer>

(Required) Specific LocationId within the Tenant being accessed.
RequestId
<string>

Guid used to track the request. It is recommended to pass in new guid for each request to quickly troubleshoot request specific issues.
PATH VARIABLES
ClientId
<string>

GET
Get a list of services for a booked appointment
https://d18devpub.meevodev.com/publicapi/v1/book/appointment/:AppointmentId/services?TenantId=<integer>&LocationId=<integer>
Minimum: 2.21
AUTHORIZATION
API Key
Key
Authorization
Value
{{apiKey}}
HEADERS
Accept
application/json
PARAMS
TenantId
<integer>

(Required) TenantId of the business whose data is being accessed.
LocationId
<integer>

(Required) Specific LocationId within the Tenant being accessed.
RequestId
<string>

Guid used to track the request. It is recommended to pass in new guid for each request to quickly troubleshoot request specific issues.
PATH VARIABLES
AppointmentId
<string>

(Required)

GET
Get details about an appointment cancellation reason
https://d18devpub.meevodev.com/publicapi/v1/book/appointmentCancellationReason/:AppointmentCancellationReasonId?TenantId=<integer>&LocationId=<integer>
Minimum: 2.21
AUTHORIZATION
API Key
Key
Authorization
Value
{{apiKey}}
HEADERS
Accept
application/json
PARAMS
TenantId
<integer>

(Required) TenantId of the business whose data is being accessed.
LocationId
<integer>

(Required) Specific LocationId within the Tenant being accessed.
RequestId
<string>

Guid used to track the request. It is recommended to pass in new guid for each request to quickly troubleshoot request specific issues.
PATH VARIABLES
AppointmentCancellationReasonId
<string>

(Required)

GET
Get details about an appointment category
https://d18devpub.meevodev.com/publicapi/v1/book/appointmentCategory/:AppointmentCategoryId?TenantId=<integer>&LocationId=<integer>
Minimum: 2.21
AUTHORIZATION
API Key
Key
Authorization
Value
{{apiKey}}
HEADERS
Accept
application/json
PARAMS
TenantId
<integer>

(Required) TenantId of the business whose data is being accessed.
LocationId
<integer>

(Required) Specific LocationId within the Tenant being accessed.
RequestId
<string>

Guid used to track the request. It is recommended to pass in new guid for each request to quickly troubleshoot request specific issues.
PATH VARIABLES
AppointmentCategoryId
<string>

(Required)

GET
Get details about an appointment
https://d18devpub.meevodev.com/publicapi/v1/book/appointment/:AppointmentId?TenantId=<integer>&LocationId=<integer>
Minimum: 2.21
AUTHORIZATION
API Key
Key
Authorization
Value
{{apiKey}}
HEADERS
Accept
application/json
PARAMS
TenantId
<integer>

(Required) TenantId of the business whose data is being accessed.
LocationId
<integer>

(Required) Specific LocationId within the Tenant being accessed.
RequestId
<string>

Guid used to track the request. It is recommended to pass in new guid for each request to quickly troubleshoot request specific issues.
PATH VARIABLES
AppointmentId
<string>

(Required)

GET
Get details about a booked service
https://d18devpub.meevodev.com/publicapi/v1/book/service/:AppointmentServiceId?TenantId=<integer>&LocationId=<integer>
Minimum: 2.21
AUTHORIZATION
API Key
Key
Authorization
Value
{{apiKey}}
HEADERS
Accept
application/json
PARAMS
TenantId
<integer>

(Required) TenantId of the business whose data is being accessed.
LocationId
<integer>

(Required) Specific LocationId within the Tenant being accessed.
RequestId
<string>

Guid used to track the request. It is recommended to pass in new guid for each request to quickly troubleshoot request specific issues.
PATH VARIABLES
AppointmentServiceId
<string>

(Required)

GET
Get a list of appointment cancellation reasons
https://d18devpub.meevodev.com/publicapi/v1/book/appointmentCancellationReasons?TenantId=<integer>&LocationId=<integer>
Minimum: 2.21
AUTHORIZATION
API Key
Key
Authorization
Value
{{apiKey}}
HEADERS
Accept
application/json
PARAMS
TenantId
<integer>

(Required) TenantId of the business whose data is being accessed.
LocationId
<integer>

(Required) Specific LocationId within the Tenant being accessed.
RequestId
<string>

Guid used to track the request. It is recommended to pass in new guid for each request to quickly troubleshoot request specific issues.

Appointments:Read
GET
Get a list of appointment categories
https://d18devpub.meevodev.com/publicapi/v1/book/appointmentCategories?TenantId=<integer>&LocationId=<integer>
Minimum: 2.21
AUTHORIZATION
API Key
Key
Authorization
Value
{{apiKey}}
HEADERS
Accept
application/json
PARAMS
TenantId
<integer>

(Required) TenantId of the business whose data is being accessed.
LocationId
<integer>

(Required) Specific LocationId within the Tenant being accessed.
RequestId
<string>

Guid used to track the request. It is recommended to pass in new guid for each request to quickly troubleshoot request specific issues.

The Meevo Public API Test Bed
The Meevo Public API test bed is a working Meevo environment, complete with staged data, that you can use to become familiar with our endpoints. If you are developing an app, you should develop and test the app against this environment and its data. All credentials are provided in your "Welcome Kit."
Your Test Bed credentials will expire after 90 days if your app is not live in Production by then. Once your app is live in Production, you will be granted continued access to the Test Bed to allow for additional testing going forward.
Please note: This environment is shared with other integrators and is not suitable for the entering of real data that may contain personally identifiable information.
The Test Bed URL is the base URL for API calls. See the Authentication section for details on authenticating to the test bed.
 Test Bed URL: https://d18devpub.meevodev.com 

Authentication
All API calls must be authenticated using a JSON Web Token (JWT). The JWT is a randomly-generated OAuth 2.0 token that should be passed as a Bearer Token in the header of all API calls.
You can obtain a JWT by passing in your unique appId and appSecret, which was provided to you in your "Welcome" package, to the access token endpoint. Make sure to include in the header Accept: application/json. Your JWT will appear in the response. Note these credentials are specific to an environment; your appId and appSecret for the test bed will not work in Production.
Be sure to keep your app ID, app secret, and JWTs secure, as these are used to identify you and your actions in Meevo. The JWT is specific to your integration or app.
Requesting an Access Token
To request a JWT, POST to the Marketplace endpoint. Make sure to pass your appId and appSecret (as client_id and client_secret, respectively) in the body of the call and not as query parameters. Each time you make this call, you'll receive a new, updated token, and the validity counter will be reset.
Below is the Test Bed Marketplace URL for authenticating to the test bed. The Meevo Production Marketplace URL and updated credentials will be provided prior to going live with your integration or application.
Test Bed Authentication
 POST https://d18devmarketplace.meevodev.com/oauth2/token 

Authentication Body
json
"client_id":"AppId"
"client_secret":"AppSecret"
Access Token Response
json
"access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsIm",
  "token_type": "Bearer",
  "expires_in": 3600,
       "scope": "meevo:scope"
JWT Validity Period
The JWT is valid for an hour from when the response is sent. When a token expires, you will need to make another call for another JWT. Calls sent with expired tokens will receive responses with a 401 Status (Token Exception).
You will not be notified by the system when a token expires, so take note of the time that you received the response, as well as the value of the expires_in field in the response, and prepare your code accordingly to renew expired JWTs.
Session Patching (Changing Locations)
JWTs are location-specific. When you change locations within a tenant, the system will issue a new JWT specific to that new location. To prevent repeated authorization calls or session patch calls when switching between locations, MSI recommends caching each token you receive and ensuring that the cache expiration matches the expiration of the token.
Maintenance Windows
Meevo maintenance runs every night from 12 midnight to 6 am. During this time there may be an interruption of service, but in most cases the system will just be slower than usual. Additional details can be found in the Maintenance of Services section of our Terms of Service.
The maintenance window start time is based on the time zone of your cluster (NA0, NA1, etc.):
NA0: EST (Eastern Standard Time)
NA1: PST (Pacific Standard Time)
NA2: EST
CA0: EST
UK1: United Kingdom time
Overages and Rate Limiting
Overages: Each location is allotted 1000 calls per day. Charges are incurred for each call beyond the initial 1000 per day. There is a maximum of 5000 calls permitted in a given day. Additional calls beyond the 5000 are rejected until the next day when the counter resets.
Rate Limiting: The Meevo Public API rate limit is 60 calls per minute. For a higher call rate limit, contact your MSI representative for options and pricing. All Meevo API calls are subject to rate limits. MSI reserves the right to adjust the rate limit for a given endpoint to ensure a high quality service for all Meevo Public API users.
Best Practices to Avoid Rate Limiting
If you reach your rate limit, stop making calls for awhile. Continuing to make calls even after you've reached the rate limit will increase your call count and increase the time before calls will be successful again. Here are some tips on keeping your number of calls down:
Cache data that changes infrequently: It's important to only make calls when data is needed. Relatively static data can be cached and referenced locally. If your system encounters a non-matching GUID for an item, then you should make the appropriate call to retrieve the data in question. Make sure to cache that response as well.
We recommend caching Products, Product Categories, Services, Service Categories, Package and Membership definitions, Gift Card Types, Business Information, and location details. Employee profiles are usually cached as well, but this can vary by location.
Remove unnecessary API calls: Optimize your code. Make sure each call is for relevant data you need immediately. Consider whether the data changes often enough to require a call as opposed to being cached.
Regulate your request rate: Ideally your app would not have you regularly approaching or reaching your rate limit. If this is occurring, consider including a process in your code that regulates the rate of requests so that they are distributed more evenly over time (i.e. throttling/throttle controller).
Meevo Public API Endpoints
The collections below detail all Public API endpoints available in Meevo. Endpoints are grouped by Read (GET) and Write (PUT, UPDATE, DELETE).
For Pagination, each page displays the number of results (ItemsPerPage) starting on the defined PageNumber. 