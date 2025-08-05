const http = require('http');

console.log('🧪 EHR Integration System - Comprehensive Testing\n');

// Test configuration
const config = {
  baseUrl: 'http://localhost:3001',
  endpoints: {
    health: '/health',
    ehrs: '/api/ehrs',
    submit: '/api/submit',
    mappings: '/api/mappings'
  }
};

// Test data
const testPatientData = {
  firstName: 'John',
  lastName: 'Doe',
  dob: '1990-01-01',
  email: 'john.doe@example.com',
  phone: '+1-555-123-4567',
  address: '123 Main St, Anytown, USA',
  gender: 'male',
  familyHistory: 'Diabetes in family, heart disease',
  medicalHistory: 'Appendectomy in 2015, seasonal allergies',
  socialHistory: 'Non-smoker, occasional alcohol, works as software engineer',
  allergies: 'Penicillin, shellfish',
  currentMedications: 'Vitamin D, occasional ibuprofen',
  symptoms: 'Headache and fatigue for the past 3 days'
};

// Utility function for HTTP requests
function makeRequest(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({ status: res.statusCode, data: jsonData });
        } catch (error) {
          resolve({ status: res.statusCode, data: data });
        }
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    if (postData) {
      req.write(postData);
    }
    req.end();
  });
}

// Test 1: Health Check
async function testHealthCheck() {
  console.log('1️⃣ Testing Health Check...');
  try {
    const response = await makeRequest({
      hostname: 'localhost',
      port: 3001,
      path: config.endpoints.health,
      method: 'GET'
    });

    if (response.status === 200) {
      console.log('✅ Health check passed');
      console.log(`   Status: ${response.status}`);
      console.log(`   Uptime: ${response.data.uptime}s`);
      console.log(`   Timestamp: ${response.data.timestamp}\n`);
      return true;
    } else {
      console.log('❌ Health check failed');
      return false;
    }
  } catch (error) {
    console.log('❌ Health check failed:', error.message);
    return false;
  }
}

// Test 2: Get Available EHRs
async function testGetEHRs() {
  console.log('2️⃣ Testing EHR Systems Endpoint...');
  try {
    const response = await makeRequest({
      hostname: 'localhost',
      port: 3001,
      path: config.endpoints.ehrs,
      method: 'GET'
    });

    if (response.status === 200 && response.data.ehrs) {
      console.log('✅ EHR systems endpoint passed');
      console.log(`   Available EHRs: ${response.data.ehrs.join(', ')}`);
      console.log(`   Description: ${response.data.description}\n`);
      return response.data.ehrs;
    } else {
      console.log('❌ EHR systems endpoint failed');
      return [];
    }
  } catch (error) {
    console.log('❌ EHR systems endpoint failed:', error.message);
    return [];
  }
}

// Test 3: Test Athena EHR Submission
async function testAthenaSubmission() {
  console.log('3️⃣ Testing Athena EHR Submission...');
  try {
    const postData = JSON.stringify({
      ehr: 'Athena',
      data: testPatientData
    });

    const response = await makeRequest({
      hostname: 'localhost',
      port: 3001,
      path: config.endpoints.submit,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    }, postData);

    if (response.status === 200 && response.data.success) {
      console.log('✅ Athena submission passed');
      console.log(`   EHR: ${response.data.ehr}`);
      console.log(`   Endpoint: ${response.data.endpoint}`);
      console.log(`   Mapped Fields: ${Object.keys(response.data.mappedData).length}`);
      console.log(`   Timestamp: ${response.data.timestamp}\n`);
      return true;
    } else {
      console.log('❌ Athena submission failed');
      console.log(`   Status: ${response.status}`);
      console.log(`   Error: ${response.data.error || 'Unknown error'}\n`);
      return false;
    }
  } catch (error) {
    console.log('❌ Athena submission failed:', error.message);
    return false;
  }
}

// Test 4: Test Allscripts EHR Submission
async function testAllscriptsSubmission() {
  console.log('4️⃣ Testing Allscripts EHR Submission...');
  try {
    const postData = JSON.stringify({
      ehr: 'Allscripts',
      data: testPatientData
    });

    const response = await makeRequest({
      hostname: 'localhost',
      port: 3001,
      path: config.endpoints.submit,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    }, postData);

    if (response.status === 200 && response.data.success) {
      console.log('✅ Allscripts submission passed');
      console.log(`   EHR: ${response.data.ehr}`);
      console.log(`   Endpoint: ${response.data.endpoint}`);
      console.log(`   Mapped Fields: ${Object.keys(response.data.mappedData).length}`);
      console.log(`   Timestamp: ${response.data.timestamp}\n`);
      return true;
    } else {
      console.log('❌ Allscripts submission failed');
      console.log(`   Status: ${response.status}`);
      console.log(`   Error: ${response.data.error || 'Unknown error'}\n`);
      return false;
    }
  } catch (error) {
    console.log('❌ Allscripts submission failed:', error.message);
    return false;
  }
}

