const axios = require('axios');

async function testConcurrency() {
    const propertyId = 1;
    const baseUrl = 'http://localhost:8080/us/properties';

    console.log(`Starting concurrency test for property ${propertyId}...`);

    try {
        // 1. Get current state (we expect it to be v1 initially from seed)
        // We don't have a GET endpoint in the requirement, but we can assume it's there or just use v1
        const initialVersion = 1;
        const newPrice1 = 100000;
        const newPrice2 = 200000;

        console.log(`Sending two concurrent updates for version ${initialVersion}...`);

        // 2. Send two requests concurrently
        const req1 = axios.put(`${baseUrl}/${propertyId}`,
            { price: newPrice1, version: initialVersion },
            { headers: { 'X-Request-ID': 'req-1-' + Date.now() } }
        ).catch(err => err.response);

        const req2 = axios.put(`${baseUrl}/${propertyId}`,
            { price: newPrice2, version: initialVersion },
            { headers: { 'X-Request-ID': 'req-2-' + Date.now() } }
        ).catch(err => err.response);

        const [res1, res2] = await Promise.all([req1, req2]);

        console.log(`Response 1 status: ${res1.status}`);
        console.log(`Response 2 status: ${res2.status}`);

        // 3. Verify results
        const successCount = [res1, res2].filter(r => r.status === 200).length;
        const conflictCount = [res1, res2].filter(r => r.status === 409).length;

        if (successCount === 1 && conflictCount === 1) {
            console.log('SUCCESS: One request succeeded and one failed with 409 Conflict.');
        } else {
            console.error(`FAILURE: Unexpected results. Success: ${successCount}, Conflict: ${conflictCount}`);
            process.exit(1);
        }

        // 4. Test Idempotency
        console.log('Testing idempotency with same X-Request-ID...');
        const requestId = 'idempotent-req-' + Date.now();

        // First request
        const resIdemp1 = await axios.put(`${baseUrl}/${propertyId}`,
            { price: 300000, version: 2 }, // Assuming version became 2
            { headers: { 'X-Request-ID': requestId } }
        ).catch(err => err.response);

        console.log(`First request (idempotency) status: ${resIdemp1.status}`);

        // Second request with same ID
        const resIdemp2 = await axios.put(`${baseUrl}/${propertyId}`,
            { price: 300000, version: 2 },
            { headers: { 'X-Request-ID': requestId } }
        ).catch(err => err.response);

        console.log(`Second request (idempotency) status: ${resIdemp2.status}`);

        if (resIdemp2.status === 422) {
            console.log('SUCCESS: Duplicate request rejected with 422.');
        } else {
            console.error(`FAILURE: Duplicate request not rejected correctly. Status: ${resIdemp2.status}`);
            process.exit(1);
        }

    } catch (error) {
        console.error('Test failed with error:', error.message);
        process.exit(1);
    }
}

testConcurrency();
