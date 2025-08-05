import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import App from '../App';

import { vi } from 'vitest';

// Mock axios
vi.mock('axios');
const mockedAxios = axios as any;

describe('EHR Integration Frontend Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('1. Component Rendering', () => {
    test('should render the main application header', () => {
      render(<App />);

      expect(screen.getByText('🏥 EHR Integration System')).toBeInTheDocument();
      expect(screen.getByText('Internal tool for mapping and submitting patient data to EHR systems')).toBeInTheDocument();
    });

    test('should render the patient data submission form', () => {
      render(<App />);

      expect(screen.getByText('Patient Data Submission')).toBeInTheDocument();
      expect(screen.getByText('EHR System Selection')).toBeInTheDocument();
      expect(screen.getByText('Patient Demographics')).toBeInTheDocument();
      expect(screen.getByText('Medical Information')).toBeInTheDocument();
    });

    test('should render all form fields', () => {
      render(<App />);

      // EHR Selection
      expect(screen.getByLabelText('Select EHR System:')).toBeInTheDocument();

      // Patient Demographics
      expect(screen.getByLabelText('First Name *')).toBeInTheDocument();
      expect(screen.getByLabelText('Last Name *')).toBeInTheDocument();
      expect(screen.getByLabelText('Date of Birth *')).toBeInTheDocument();
      expect(screen.getByLabelText('Gender')).toBeInTheDocument();
      expect(screen.getByLabelText('Email *')).toBeInTheDocument();
      expect(screen.getByLabelText('Phone Number')).toBeInTheDocument();
      expect(screen.getByLabelText('Address')).toBeInTheDocument();

      // Medical Information
      expect(screen.getByLabelText('Current Symptoms')).toBeInTheDocument();
      expect(screen.getByLabelText('Allergies')).toBeInTheDocument();
      expect(screen.getByLabelText('Current Medications')).toBeInTheDocument();
      expect(screen.getByLabelText('Medical History')).toBeInTheDocument();
      expect(screen.getByLabelText('Family History')).toBeInTheDocument();
      expect(screen.getByLabelText('Social History')).toBeInTheDocument();
    });

    test('should render form action buttons', () => {
      render(<App />);

      expect(screen.getByRole('button', { name: 'Submit to EHR' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Reset Form' })).toBeInTheDocument();
    });

    test('should render footer with developer information', () => {
      render(<App />);

      expect(screen.getByText('Developed by')).toBeInTheDocument();
      expect(screen.getByText('contato.matheusabrahao@gmail.com')).toBeInTheDocument();
      expect(screen.getByText('LinkedIn')).toBeInTheDocument();
      expect(screen.getByText('GitHub')).toBeInTheDocument();
    });
  });

  describe('2. Form Interaction & State Management', () => {
    test('should update form fields when user types', async () => {
      const user = userEvent.setup();
      render(<App />);

      const firstNameInput = screen.getByLabelText('First Name *');
      const lastNameInput = screen.getByLabelText('Last Name *');
      const emailInput = screen.getByLabelText('Email *');

      await user.type(firstNameInput, 'John');
      await user.type(lastNameInput, 'Doe');
      await user.type(emailInput, 'john.doe@example.com');

      expect(firstNameInput).toHaveValue('John');
      expect(lastNameInput).toHaveValue('Doe');
      expect(emailInput).toHaveValue('john.doe@example.com');
    });

    test('should change EHR system selection', async () => {
      const user = userEvent.setup();
      render(<App />);

      const ehrSelect = screen.getByLabelText('Select EHR System:');

      // Default should be Athena
      expect(ehrSelect).toHaveValue('Athena');

      // Change to Allscripts
      await user.selectOptions(ehrSelect, 'Allscripts');
      expect(ehrSelect).toHaveValue('Allscripts');
    });

    test('should handle gender selection', async () => {
      const user = userEvent.setup();
      render(<App />);

      const genderSelect = screen.getByLabelText('Gender');

      // Default should be empty
      expect(genderSelect).toHaveValue('');

      // Select male
      await user.selectOptions(genderSelect, 'male');
      expect(genderSelect).toHaveValue('male');

      // Select female
      await user.selectOptions(genderSelect, 'female');
      expect(genderSelect).toHaveValue('female');
    });

    test('should handle textarea inputs', async () => {
      const user = userEvent.setup();
      render(<App />);

      const symptomsTextarea = screen.getByLabelText('Current Symptoms');
      const allergiesTextarea = screen.getByLabelText('Allergies');

      await user.type(symptomsTextarea, 'Headache and fatigue');
      await user.type(allergiesTextarea, 'Penicillin, shellfish');

      expect(symptomsTextarea).toHaveValue('Headache and fatigue');
      expect(allergiesTextarea).toHaveValue('Penicillin, shellfish');
    });

    test('should reset form when reset button is clicked', async () => {
      const user = userEvent.setup();
      render(<App />);

      const firstNameInput = screen.getByLabelText('First Name *');
      const lastNameInput = screen.getByLabelText('Last Name *');
      const emailInput = screen.getByLabelText('Email *');
      const resetButton = screen.getByRole('button', { name: 'Reset Form' });

      // Fill in some fields
      await user.type(firstNameInput, 'John');
      await user.type(lastNameInput, 'Doe');
      await user.type(emailInput, 'john.doe@example.com');

      // Verify fields are filled
      expect(firstNameInput).toHaveValue('John');
      expect(lastNameInput).toHaveValue('Doe');
      expect(emailInput).toHaveValue('john.doe@example.com');

      // Click reset
      await user.click(resetButton);

      // Verify fields are cleared
      expect(firstNameInput).toHaveValue('');
      expect(lastNameInput).toHaveValue('');
      expect(emailInput).toHaveValue('');
    });
  });

  describe('3. Form Validation', () => {
    test('should require first name, last name, date of birth, and email', async () => {
      const user = userEvent.setup();
      render(<App />);

      const submitButton = screen.getByRole('button', { name: 'Submit to EHR' });

      // Try to submit without required fields
      await user.click(submitButton);

      // Form should not submit and show validation errors
      expect(mockedAxios.post).not.toHaveBeenCalled();
    });

    test('should validate email format', async () => {
      const user = userEvent.setup();
      render(<App />);

      const emailInput = screen.getByLabelText('Email *');

      // Enter invalid email
      await user.type(emailInput, 'invalid-email');

      // The browser's built-in email validation should prevent submission
      const submitButton = screen.getByRole('button', { name: 'Submit to EHR' });
      await user.click(submitButton);

      expect(mockedAxios.post).not.toHaveBeenCalled();
    });

    test('should validate date format', async () => {
      const user = userEvent.setup();
      render(<App />);

      const dobInput = screen.getByLabelText('Date of Birth *');

      // Enter invalid date
      await user.type(dobInput, 'invalid-date');

      // The browser's built-in date validation should prevent submission
      const submitButton = screen.getByRole('button', { name: 'Submit to EHR' });
      await user.click(submitButton);

      expect(mockedAxios.post).not.toHaveBeenCalled();
    });
  });

  describe('4. API Integration & Error Handling', () => {
    test('should successfully submit form data to API', async () => {
      const user = userEvent.setup();

      // Mock successful API response
      mockedAxios.post = vi.fn().mockResolvedValueOnce({
        data: {
          success: true,
          message: 'Patient data submitted successfully',
          ehr: 'Athena',
          mappedData: {
            name: 'John Doe',
            email: 'john.doe@example.com',
            dob: '1990-01-01'
          },
          endpoint: 'https://api.athenahealth.com/v1/195900/patients',
          timestamp: '2025-08-05T16:53:29.822Z'
        }
      });

      render(<App />);

      // Fill in required fields
      await user.type(screen.getByLabelText('First Name *'), 'John');
      await user.type(screen.getByLabelText('Last Name *'), 'Doe');
      await user.type(screen.getByLabelText('Date of Birth *'), '1990-01-01');
      await user.type(screen.getByLabelText('Email *'), 'john.doe@example.com');

      // Submit form
      await user.click(screen.getByRole('button', { name: 'Submit to EHR' }));

      // Verify API call
      await waitFor(() => {
        expect(mockedAxios.post).toHaveBeenCalledWith(
          'http://localhost:3001/api/submit',
          {
            ehr: 'Athena',
            data: {
              firstName: 'John',
              lastName: 'Doe',
              dob: '1990-01-01',
              email: 'john.doe@example.com',
              phone: '',
              address: '',
              gender: '',
              familyHistory: '',
              medicalHistory: '',
              socialHistory: '',
              allergies: '',
              currentMedications: '',
              symptoms: ''
            }
          }
        );
      });

      // Verify success message
      await waitFor(() => {
        expect(screen.getByText('✅ Success')).toBeInTheDocument();
        expect(screen.getByText('Patient data submitted successfully')).toBeInTheDocument();
      });
    });

    test('should handle API errors gracefully', async () => {
      const user = userEvent.setup();

      // Mock API error
      mockedAxios.post.mockRejectedValueOnce({
        response: {
          data: {
            error: 'Invalid EHR system',
            validEHRs: ['Athena', 'Allscripts']
          }
        }
      });

      render(<App />);

      // Fill in required fields
      await user.type(screen.getByLabelText('First Name *'), 'John');
      await user.type(screen.getByLabelText('Last Name *'), 'Doe');
      await user.type(screen.getByLabelText('Date of Birth *'), '1990-01-01');
      await user.type(screen.getByLabelText('Email *'), 'john.doe@example.com');

      // Submit form
      await user.click(screen.getByRole('button', { name: 'Submit to EHR' }));

      // Verify error message
      await waitFor(() => {
        expect(screen.getByText('❌ Error')).toBeInTheDocument();
        expect(screen.getByText('Invalid EHR system')).toBeInTheDocument();
      });
    });

    test('should handle network errors', async () => {
      const user = userEvent.setup();

      // Mock network error
      mockedAxios.post.mockRejectedValueOnce(new Error('Network Error'));

      render(<App />);

      // Fill in required fields
      await user.type(screen.getByLabelText('First Name *'), 'John');
      await user.type(screen.getByLabelText('Last Name *'), 'Doe');
      await user.type(screen.getByLabelText('Date of Birth *'), '1990-01-01');
      await user.type(screen.getByLabelText('Email *'), 'john.doe@example.com');

      // Submit form
      await user.click(screen.getByRole('button', { name: 'Submit to EHR' }));

      // Verify error message
      await waitFor(() => {
        expect(screen.getByText('❌ Error')).toBeInTheDocument();
        expect(screen.getByText('Network Error')).toBeInTheDocument();
      });
    });

    test('should show loading state during submission', async () => {
      const user = userEvent.setup();

      // Mock delayed API response
      mockedAxios.post.mockImplementation(() =>
        new Promise(resolve => setTimeout(() => resolve({
          data: {
            success: true,
            message: 'Patient data submitted successfully',
            ehr: 'Athena',
            mappedData: {},
            endpoint: 'https://api.athenahealth.com/v1/195900/patients',
            timestamp: '2025-08-05T16:53:29.822Z'
          }
        }), 100))
      );

      render(<App />);

      // Fill in required fields
      await user.type(screen.getByLabelText('First Name *'), 'John');
      await user.type(screen.getByLabelText('Last Name *'), 'Doe');
      await user.type(screen.getByLabelText('Date of Birth *'), '1990-01-01');
      await user.type(screen.getByLabelText('Email *'), 'john.doe@example.com');

      // Submit form
      await user.click(screen.getByRole('button', { name: 'Submit to EHR' }));

      // Verify loading state
      expect(screen.getByText('Submitting...')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Submitting...' })).toBeDisabled();

      // Wait for completion
      await waitFor(() => {
        expect(screen.getByText('Submit to EHR')).toBeInTheDocument();
      });
    });
  });

  describe('5. Result Display', () => {
    test('should display successful submission results', async () => {
      const user = userEvent.setup();

      const mockResponse = {
        success: true,
        message: 'Patient data submitted successfully',
        ehr: 'Athena',
        mappedData: {
          name: 'John Doe',
          email: 'john.doe@example.com',
          dob: '1990-01-01',
          familyHistory: 'Diabetes in family'
        },
        endpoint: 'https://api.athenahealth.com/v1/195900/patients',
        timestamp: '2025-08-05T16:53:29.822Z'
      };

      mockedAxios.post.mockResolvedValueOnce({ data: mockResponse });

      render(<App />);

      // Fill and submit form
      await user.type(screen.getByLabelText('First Name *'), 'John');
      await user.type(screen.getByLabelText('Last Name *'), 'Doe');
      await user.type(screen.getByLabelText('Date of Birth *'), '1990-01-01');
      await user.type(screen.getByLabelText('Email *'), 'john.doe@example.com');
      await user.click(screen.getByRole('button', { name: 'Submit to EHR' }));

      // Verify result display
      await waitFor(() => {
        expect(screen.getByText('✅ Success')).toBeInTheDocument();
        expect(screen.getByText('Patient data submitted successfully')).toBeInTheDocument();
        expect(screen.getByText('Submission Details:')).toBeInTheDocument();
        expect(screen.getByText('EHR System: Athena')).toBeInTheDocument();
        expect(screen.getByText('Endpoint: https://api.athenahealth.com/v1/195900/patients')).toBeInTheDocument();
        expect(screen.getByText('View Mapped Data')).toBeInTheDocument();
      });
    });

    test('should display mapped data in expandable section', async () => {
      const user = userEvent.setup();

      const mockResponse = {
        success: true,
        message: 'Patient data submitted successfully',
        ehr: 'Athena',
        mappedData: {
          name: 'John Doe',
          email: 'john.doe@example.com',
          dob: '1990-01-01'
        },
        endpoint: 'https://api.athenahealth.com/v1/195900/patients',
        timestamp: '2025-08-05T16:53:29.822Z'
      };

      mockedAxios.post.mockResolvedValueOnce({ data: mockResponse });

      render(<App />);

      // Fill and submit form
      await user.type(screen.getByLabelText('First Name *'), 'John');
      await user.type(screen.getByLabelText('Last Name *'), 'Doe');
      await user.type(screen.getByLabelText('Date of Birth *'), '1990-01-01');
      await user.type(screen.getByLabelText('Email *'), 'john.doe@example.com');
      await user.click(screen.getByRole('button', { name: 'Submit to EHR' }));

      // Click to expand mapped data
      await waitFor(() => {
        const viewButton = screen.getByText('View Mapped Data');
        user.click(viewButton);
      });

      // Verify mapped data is displayed
      await waitFor(() => {
        expect(screen.getByText(/"name": "John Doe"/)).toBeInTheDocument();
        expect(screen.getByText(/"email": "john.doe@example.com"/)).toBeInTheDocument();
        expect(screen.getByText(/"dob": "1990-01-01"/)).toBeInTheDocument();
      });
    });
  });

  describe('6. Accessibility', () => {
    test('should have proper form labels and associations', () => {
      render(<App />);

      // Check that all form fields have proper labels
      expect(screen.getByLabelText('First Name *')).toBeInTheDocument();
      expect(screen.getByLabelText('Last Name *')).toBeInTheDocument();
      expect(screen.getByLabelText('Date of Birth *')).toBeInTheDocument();
      expect(screen.getByLabelText('Email *')).toBeInTheDocument();
    });

    test('should have proper button roles and states', () => {
      render(<App />);

      const submitButton = screen.getByRole('button', { name: 'Submit to EHR' });
      const resetButton = screen.getByRole('button', { name: 'Reset Form' });

      expect(submitButton).toBeInTheDocument();
      expect(resetButton).toBeInTheDocument();
      expect(submitButton).not.toBeDisabled();
    });

    test('should have proper heading structure', () => {
      render(<App />);

      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument();
    });
  });

  describe('7. Responsive Design', () => {
    test('should handle different screen sizes', () => {
      // Test with mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });

      render(<App />);

      // Form should still be accessible
      expect(screen.getByLabelText('First Name *')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Submit to EHR' })).toBeInTheDocument();
    });
  });

  describe('8. Error Recovery', () => {
    test('should allow resubmission after error', async () => {
      const user = userEvent.setup();

      // Mock first call to fail, second to succeed
      mockedAxios.post
        .mockRejectedValueOnce({
          response: { data: { error: 'Network error' } }
        })
        .mockResolvedValueOnce({
          data: {
            success: true,
            message: 'Patient data submitted successfully',
            ehr: 'Athena',
            mappedData: {},
            endpoint: 'https://api.athenahealth.com/v1/195900/patients',
            timestamp: '2025-08-05T16:53:29.822Z'
          }
        });

      render(<App />);

      // Fill in required fields
      await user.type(screen.getByLabelText('First Name *'), 'John');
      await user.type(screen.getByLabelText('Last Name *'), 'Doe');
      await user.type(screen.getByLabelText('Date of Birth *'), '1990-01-01');
      await user.type(screen.getByLabelText('Email *'), 'john.doe@example.com');

      // First submission (fails)
      await user.click(screen.getByRole('button', { name: 'Submit to EHR' }));

      await waitFor(() => {
        expect(screen.getByText('❌ Error')).toBeInTheDocument();
      });

      // Second submission (succeeds)
      await user.click(screen.getByRole('button', { name: 'Submit to EHR' }));

      await waitFor(() => {
        expect(screen.getByText('✅ Success')).toBeInTheDocument();
      });

      // Verify both API calls were made
      expect(mockedAxios.post).toHaveBeenCalledTimes(2);
    });
  });
});