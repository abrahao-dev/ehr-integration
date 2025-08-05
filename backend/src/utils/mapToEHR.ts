import * as fs from 'fs';
import * as path from 'path';

// Types for better type safety
interface PatientData {
  firstName?: string;
  lastName?: string;
  dob?: string;
  email?: string;
  phone?: string;
  address?: string;
  gender?: string;
  familyHistory?: string;
  medicalHistory?: string;
  socialHistory?: string;
  allergies?: string;
  currentMedications?: string;
  symptoms?: string;
  [key: string]: any;
}

interface EHRMapping {
  [ehrName: string]: {
    patient: {
      [fieldName: string]: string;
    };
  };
}

interface MappingResult {
  mappedData: any;
  endpoint: string;
}

// Load EHR mappings from JSON file
function loadEHRMappings(): EHRMapping {
  try {
    const mappingsPath = path.join(__dirname, '..', 'ehrMappings.json');
    const mappingsData = fs.readFileSync(mappingsPath, 'utf8');
    return JSON.parse(mappingsData);
  } catch (error) {
    console.error('Error loading EHR mappings:', error);
    throw new Error('Failed to load EHR mappings configuration');
  }
}

// Map patient data according to EHR-specific field mappings
function mapPatientDataToEHR(ehr: string, patientData: PatientData): any {
  const mappings = loadEHRMappings();

  if (!mappings[ehr]) {
    throw new Error(`EHR system '${ehr}' not found in mappings`);
  }

  const ehrMapping = mappings[ehr].patient;
  const mappedData: any = {};

  // Map each field according to the EHR-specific mapping
  Object.entries(ehrMapping).forEach(([ehrField, mappingKey]) => {
    // Find the corresponding value in patient data
    const value = patientData[mappingKey] || patientData[ehrField];

    if (value !== undefined) {
      mappedData[ehrField] = value;
    }
  });

  return mappedData;
}

// Simulate sending data to EHR endpoint
async function simulateEHRSubmission(ehr: string, mappedData: any): Promise<string> {
  // Simulate different endpoints for different EHRs
  const endpoints = {
    'Athena': 'https://api.athenahealth.com/v1/195900/patients',
    'Allscripts': 'https://api.allscripts.com/fhir/Patient'
  };

  const endpoint = endpoints[ehr as keyof typeof endpoints] || 'https://api.unknown-ehr.com/patients';

  // Simulate processing time
  await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200));

  // Log what would be sent (in real implementation, this would be an HTTP call)
  console.log(`\n📤 SIMULATING EHR SUBMISSION:`);
  console.log(`🏥 EHR System: ${ehr}`);
  console.log(`🔗 Endpoint: ${endpoint}`);
  console.log(`📋 Mapped Data:`, JSON.stringify(mappedData, null, 2));
  console.log(`⏱️  Timestamp: ${new Date().toISOString()}\n`);

  return endpoint;
}

// Main function to submit patient data to EHR
export async function submitPatientData(ehr: string, patientData: PatientData): Promise<MappingResult> {
  try {
    // Validate input
    if (!ehr || !patientData) {
      throw new Error('EHR system and patient data are required');
    }

    // Map the data according to EHR-specific mappings
    const mappedData = mapPatientDataToEHR(ehr, patientData);

    // Simulate sending to EHR endpoint
    const endpoint = await simulateEHRSubmission(ehr, mappedData);

    return {
      mappedData,
      endpoint
    };

  } catch (error: any) {
    console.error('Error in submitPatientData:', error);
    throw new Error(`Failed to submit patient data to ${ehr}: ${error.message}`);
  }
}

// Utility function to get available EHR systems
export function getAvailableEHRs(): string[] {
  try {
    const mappings = loadEHRMappings();
    return Object.keys(mappings);
  } catch (error) {
    console.error('Error getting available EHRs:', error);
    return [];
  }
}

// Utility function to validate EHR system
export function isValidEHR(ehr: string): boolean {
  const availableEHRs = getAvailableEHRs();
  return availableEHRs.includes(ehr);
}
