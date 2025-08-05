import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock IntersectionObserver
global.IntersectionObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// Mock ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// Mock scrollTo
global.scrollTo = vi.fn();

// Global test utilities
global.testUtils = {
  // Helper function to wait for async operations
  wait: (ms: number) => new Promise(resolve => setTimeout(resolve, ms)),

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

  // Helper function to create mock API response
  createMockApiResponse: (overrides = {}) => ({
    success: true,
    message: 'Patient data submitted successfully',
    ehr: 'Athena',
    mappedData: {
      name: 'John Doe',
      email: 'john.doe@example.com',
      dob: '1990-01-01'
    },
    endpoint: 'https://api.athenahealth.com/v1/195900/patients',
    timestamp: '2025-08-05T16:53:29.822Z',
    ...overrides
  })
};