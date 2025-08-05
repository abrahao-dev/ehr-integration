import request from 'supertest';
import app from '../src/index';

describe('Simple EHR Integration Tests', () => {
  let server: any;

  beforeAll((done) => {
    server = app.listen(0, done);
  });

  afterAll((done) => {
    server.close(done);
  });

  describe('Health Check', () => {
    test('should return 200 for health check', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'OK');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('uptime');
    });
  });

  describe('EHR Systems', () => {
    test('should return available EHR systems', async () => {
      const response = await request(app)
        .get('/api/ehrs')
        .expect(200);

      expect(response.body).toHaveProperty('ehrs');
      expect(Array.isArray(response.body.ehrs)).toBe(true);
      expect(response.body.ehrs).toContain('Athena');
      expect(response.body.ehrs).toContain('Allscripts');
    });
  });

  describe('Patient Submission', () => {
    test('should successfully submit patient data to Athena', async () => {
      const patientData = {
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

      const response = await request(app)
        .post('/api/submit')
        .send({
          ehr: 'Athena',
          data: patientData
        })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('ehr', 'Athena');
      expect(response.body).toHaveProperty('mappedData');
      expect(response.body).toHaveProperty('endpoint');
      expect(response.body).toHaveProperty('timestamp');
    });

    test('should handle invalid EHR system', async () => {
      const response = await request(app)
        .post('/api/submit')
        .send({
          ehr: 'InvalidEHR',
          data: { firstName: 'Test', lastName: 'User' }
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Invalid EHR system');
    });

    test('should handle missing required fields', async () => {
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
  });

  describe('Mappings', () => {
    test('should return Athena mappings', async () => {
      const response = await request(app)
        .get('/api/mappings/Athena')
        .expect(200);

      expect(response.body).toHaveProperty('ehr', 'Athena');
      expect(response.body).toHaveProperty('mappings');
      expect(response.body.mappings).toHaveProperty('patient');
    });

    test('should handle non-existent EHR', async () => {
      const response = await request(app)
        .get('/api/mappings/NonExistentEHR')
        .expect(404);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('EHR system not found');
    });
  });
});