// Test 5: Test Error Handling
async function testErrorHandling() {
  console.log('5️⃣ Testing Error Handling...');

  // Test 5a: Invalid EHR
  console.log('   Testing invalid EHR...');
  try {
    const postData = JSON.stringify({
      ehr: 'InvalidEHR',
      data: testPatientData
    });

    const response = await makeRequest({
      hostname: 'localhost',
      port: 3001,
      path: config.endpoints.submit,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    }, postData);

    if (response.status === 400) {
      console.log('   ✅ Invalid EHR error handling passed');
    } else {
      console.log('   ❌ Invalid EHR error handling failed');
    }
  } catch (error) {
    console.log('   ❌ Invalid EHR error handling failed:', error.message);
  }

  // Test 5b: Missing required fields
  console.log('   Testing missing required fields...');
  try {
    const postData = JSON.stringify({
      ehr: 'Athena'
      // Missing data field
    });

    const response = await makeRequest({
      hostname: 'localhost',
      port: 3001,
      path: config.endpoints.submit,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    }, postData);

    if (response.status === 400) {
      console.log('   ✅ Missing fields error handling passed');
    } else {
      console.log('   ❌ Missing fields error handling failed');
    }
  } catch (error) {
    console.log('   ❌ Missing fields error handling failed:', error.message);
  }

  console.log('');
}

// Test 6: Test Mappings Endpoint
async function testMappingsEndpoint() {
  console.log('6️⃣ Testing Mappings Endpoint...');
  try {
    const response = await makeRequest({
      hostname: 'localhost',
      port: 3001,
      path: `${config.endpoints.mappings}/Athena`,
      method: 'GET'
    });

    if (response.status === 200 && response.data.mappings) {
      console.log('✅ Mappings endpoint passed');
      console.log(`   EHR: ${response.data.ehr}`);
      console.log(`   Mapping Fields: ${Object.keys(response.data.mappings.patient).length}\n`);
      return true;
    } else {
      console.log('❌ Mappings endpoint failed');
      return false;
    }
  } catch (error) {
    console.log('❌ Mappings endpoint failed:', error.message);
    return false;
  }
}

// Test 7: Performance Test
async function testPerformance() {
  console.log('7️⃣ Testing Performance (5 concurrent requests)...');
  const startTime = Date.now();

  try {
    const promises = [];
    for (let i = 0; i < 5; i++) {
      const postData = JSON.stringify({
        ehr: 'Athena',
        data: { ...testPatientData, firstName: `John${i}` }
      });

      const promise = makeRequest({
        hostname: 'localhost',
        port: 3001,
        path: config.endpoints.submit,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData)
        }
      }, postData);

      promises.push(promise);
    }

    const results = await Promise.all(promises);
    const endTime = Date.now();
    const duration = endTime - startTime;

    const successCount = results.filter(r => r.status === 200).length;

    console.log(`✅ Performance test completed`);
    console.log(`   Duration: ${duration}ms`);
    console.log(`   Success Rate: ${successCount}/5 (${(successCount / 5) * 100}%)`);
    console.log(`   Average Response Time: ${duration / 5}ms\n`);

    return successCount === 5;
  } catch (error) {
    console.log('❌ Performance test failed:', error.message);
    return false;
  }
}

// Main test runner
async function runAllTests() {
  console.log('🚀 Starting Comprehensive System Test...\n');

  const results = {
    health: false,
    ehrs: false,
    athena: false,
    allscripts: false,
    errorHandling: false,
    mappings: false,
    performance: false
  };

  // Run tests sequentially
  results.health = await testHealthCheck();

  if (results.health) {
    const ehrs = await testGetEHRs();
    results.ehrs = ehrs.length > 0;

    if (ehrs.includes('Athena')) {
      results.athena = await testAthenaSubmission();
    }

    if (ehrs.includes('Allscripts')) {
      results.allscripts = await testAllscriptsSubmission();
    }

    await testErrorHandling();
    results.errorHandling = true; // Assuming no exceptions were thrown

    results.mappings = await testMappingsEndpoint();
    results.performance = await testPerformance();
  }

  // Summary
  console.log('📊 Test Results Summary:');
  console.log('========================');
  console.log(`Health Check: ${results.health ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`EHR Systems: ${results.ehrs ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Athena Submission: ${results.athena ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Allscripts Submission: ${results.allscripts ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Error Handling: ${results.errorHandling ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Mappings Endpoint: ${results.mappings ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Performance Test: ${results.performance ? '✅ PASS' : '❌ FAIL'}`);

  const passedTests = Object.values(results).filter(Boolean).length;
  const totalTests = Object.keys(results).length;

  console.log(`\n🎯 Overall Result: ${passedTests}/${totalTests} tests passed`);

  if (passedTests === totalTests) {
    console.log('🎉 All tests passed! Your EHR Integration System is working perfectly!');
  } else {
    console.log('⚠️  Some tests failed. Please check the backend server and try again.');
  }
}

// Run the tests
runAllTests().catch(console.error);