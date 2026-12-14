'use strict';

// Run with "node observation-check.js" to reproduce the failure or add --fixed to verify the repair.
// A local simulation. No patient data, network connection, Kafka broker or database is required.
(() => {
  function makeTrace(fixed = false) {
    const response = {
      status: 200,
      body: {
        resourceType: 'Observation',
        id: 'obs-17',
        status: 'final',
        code: { text: 'Oxygen saturation' },
        valueQuantity: { value: 98, unit: '%', system: 'http://unitsofmeasure.org', code: '%' },
      },
    };
    const { id, valueQuantity } = response.body;
    // Represent the serialized message received by a consumer.
    const event = JSON.parse(JSON.stringify({
      key: id,
      payload: { value: valueQuantity.value, unit: valueQuantity.unit },
    }));
    const row = {
      observation_id: event.key,
      // Deliberately simulate a transposed value after the event was consumed.
      reading: fixed ? event.payload.value : 89,
      unit: event.payload.unit,
    };
    return { response, event, row };
  }

  function checkTrace({ response, event, row }) {
    const { id, valueQuantity } = response.body;
    const checks = [
      ['HTTP status', 200, response.status],
      ['Event key', id, event.key],
      ['Event unit', valueQuantity.unit, event.payload.unit],
      ['Event value', valueQuantity.value, event.payload.value],
      ['Stored ID', id, row.observation_id],
      ['Stored unit', valueQuantity.unit, row.unit],
      ['Stored value', valueQuantity.value, row.reading],
    ];
    return checks.map(([name, expected, actual]) => ({
      name, expected, actual, passed: actual === expected,
    }));
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { makeTrace, checkTrace };
    if (require.main !== module) return;
    const checks = checkTrace(makeTrace(process.argv.includes('--fixed')));
    for (const check of checks) {
      const result = check.passed ? 'PASS' : 'FAIL';
      console.log(result, check.name, '· expected', check.expected, '· received', check.actual);
    }
    process.exitCode = checks.every(check => check.passed) ? 0 : 1;
  } else {
    window.observationCheck = { makeTrace, checkTrace };
  }
})();
