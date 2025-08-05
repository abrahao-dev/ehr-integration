import axios from 'axios';
import { useState } from 'react';
import './App.css';

interface PatientData {
  firstName: string;
  lastName: string;
  dob: string;
  email: string;
  phone: string;
  address: string;
  gender: string;
  familyHistory: string;
  medicalHistory: string;
  socialHistory: string;
  allergies: string;
  currentMedications: string;
  symptoms: string;
}

interface SubmissionResult {
  success: boolean;
  message: string;
  ehr?: string;
  mappedData?: any;
  endpoint?: string;
  timestamp?: string;
}

function App() {
  const [selectedEHR, setSelectedEHR] = useState<string>('Athena');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [patientData, setPatientData] = useState<PatientData>({
    firstName: '',
    lastName: '',
    dob: '',
    email: '',
    phone: '',
    address: '',
    gender: '',
    familyHistory: '',
    medicalHistory: '',
    socialHistory: '',
    allergies: '',
    currentMedications: '',
    symptoms: ''
  });

  const handleInputChange = (field: keyof PatientData, value: string) => {
    setPatientData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setResult(null);

    try {
      const response = await axios.post('http://localhost:3001/api/submit', {
        ehr: selectedEHR,
        data: patientData
      });

      setResult({
        success: true,
        message: response.data.message,
        ehr: response.data.ehr,
        mappedData: response.data.mappedData,
        endpoint: response.data.endpoint,
        timestamp: response.data.timestamp
      });
    } catch (error: any) {
      setResult({
        success: false,
        message: error.response?.data?.error || error.message || 'An error occurred'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setPatientData({
      firstName: '',
      lastName: '',
      dob: '',
      email: '',
      phone: '',
      address: '',
      gender: '',
      familyHistory: '',
      medicalHistory: '',
      socialHistory: '',
      allergies: '',
      currentMedications: '',
      symptoms: ''
    });
    setResult(null);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🏥 EHR Integration System</h1>
        <p>Internal tool for mapping and submitting patient data to EHR systems</p>
      </header>

      <main className="app-main">
        <div className="form-container">
          <h2>Patient Data Submission</h2>

          <form onSubmit={handleSubmit} className="patient-form">
            {/* EHR Selection */}
            <div className="form-section">
              <h3>EHR System Selection</h3>
              <div className="form-group">
                <label htmlFor="ehr-select">Select EHR System:</label>
                <select
                  id="ehr-select"
                  value={selectedEHR}
                  onChange={(e) => setSelectedEHR(e.target.value)}
                  className="form-select"
                >
                  <option value="Athena">Athena</option>
                  <option value="Allscripts">Allscripts</option>
                </select>
              </div>
            </div>

            {/* Patient Demographics */}
            <div className="form-section">
              <h3>Patient Demographics</h3>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="firstName">First Name *</label>
                  <input
                    type="text"
                    id="firstName"
                    value={patientData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    required
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="lastName">Last Name *</label>
                  <input
                    type="text"
                    id="lastName"
                    value={patientData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    required
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="dob">Date of Birth *</label>
                  <input
                    type="date"
                    id="dob"
                    value={patientData.dob}
                    onChange={(e) => handleInputChange('dob', e.target.value)}
                    required
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="gender">Gender</label>
                  <select
                    id="gender"
                    value={patientData.gender}
                    onChange={(e) => handleInputChange('gender', e.target.value)}
                    className="form-select"
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="email">Email *</label>
                <input
                  type="email"
                  id="email"
                  value={patientData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  required
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone Number</label>
                <input
                  type="tel"
                  id="phone"
                  value={patientData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="address">Address</label>
                <textarea
                  id="address"
                  value={patientData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  className="form-textarea"
                  rows={3}
                />
              </div>
            </div>

            {/* Medical Information */}
            <div className="form-section">
              <h3>Medical Information</h3>

              <div className="form-group">
                <label htmlFor="symptoms">Current Symptoms</label>
                <textarea
                  id="symptoms"
                  value={patientData.symptoms}
                  onChange={(e) => handleInputChange('symptoms', e.target.value)}
                  className="form-textarea"
                  rows={3}
                  placeholder="Describe current symptoms..."
                />
              </div>

              <div className="form-group">
                <label htmlFor="allergies">Allergies</label>
                <textarea
                  id="allergies"
                  value={patientData.allergies}
                  onChange={(e) => handleInputChange('allergies', e.target.value)}
                  className="form-textarea"
                  rows={2}
                  placeholder="List any allergies..."
                />
              </div>

              <div className="form-group">
                <label htmlFor="currentMedications">Current Medications</label>
                <textarea
                  id="currentMedications"
                  value={patientData.currentMedications}
                  onChange={(e) => handleInputChange('currentMedications', e.target.value)}
                  className="form-textarea"
                  rows={2}
                  placeholder="List current medications..."
                />
              </div>

              <div className="form-group">
                <label htmlFor="medicalHistory">Medical History</label>
                <textarea
                  id="medicalHistory"
                  value={patientData.medicalHistory}
                  onChange={(e) => handleInputChange('medicalHistory', e.target.value)}
                  className="form-textarea"
                  rows={3}
                  placeholder="Previous diagnoses, surgeries, conditions..."
                />
              </div>

              <div className="form-group">
                <label htmlFor="familyHistory">Family History</label>
                <textarea
                  id="familyHistory"
                  value={patientData.familyHistory}
                  onChange={(e) => handleInputChange('familyHistory', e.target.value)}
                  className="form-textarea"
                  rows={3}
                  placeholder="Family medical history..."
                />
              </div>

              <div className="form-group">
                <label htmlFor="socialHistory">Social History</label>
                <textarea
                  id="socialHistory"
                  value={patientData.socialHistory}
                  onChange={(e) => handleInputChange('socialHistory', e.target.value)}
                  className="form-textarea"
                  rows={3}
                  placeholder="Lifestyle, occupation, habits..."
                />
              </div>
            </div>

            {/* Form Actions */}
            <div className="form-actions">
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn btn-primary"
              >
                {isSubmitting ? 'Submitting...' : 'Submit to EHR'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="btn btn-secondary"
              >
                Reset Form
              </button>
            </div>
          </form>
        </div>

        {/* Results Display */}
        {result && (
          <div className={`result-container ${result.success ? 'success' : 'error'}`}>
            <h3>{result.success ? '✅ Success' : '❌ Error'}</h3>
            <p>{result.message}</p>

            {result.success && result.mappedData && (
              <div className="result-details">
                <h4>Submission Details:</h4>
                <p><strong>EHR System:</strong> {result.ehr}</p>
                <p><strong>Endpoint:</strong> {result.endpoint}</p>
                <p><strong>Timestamp:</strong> {result.timestamp}</p>

                <details>
                  <summary>View Mapped Data</summary>
                  <pre className="mapped-data">
                    {JSON.stringify(result.mappedData, null, 2)}
                  </pre>
                </details>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <div className="footer-content">
          <hr className="footer-divider" />
          <p>Developed by <a href="http://matheusabrahao.com.br/" target="_blank" rel="noopener noreferrer">abrahao-dev</a></p>
          <p>📧 <a href="mailto:contato.matheusabrahao@gmail.com">contato.matheusabrahao@gmail.com</a></p>
          <p>🔗 <a href="https://www.linkedin.com/in/abrahao-dev/" target="_blank" rel="noopener noreferrer">LinkedIn</a> | <a href="https://github.com/abrahao-dev" target="_blank" rel="noopener noreferrer">GitHub</a></p>
        </div>
      </footer>
    </div>
  );
}

export default App;
