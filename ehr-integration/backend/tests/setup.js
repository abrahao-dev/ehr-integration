// Global test setup
beforeAll(() => {
  // Set test environment
  process.env.NODE_ENV = 'test';
});

afterAll(() => {
  // Cleanup
});

// Global test utilities
global.testUtils = {
  // Helper function to create test patient data
  createTestPatientData: (overrides = {}) => ({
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
    symptoms: 'Headache',
    ...overrides
  }),

  // Helper function to create test EHR mappings
  createTestMappings: () => ({
    "Athena": {
      "patient": {
        "name": "PATIENT_IDENT_NAME",
        "gender": "GENDER_OF_PATIENT",
        "dob": "DATE_OF_BIRTH_PATIENT",
        "address": "PATIENT_LOCATION_ADDRESS",
        "phone": "TELEPHONE_NUMBER_PATIENT",
        "email": "PATIENT_EMAIL_ID",
        "emergencyContact": "EMERGENCY_CONTACT_PATIENT",
        "insuranceProvider": "INSURANCE_PROVIDER_PATIENT",
        "insurancePolicyNumber": "POLICY_NUMBER_INSURANCE_PATIENT",
        "primaryCarePhysician": "PRIMARY_CARE_DOCTOR_PATIENT",
        "allergies": "ALLERGIES_PATIENT",
        "currentMedications": "PATIENT_MEDICATIONS_CURRENT",
        "medicalHistory": "HISTORY_MEDICAL_PATIENT",
        "socialHistory": "HISTORY_SOCIAL_PATIENT",
        "familyHistory": "HISTORY_FAMILY_PATIENT"
      }
    },
    "Allscripts": {
      "patient": {
        "p_name": "NAME_OF_PAT",
        "p_gender": "GENDER_PAT",
        "p_dob": "BIRTHDATE_OF_PAT",
        "p_address": "ADDRESS_PAT",
        "p_phone": "PHONE_NUMBER_PAT",
        "p_email": "EMAIL_ID_PAT",
        "p_emergencyContact": "EMERGENCY_CONTACT_PAT",
        "p_insuranceProvider": "PROVIDER_INSURANCE_PAT",
        "p_insurancePolicyNumber": "POLICY_NUM_INSURANCE_PAT",
        "p_primaryCarePhysician": "PRIMARY_CARE_DOC_PAT",
        "p_medicalHistory": "HISTORY_MEDICAL_PAT",
        "p_allergies": "ALLERGIES_PAT",
        "p_currentMedications": "CURRENT_MEDS_PAT",
        "p_socialHistory": "SOCIAL_HISTORY_PAT",
        "p_familyHistory": "FAMILY_HISTORY_PAT"
      }
    }
  }),

  // Helper function to wait for async operations
  wait: (ms) => new Promise(resolve => setTimeout(resolve, ms)),

  // Helper function to create mock server
  createMockServer: (app) => {
    return new Promise((resolve) => {
      const server = app.listen(0, () => {
        const port = server.address().port;
        resolve({ server, port });
      });
    });
  }
};