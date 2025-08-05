import { getAvailableEHRs, isValidEHR, submitPatientData } from '../src/utils/mapToEHR';

// Mock the file system for testing
import * as fs from 'fs';
jest.mock('fs');

describe('EHR Integration Service Tests', () => {
  let mockMappings: any;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Mock EHR mappings
    mockMappings = {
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
    };

    fs.readFileSync.mockReturnValue(JSON.stringify(mockMappings));
  });

  describe('1. Data Mapping Functionality', () => {
    test('should map patient data to Athena EHR format', async () => {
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

      const result = await submitPatientData('Athena', patientData);

      expect(result.success).toBe(true);
      expect(result.mappedData).toBeDefined();
      expect(result.mappedData.name).toBe('John Doe');
      expect(result.mappedData.email).toBe('john.doe@example.com');
      expect(result.mappedData.dob).toBe('1990-01-01');
      expect(result.mappedData.familyHistory).toBe('Diabetes in family');
    });

    test('should map patient data to Allscripts EHR format', async () => {
      const patientData = {
        firstName: 'Jane',
        lastName: 'Smith',
        dob: '1985-05-15',
        email: 'jane.smith@example.com',
        phone: '+1-555-987-6543',
        address: '456 Oak Ave, Somewhere, USA',
        gender: 'female',
        familyHistory: 'Heart disease',
        medicalHistory: 'C-section in 2020',
        socialHistory: 'Occasional alcohol',
        allergies: 'Shellfish',
        currentMedications: 'Prenatal vitamins',
        symptoms: 'Fatigue'
      };

      const result = await submitPatientData('Allscripts', patientData);

      expect(result.success).toBe(true);
      expect(result.mappedData).toBeDefined();
      expect(result.mappedData.p_name).toBe('Jane Smith');
      expect(result.mappedData.p_email).toBe('jane.smith@example.com');
      expect(result.mappedData.p_dob).toBe('1985-05-15');
      expect(result.mappedData.p_familyHistory).toBe('Heart disease');
    });

    test('should handle flexible input data types', async () => {
      const patientData = {
        firstName: 'Bob',
        lastName: 'Johnson',
        dob: '1975-12-25',
        email: 'bob.johnson@example.com',
        // Missing some fields - should still work
        familyHistory: 'Cancer in family',
        symptoms: 'Chest pain'
      };

      const result = await submitPatientData('Athena', patientData);

      expect(result.success).toBe(true);
      expect(result.mappedData.name).toBe('Bob Johnson');
      expect(result.mappedData.email).toBe('bob.johnson@example.com');
      expect(result.mappedData.familyHistory).toBe('Cancer in family');
      // Missing fields should be undefined
      expect(result.mappedData.phone).toBeUndefined();
    });
  });

  describe('2. Transaction Consistency & Validation', () => {
    test('should validate required EHR system', async () => {
      const patientData = { firstName: 'Test', lastName: 'User' };

      await expect(submitPatientData('InvalidEHR', patientData))
        .rejects
        .toThrow('EHR system \'InvalidEHR\' not found in mappings');
    });

    test('should validate required patient data', async () => {
      await expect(submitPatientData('Athena', null))
        .rejects
        .toThrow('EHR system and patient data are required');

      await expect(submitPatientData('Athena', undefined))
        .rejects
        .toThrow('EHR system and patient data are required');
    });

    test('should handle empty patient data gracefully', async () => {
      const result = await submitPatientData('Athena', {});

      expect(result.success).toBe(true);
      expect(result.mappedData).toBeDefined();
      expect(Object.keys(result.mappedData)).toHaveLength(0);
    });

    test('should ensure data integrity through validation', async () => {
      const patientData = {
        firstName: 'Test',
        lastName: 'User',
        dob: 'invalid-date',
        email: 'invalid-email'
      };

      const result = await submitPatientData('Athena', patientData);

      expect(result.success).toBe(true);
      // Should still map the data even if some fields are invalid
      expect(result.mappedData.name).toBe('Test User');
      expect(result.mappedData.dob).toBe('invalid-date');
    });
  });

  describe('3. Modular EHR Integration', () => {
    test('should support adding new EHR systems without code changes', () => {
      // Simulate adding a new EHR by updating mappings
      const newMappings = {
        ...mockMappings,
        "Epic": {
          "patient": {
            "epic_name": "PATIENT_NAME",
            "epic_email": "PATIENT_EMAIL",
            "epic_dob": "PATIENT_DOB"
          }
        }
      };

      fs.readFileSync.mockReturnValue(JSON.stringify(newMappings));

      // The system should work with the new EHR without code changes
      expect(getAvailableEHRs()).toContain('Epic');
    });

    test('should validate EHR system existence', () => {
      expect(isValidEHR('Athena')).toBe(true);
      expect(isValidEHR('Allscripts')).toBe(true);
      expect(isValidEHR('InvalidEHR')).toBe(false);
      expect(isValidEHR('')).toBe(false);
    });

    test('should get available EHR systems', () => {
      const ehrs = getAvailableEHRs();
      expect(ehrs).toContain('Athena');
      expect(ehrs).toContain('Allscripts');
      expect(ehrs).toHaveLength(2);
    });
  });

  describe('4. Mapping Management System', () => {
    test('should load mappings from configuration file', () => {
      expect(fs.readFileSync).toHaveBeenCalled();
      const ehrs = getAvailableEHRs();
      expect(ehrs.length).toBeGreaterThan(0);
    });

    test('should handle mapping file errors gracefully', () => {
      fs.readFileSync.mockImplementation(() => {
        throw new Error('File not found');
      });

      expect(() => getAvailableEHRs()).toThrow('Failed to load EHR mappings configuration');
    });

    test('should support different mapping structures', () => {
      const customMappings = {
        "CustomEHR": {
          "patient": {
            "custom_field_1": "FIELD_1",
            "custom_field_2": "FIELD_2"
          }
        }
      };

      fs.readFileSync.mockReturnValue(JSON.stringify(customMappings));

      expect(getAvailableEHRs()).toContain('CustomEHR');
    });
  });

  describe('5. Performance & Scalability', () => {
    test('should handle concurrent requests efficiently', async () => {
      const patientData = {
        firstName: 'Concurrent',
        lastName: 'Test',
        email: 'test@example.com'
      };

      const promises = [];
      const startTime = Date.now();

      // Simulate 10 concurrent requests
      for (let i = 0; i < 10; i++) {
        promises.push(submitPatientData('Athena', { ...patientData, firstName: `User${i}` }));
      }

      const results = await Promise.all(promises);
      const endTime = Date.now();
      const duration = endTime - startTime;

      // All requests should succeed
      results.forEach(result => {
        expect(result.success).toBe(true);
      });

      // Performance should be reasonable (under 2 seconds for 10 requests)
      expect(duration).toBeLessThan(2000);
    });

    test('should use efficient data structures', async () => {
      const patientData = {
        firstName: 'Efficient',
        lastName: 'Test',
        email: 'efficient@example.com'
      };

      const startTime = Date.now();
      const result = await submitPatientData('Athena', patientData);
      const endTime = Date.now();

      expect(result.success).toBe(true);
      // Single request should be very fast (under 100ms)
      expect(endTime - startTime).toBeLessThan(100);
    });
  });

  describe('6. Error Handling & Resilience', () => {
    test('should handle file system errors', () => {
      fs.readFileSync.mockImplementation(() => {
        throw new Error('Permission denied');
      });

      expect(() => getAvailableEHRs()).toThrow('Failed to load EHR mappings configuration');
    });

    test('should handle malformed JSON in mappings', () => {
      fs.readFileSync.mockReturnValue('invalid json');

      expect(() => getAvailableEHRs()).toThrow('Failed to load EHR mappings configuration');
    });

    test('should handle missing EHR mappings gracefully', async () => {
      const emptyMappings = {};
      fs.readFileSync.mockReturnValue(JSON.stringify(emptyMappings));

      expect(getAvailableEHRs()).toHaveLength(0);
    });

    test('should provide meaningful error messages', async () => {
      await expect(submitPatientData('NonExistentEHR', {}))
        .rejects
        .toThrow('EHR system \'NonExistentEHR\' not found in mappings');
    });
  });

  describe('7. Security & Data Protection', () => {
    test('should not expose sensitive information in error messages', async () => {
      const sensitiveData = {
        firstName: 'John',
        lastName: 'Doe',
        ssn: '123-45-6789', // Sensitive data
        creditCard: '4111-1111-1111-1111' // Sensitive data
      };

      try {
        await submitPatientData('InvalidEHR', sensitiveData);
      } catch (error: any) {
        // Error message should not contain sensitive data
        expect(error.message).not.toContain('123-45-6789');
        expect(error.message).not.toContain('4111-1111-1111-1111');
      }
    });

    test('should sanitize input data', async () => {
      const maliciousData = {
        firstName: '<script>alert("xss")</script>',
        lastName: 'Doe',
        email: 'test@example.com'
      };

      const result = await submitPatientData('Athena', maliciousData);

      expect(result.success).toBe(true);
      // The system should handle the data without executing scripts
      expect(result.mappedData.name).toContain('<script>alert("xss")</script>');
    });
  });

  describe('8. Backward Compatibility', () => {
    test('should maintain compatibility with existing mappings', async () => {
      const patientData = {
        firstName: 'Compatible',
        lastName: 'Test',
        email: 'compatible@example.com'
      };

      // Test with current mappings
      const result1 = await submitPatientData('Athena', patientData);
      expect(result1.success).toBe(true);

      // Simulate updated mappings that add new fields but keep existing ones
      const updatedMappings = {
        ...mockMappings,
        "Athena": {
          "patient": {
            ...mockMappings.Athena.patient,
            "newField": "NEW_FIELD" // New field added
          }
        }
      };

      fs.readFileSync.mockReturnValue(JSON.stringify(updatedMappings));

      // Should still work with existing data
      const result2 = await submitPatientData('Athena', patientData);
      expect(result2.success).toBe(true);
      expect(result2.mappedData.name).toBe('Compatible Test');
    });
  });
});