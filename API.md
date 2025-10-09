# API Documentation

## EHR Integration System API

**Version:** 1.0.0
**Base URL:** `http://localhost:3001`
**API Base:** `http://localhost:3001/api`

**Author:** Matheus Abrahão (abrahao-dev)
**Contact:** contato.matheusabrahao@gmail.com

---

## Table of Contents

- [Overview](#overview)
- [Authentication](#authentication)
- [Rate Limiting](#rate-limiting)
- [Error Handling](#error-handling)
- [Endpoints](#endpoints)
  - [Health Check](#health-check)
  - [Submit Patient Data](#submit-patient-data)
  - [Get Available EHR Systems](#get-available-ehr-systems)
  - [Get EHR Mappings](#get-ehr-mappings)
- [Data Models](#data-models)
- [Status Codes](#status-codes)
- [Examples](#examples)

---

## Overview

The EHR Integration API provides a RESTful interface for submitting patient data to various Electronic Health Record (EHR) systems. The API handles automatic field mapping based on the target EHR system.

### Key Features
- ✅ **Configuration-Driven**: No code changes needed for new EHR systems
- ✅ **Type-Safe**: Full TypeScript implementation
- ✅ **Validated**: Comprehensive input validation
- ✅ **Error-Friendly**: Clear error messages
- ✅ **Production-Ready**: Built for scale

---

## Authentication

**Current Version:** No authentication required (demonstration mode)

**Production Considerations:**
- Implement JWT-based authentication
- Add API key validation
- Use OAuth 2.0 for third-party integrations

```http
Authorization: Bearer <your-jwt-token>
X-API-Key: <your-api-key>
```

---

## Rate Limiting

**Current:** No rate limiting (development mode)

**Production Recommendations:**
- 100 requests per minute per IP
- 1000 requests per hour per API key
- Burst allowance: 10 requests

**Rate Limit Headers:**
```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1633024800
```

---

## Error Handling

All errors follow a consistent JSON format:

```json
{
  "error": "Error type or message",
  "message": "Detailed error description",
  "timestamp": "2025-10-09T12:00:00.000Z",
  "path": "/api/submit"
}
```

### Common Error Responses

#### 400 Bad Request
```json
{
  "error": "Missing required fields",
  "required": ["ehr", "data"],
  "received": ["ehr"]
}
```

#### 404 Not Found
```json
{
  "error": "Endpoint not found",
  "path": "/api/invalid-endpoint"
}
```

#### 500 Internal Server Error
```json
{
  "error": "Failed to submit patient data",
  "message": "Detailed error message",
  "timestamp": "2025-10-09T12:00:00.000Z"
}
```

---

## Endpoints

### Health Check

Check API health and uptime.

**Endpoint:** `GET /health`

**Response:** `200 OK`

```json
{
  "status": "OK",
  "timestamp": "2025-10-09T12:00:00.000Z",
  "uptime": 3600.5
}
```

**Example:**
```bash
curl http://localhost:3001/health
```

---

### Submit Patient Data

Submit patient data to a specified EHR system.

**Endpoint:** `POST /api/submit`

**Request Headers:**
```http
Content-Type: application/json
```

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `ehr` | string | Yes | Target EHR system name |
| `data` | object | Yes | Patient data object |

**Patient Data Fields:**

| Field | Type | Required | Description | Example |
|-------|------|----------|-------------|---------|
| `firstName` | string | Yes | Patient's first name | "John" |
| `lastName` | string | Yes | Patient's last name | "Doe" |
| `dob` | string | Yes | Date of birth (YYYY-MM-DD) | "1990-01-15" |
| `email` | string | Yes | Email address | "john@email.com" |
| `phone` | string | No | Phone number | "+1-555-0123" |
| `address` | string | No | Full address | "123 Main St" |
| `gender` | string | No | Gender | "Male" |
| `familyHistory` | string | No | Family medical history | "Heart disease" |
| `medicalHistory` | string | No | Personal medical history | "Hypertension" |
| `socialHistory` | string | No | Social history | "Non-smoker" |
| `allergies` | string | No | Known allergies | "Penicillin" |
| `currentMedications` | string | No | Current medications | "Metformin 500mg" |
| `symptoms` | string | No | Current symptoms | "Headache" |

**Example Request:**
```json
{
  "ehr": "Athena",
  "data": {
    "firstName": "John",
    "lastName": "Doe",
    "dob": "1990-01-15",
    "email": "john.doe@email.com",
    "phone": "+1-555-0123",
    "address": "123 Main St, City, State 12345",
    "gender": "Male",
    "familyHistory": "Heart disease in family",
    "medicalHistory": "Hypertension, Type 2 Diabetes",
    "socialHistory": "Non-smoker, occasional alcohol",
    "allergies": "Penicillin, Peanuts",
    "currentMedications": "Metformin 500mg, Lisinopril 10mg",
    "symptoms": "Occasional headaches, fatigue"
  }
}
```

**Success Response:** `200 OK`

```json
{
  "success": true,
  "message": "Patient data submitted successfully",
  "ehr": "Athena",
  "mappedData": {
    "firstname": "John",
    "lastname": "Doe",
    "dob": "1990-01-15",
    "email": "john.doe@email.com",
    "contactphone": "+1-555-0123",
    "address1": "123 Main St, City, State 12345",
    "sex": "Male",
    "family_history": "Heart disease in family",
    "medical_history": "Hypertension, Type 2 Diabetes",
    "social_history": "Non-smoker, occasional alcohol",
    "allergies": "Penicillin, Peanuts",
    "current_medications": "Metformin 500mg, Lisinopril 10mg",
    "chief_complaint": "Occasional headaches, fatigue"
  },
  "endpoint": "https://api.athenahealth.com/v1/195900/patients",
  "timestamp": "2025-10-09T12:00:00.000Z"
}
```

**Error Responses:**

**400 - Missing Required Fields:**
```json
{
  "error": "Missing required fields",
  "required": ["ehr", "data"],
  "received": ["ehr"]
}
```

**400 - Invalid EHR System:**
```json
{
  "error": "Invalid EHR system",
  "validEHRs": ["Athena", "Allscripts"],
  "received": "InvalidEHR"
}
```

**500 - Server Error:**
```json
{
  "error": "Failed to submit patient data",
  "message": "Detailed error message",
  "timestamp": "2025-10-09T12:00:00.000Z"
}
```

**Example cURL:**
```bash
curl -X POST http://localhost:3001/api/submit \
  -H "Content-Type: application/json" \
  -d '{
    "ehr": "Athena",
    "data": {
      "firstName": "John",
      "lastName": "Doe",
      "dob": "1990-01-15",
      "email": "john.doe@email.com"
    }
  }'
```

**Example JavaScript (Axios):**
```javascript
import axios from 'axios';

const response = await axios.post('http://localhost:3001/api/submit', {
  ehr: 'Athena',
  data: {
    firstName: 'John',
    lastName: 'Doe',
    dob: '1990-01-15',
    email: 'john.doe@email.com'
  }
});

console.log(response.data);
```

---

### Get Available EHR Systems

Retrieve list of supported EHR systems.

**Endpoint:** `GET /api/ehrs`

**Response:** `200 OK`

```json
{
  "ehrs": ["Athena", "Allscripts"],
  "description": "Available EHR systems for integration"
}
```

**Example:**
```bash
curl http://localhost:3001/api/ehrs
```

---

### Get EHR Mappings

Get field mappings for a specific EHR system.

**Endpoint:** `GET /api/mappings/:ehr`

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `ehr` | string | Yes | EHR system name (path parameter) |

**Example Request:**
```bash
curl http://localhost:3001/api/mappings/Athena
```

**Success Response:** `200 OK`

```json
{
  "ehr": "Athena",
  "mappings": {
    "patient": {
      "firstname": "firstName",
      "lastname": "lastName",
      "dob": "dob",
      "email": "email",
      "contactphone": "phone",
      "address1": "address",
      "sex": "gender",
      "family_history": "familyHistory",
      "medical_history": "medicalHistory",
      "social_history": "socialHistory",
      "allergies": "allergies",
      "current_medications": "currentMedications",
      "chief_complaint": "symptoms"
    }
  }
}
```

**Error Response:** `404 Not Found`

```json
{
  "error": "EHR system not found",
  "availableEHRs": ["Athena", "Allscripts"]
}
```

---

## Data Models

### PatientData

```typescript
interface PatientData {
  firstName: string;      // Required
  lastName: string;       // Required
  dob: string;           // Required (YYYY-MM-DD)
  email: string;         // Required
  phone?: string;        // Optional
  address?: string;      // Optional
  gender?: string;       // Optional
  familyHistory?: string;    // Optional
  medicalHistory?: string;   // Optional
  socialHistory?: string;    // Optional
  allergies?: string;        // Optional
  currentMedications?: string; // Optional
  symptoms?: string;         // Optional
}
```

### SubmitRequest

```typescript
interface SubmitRequest {
  ehr: string;          // Required: "Athena" | "Allscripts"
  data: PatientData;    // Required
}
```

### SubmitResponse

```typescript
interface SubmitResponse {
  success: boolean;
  message: string;
  ehr: string;
  mappedData: Record<string, any>;
  endpoint: string;
  timestamp: string;
}
```

### ErrorResponse

```typescript
interface ErrorResponse {
  error: string;
  message?: string;
  timestamp?: string;
  path?: string;
  [key: string]: any;
}
```

---

## Status Codes

| Code | Description | Usage |
|------|-------------|-------|
| `200` | OK | Successful request |
| `400` | Bad Request | Invalid input data |
| `404` | Not Found | Resource not found |
| `500` | Internal Server Error | Server-side error |

---

## Examples

### Complete Workflow Example

#### 1. Check API Health
```bash
curl http://localhost:3001/health
```

#### 2. Get Available EHR Systems
```bash
curl http://localhost:3001/api/ehrs
```

#### 3. Get Mappings for Athena
```bash
curl http://localhost:3001/api/mappings/Athena
```

#### 4. Submit Patient Data
```bash
curl -X POST http://localhost:3001/api/submit \
  -H "Content-Type: application/json" \
  -d '{
    "ehr": "Athena",
    "data": {
      "firstName": "Jane",
      "lastName": "Smith",
      "dob": "1985-06-20",
      "email": "jane.smith@email.com",
      "phone": "+1-555-9876",
      "gender": "Female",
      "allergies": "None known"
    }
  }'
```

### Node.js Example

```javascript
const axios = require('axios');

async function submitPatientData() {
  try {
    // 1. Check health
    const health = await axios.get('http://localhost:3001/health');
    console.log('API Status:', health.data.status);

    // 2. Get available EHRs
    const ehrs = await axios.get('http://localhost:3001/api/ehrs');
    console.log('Available EHRs:', ehrs.data.ehrs);

    // 3. Submit patient data
    const response = await axios.post('http://localhost:3001/api/submit', {
      ehr: 'Athena',
      data: {
        firstName: 'John',
        lastName: 'Doe',
        dob: '1990-01-15',
        email: 'john.doe@email.com',
        phone: '+1-555-0123'
      }
    });

    console.log('Submission Result:', response.data);
    console.log('Mapped Data:', response.data.mappedData);
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

submitPatientData();
```

### Python Example

```python
import requests
import json

API_BASE = "http://localhost:3001"

# Submit patient data
response = requests.post(
    f"{API_BASE}/api/submit",
    headers={"Content-Type": "application/json"},
    json={
        "ehr": "Athena",
        "data": {
            "firstName": "John",
            "lastName": "Doe",
            "dob": "1990-01-15",
            "email": "john.doe@email.com"
        }
    }
)

if response.status_code == 200:
    result = response.json()
    print(f"Success: {result['message']}")
    print(f"Mapped Data: {json.dumps(result['mappedData'], indent=2)}")
else:
    print(f"Error: {response.json()['error']}")
```

---

## Testing the API

### Using Postman

1. Import the collection (see `postman_collection.json`)
2. Set base URL to `http://localhost:3001`
3. Run the collection

### Using HTTPie

```bash
# Get health
http GET http://localhost:3001/health

# Submit data
http POST http://localhost:3001/api/submit \
  ehr=Athena \
  data:='{"firstName":"John","lastName":"Doe","dob":"1990-01-15","email":"john@email.com"}'
```

---

## Future Enhancements

Planned API improvements:
- [ ] JWT Authentication
- [ ] API Key Management
- [ ] Rate Limiting
- [ ] Request Pagination
- [ ] Webhooks for async processing
- [ ] GraphQL endpoint
- [ ] OpenAPI/Swagger documentation
- [ ] Batch submission endpoint
- [ ] Real-time status updates via WebSocket

---

## Support

For API questions or issues:

- 📧 Email: contato.matheusabrahao@gmail.com
- 🐙 GitHub: [@abrahao-dev](https://github.com/abrahao-dev)
- 📚 Documentation: [GitHub Repository](https://github.com/abrahao-dev/ehr-integration)

---

**Author:** Matheus Abrahão (abrahao-dev)
**License:** MIT
**Version:** 1.0.0
