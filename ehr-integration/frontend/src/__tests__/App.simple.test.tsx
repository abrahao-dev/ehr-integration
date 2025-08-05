import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('EHR Integration Frontend - Simple Tests', () => {
  it('should render the main application header', () => {
    render(<App />);

    expect(screen.getByText('🏥 EHR Integration System')).toBeDefined();
    expect(screen.getByText('Internal tool for mapping and submitting patient data to EHR systems')).toBeDefined();
  });

  it('should render the patient data submission form', () => {
    render(<App />);

    expect(screen.getByText('Patient Data Submission')).toBeDefined();
    expect(screen.getByText('EHR System Selection')).toBeDefined();
    expect(screen.getByText('Patient Demographics')).toBeDefined();
    expect(screen.getByText('Medical Information')).toBeDefined();
  });

  it('should render form fields', () => {
    render(<App />);

    // Check that key form fields are present
    expect(screen.getByLabelText('First Name *')).toBeDefined();
    expect(screen.getByLabelText('Last Name *')).toBeDefined();
    expect(screen.getByLabelText('Date of Birth *')).toBeDefined();
    expect(screen.getByLabelText('Email *')).toBeDefined();
  });

  it('should render form action buttons', () => {
    render(<App />);

    expect(screen.getByRole('button', { name: 'Submit to EHR' })).toBeDefined();
    expect(screen.getByRole('button', { name: 'Reset Form' })).toBeDefined();
  });

  it('should render footer with developer information', () => {
    render(<App />);

    expect(screen.getByText('Developed by')).toBeDefined();
    expect(screen.getByText('contato.matheusabrahao@gmail.com')).toBeDefined();
  });

  it('should have proper form structure', () => {
    render(<App />);

    // Check that the form has proper sections
    expect(screen.getByText('EHR System Selection')).toBeDefined();
    expect(screen.getByText('Patient Demographics')).toBeDefined();
    expect(screen.getByText('Medical Information')).toBeDefined();
  });

  it('should have accessible form elements', () => {
    render(<App />);

    // Check that form elements have proper labels
    const firstNameInput = screen.getByLabelText('First Name *');
    const lastNameInput = screen.getByLabelText('Last Name *');
    const emailInput = screen.getByLabelText('Email *');

    expect(firstNameInput).toBeDefined();
    expect(lastNameInput).toBeDefined();
    expect(emailInput).toBeDefined();
  });
});