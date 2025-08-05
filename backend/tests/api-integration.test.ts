import request from 'supertest';
import app from '../src/index';

describe('EHR Integration API Tests', () => {
  let server: any;

  beforeAll((done) => {
    server = app.listen(0, done); // Use random port for testing
  });

  afterAll((done) => {
    server.close(done);
  });

  describe('1. Health Check Endpoint', () => {
    test('GET /health should return 200 and system status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'OK');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('uptime');
      expect(typeof response.body.uptime).toBe('number');
    });
  });

  describe('2. EHR Systems Endpoint', () => {
    test('GET /api/ehrs should return available EHR systems', async () => {
      const response = await request(app)
        .get('/api/ehrs')
        .expect(200);

      expect(response.body).toHaveProperty('ehrs');
      expect(response.body).toHaveProperty('description');
      expect(Array.isArray(response.body.ehrs)).toBe(true);
      expect(response.body.ehrs).toContain('Athena');
      expect(response.body.ehrs).toContain('Allscripts');
    });
  });

  describe('3. Patient Data Submission Endpoint', () => {
    const validPatientData = {
      firstName: 'John',
      lastName: 'Doe',
      dob: '1990-01-01',
      email: 'john.doe@example.com',
      phone: '+1-555-123-4567',
      address: '123 Main St, Anytown, USA',
      gender: 'male',
      familyHistory: 'Diabetes in family',
      medicalHistory: 'Appendectomy in 2015',
      socialHistory: 'Non-smoker',
      allergies: 'Penicillin',
      currentMedications: 'Vitamin D',
      symptoms: 'Headache'
    };

    test('POST /api/submit should successfully submit to Athena', async () => {
      const response = await request(app)
        .post('/api/submit')
        .send({
          ehr: 'Athena',
          data: validPatientData
        })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('ehr', 'Athena');
      expect(response.body).toHaveProperty('mappedData');
      expect(response.body).toHaveProperty('endpoint');
      expect(response.body).toHaveProperty('timestamp');

      // Verify mapped data
      expect(response.body.mappedData).toHaveProperty('name', 'John Doe');
      expect(response.body.mappedData).toHaveProperty('email', 'john.doe@example.com');
      expect(response.body.mappedData).toHaveProperty('dob', '1990-01-01');
    });

    test('POST /api/submit should successfully submit to Allscripts', async () => {
      const response = await request(app)
        .post('/api/submit')
        .send({
          ehr: 'Allscripts',
          data: validPatientData
        })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('ehr', 'Allscripts');
      expect(response.body).toHaveProperty('mappedData');

      // Verify Allscripts-specific mapping
      expect(response.body.mappedData).toHaveProperty('p_name', 'John Doe');
      expect(response.body.mappedData).toHaveProperty('p_email', 'john.doe@example.com');
      expect(response.body.mappedData).toHaveProperty('p_dob', '1990-01-01');
    });

    test('POST /api/submit should handle missing required fields', async () => {
      const response = await request(app)
        .post('/api/submit')
        .send({
          ehr: 'Athena'
          // Missing data field
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Missing required fields');
    });

    test('POST /api/submit should handle invalid EHR system', async () => {
      const response = await request(app)
        .post('/api/submit')
        .send({
          ehr: 'InvalidEHR',
          data: validPatientData
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Invalid EHR system');
    });

    test('POST /api/submit should handle empty patient data', async () => {
      const response = await request(app)
        .post('/api/submit')
        .send({
          ehr: 'Athena',
          data: {}
        })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('mappedData');
    });

    test('POST /api/submit should handle partial patient data', async () => {
      const partialData = {
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane.smith@example.com'
      };

      const response = await request(app)
        .post('/api/submit')
        .send({
          ehr: 'Athena',
          data: partialData
        })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.mappedData).toHaveProperty('name', 'Jane Smith');
      expect(response.body.mappedData).toHaveProperty('email', 'jane.smith@example.com');
    });
  });

  describe('4. Mappings Management Endpoint', () => {
    test('GET /api/mappings/:ehr should return EHR mappings', async () => {
      const response = await request(app)
        .get('/api/mappings/Athena')
        .expect(200);

      expect(response.body).toHaveProperty('ehr', 'Athena');
      expect(response.body).toHaveProperty('mappings');
      expect(response.body.mappings).toHaveProperty('patient');
      expect(Object.keys(response.body.mappings.patient).length).toBeGreaterThan(0);
    });

    test('GET /api/mappings/:ehr should handle non-existent EHR', async () => {
      const response = await request(app)
        .get('/api/mappings/NonExistentEHR')
        .expect(404);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('EHR system not found');
      expect(response.body).toHaveProperty('availableEHRs');
    });

    test('GET /api/mappings/Allscripts should return Allscripts mappings', async () => {
      const response = await request(app)
        .get('/api/mappings/Allscripts')
        .expect(200);

      expect(response.body).toHaveProperty('ehr', 'Allscripts');
      expect(response.body).toHaveProperty('mappings');
      expect(response.body.mappings).toHaveProperty('patient');

      // Verify Allscripts-specific field names
      const patientFields = Object.keys(response.body.mappings.patient);
      expect(patientFields.some(field => field.startsWith('p_'))).toBe(true);
    });
  });

  describe('5. Error Handling & Validation', () => {
    test('should handle malformed JSON requests', async () => {
      const response = await request(app)
        .post('/api/submit')
        .set('Content-Type', 'application/json')
        .send('invalid json')
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    test('should handle missing Content-Type header', async () => {
      const response = await request(app)
        .post('/api/submit')
        .send({
          ehr: 'Athena',
          data: { firstName: 'Test' }
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    test('should handle oversized requests', async () => {
      const largeData = {
        ehr: 'Athena',
        data: {
          firstName: 'Test',
          lastName: 'User',
          // Create a large string to test size limits
          largeField: 'x'.repeat(1000000) // 1MB string
        }
      };

      const response = await request(app)
        .post('/api/submit')
        .send(largeData)
        .expect(413); // Payload Too Large

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('6. Performance & Concurrency', () => {
    test('should handle multiple concurrent requests', async () => {
      const requests = [];
      const startTime = Date.now();

      // Send 5 concurrent requests
      for (let i = 0; i < 5; i++) {
        requests.push(
          request(app)
            .post('/api/submit')
            .send({
              ehr: 'Athena',
              data: {
                firstName: `User${i}`,
                lastName: 'Test',
                email: `user${i}@example.com`
              }
            })
        );
      }

      const responses = await Promise.all(requests);
      const endTime = Date.now();
      const duration = endTime - startTime;

      // All requests should succeed
      responses.forEach(response => {
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
      });

      // Performance should be reasonable (under 3 seconds for 5 requests)
      expect(duration).toBeLessThan(3000);
    });

    test('should handle rapid sequential requests', async () => {
      const startTime = Date.now();

      for (let i = 0; i < 10; i++) {
        const response = await request(app)
          .post('/api/submit')
          .send({
            ehr: 'Athena',
            data: {
              firstName: `Sequential${i}`,
              lastName: 'Test',
              email: `sequential${i}@example.com`
            }
          });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
      }

      const endTime = Date.now();
      const duration = endTime - startTime;

      // Sequential requests should be fast (under 2 seconds for 10 requests)
      expect(duration).toBeLessThan(2000);
    });
  });

  describe('7. Security & Input Validation', () => {
    test('should handle SQL injection attempts', async () => {
      const maliciousData = {
        firstName: "'; DROP TABLE patients; --",
        lastName: 'Test',
        email: 'test@example.com'
      };

      const response = await request(app)
        .post('/api/submit')
        .send({
          ehr: 'Athena',
          data: maliciousData
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      // Should handle the data without executing SQL
      expect(response.body.mappedData.name).toContain("'; DROP TABLE patients; --");
    });

    test('should handle XSS attempts', async () => {
      const maliciousData = {
        firstName: '<script>alert("xss")</script>',
        lastName: 'Test',
        email: 'test@example.com'
      };

      const response = await request(app)
        .post('/api/submit')
        .send({
          ehr: 'Athena',
          data: maliciousData
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      // Should handle the data without executing scripts
      expect(response.body.mappedData.name).toContain('<script>alert("xss")</script>');
    });

    test('should handle special characters in input', async () => {
      const specialData = {
        firstName: 'José',
        lastName: 'O\'Connor',
        email: 'jose.o\'connor@example.com',
        address: '123 Main St, Apt #4B, New York, NY 10001'
      };

      const response = await request(app)
        .post('/api/submit')
        .send({
          ehr: 'Athena',
          data: specialData
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.mappedData.name).toBe('José O\'Connor');
      expect(response.body.mappedData.email).toBe('jose.o\'connor@example.com');
    });
  });

  describe('8. CORS & Headers', () => {
    test('should include proper CORS headers', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.headers).toHaveProperty('access-control-allow-origin');
    });

    test('should handle preflight requests', async () => {
      const response = await request(app)
        .options('/api/submit')
        .set('Origin', 'http://localhost:3000')
        .set('Access-Control-Request-Method', 'POST')
        .set('Access-Control-Request-Headers', 'Content-Type')
        .expect(200);

      expect(response.headers).toHaveProperty('access-control-allow-methods');
      expect(response.headers).toHaveProperty('access-control-allow-headers');
    });
  });

  describe('9. API Documentation & Standards', () => {
    test('should return consistent response format', async () => {
      const response = await request(app)
        .post('/api/submit')
        .send({
          ehr: 'Athena',
          data: { firstName: 'Test', lastName: 'User', email: 'test@example.com' }
        })
        .expect(200);

      // Verify consistent response structure
      expect(response.body).toHaveProperty('success');
      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('ehr');
      expect(response.body).toHaveProperty('mappedData');
      expect(response.body).toHaveProperty('endpoint');
      expect(response.body).toHaveProperty('timestamp');
    });

    test('should return proper HTTP status codes', async () => {
      // Success case
      await request(app)
        .post('/api/submit')
        .send({
          ehr: 'Athena',
          data: { firstName: 'Test', lastName: 'User', email: 'test@example.com' }
        })
        .expect(200);

      // Bad request case
      await request(app)
        .post('/api/submit')
        .send({ ehr: 'InvalidEHR', data: {} })
        .expect(400);

      // Not found case
      await request(app)
        .get('/api/nonexistent')
        .expect(404);
    });
  });
});