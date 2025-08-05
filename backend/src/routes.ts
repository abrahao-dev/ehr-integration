import { Router } from 'express';
import { submitPatientData } from './utils/mapToEHR';

const router = Router();

// POST /api/submit - Submit patient data to EHR
router.post('/submit', async (req, res) => {
  try {
    const { ehr, data } = req.body;

    // Validate required fields
    if (!ehr || !data) {
      return res.status(400).json({
        error: 'Missing required fields',
        required: ['ehr', 'data'],
        received: Object.keys(req.body)
      });
    }

    // Validate EHR system
    const validEHRs = ['Athena', 'Allscripts'];
    if (!validEHRs.includes(ehr)) {
      return res.status(400).json({
        error: 'Invalid EHR system',
        validEHRs,
        received: ehr
      });
    }

    // Process the submission
    const result = await submitPatientData(ehr, data);

    return res.status(200).json({
      success: true,
      message: 'Patient data submitted successfully',
      ehr,
      mappedData: result.mappedData,
      endpoint: result.endpoint,
      timestamp: new Date().toISOString()
    });

  } catch (error: any) {
    console.error('Error submitting patient data:', error);

    return res.status(500).json({
      error: 'Failed to submit patient data',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// GET /api/ehrs - Get available EHR systems
router.get('/ehrs', (req, res) => {
  res.json({
    ehrs: ['Athena', 'Allscripts'],
    description: 'Available EHR systems for integration'
  });
});

// GET /api/mappings/:ehr - Get mappings for specific EHR
router.get('/mappings/:ehr', (req, res) => {
  try {
    const { ehr } = req.params;
    const mappings = require('./ehrMappings.json');

    if (!mappings[ehr]) {
      return res.status(404).json({
        error: 'EHR system not found',
        availableEHRs: Object.keys(mappings)
      });
    }

    return res.json({
      ehr,
      mappings: mappings[ehr]
    });
  } catch (error: any) {
    return res.status(500).json({
      error: 'Failed to retrieve mappings',
      message: error.message
    });
  }
});

export default router;
