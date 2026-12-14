'use strict';

// Run with "node observation-check.js --fault=record" or add --fixed to verify the repair.
// Available faults: record (wrong ID), storage (default), event (changed Kafka payload).
// A local simulation. No patient data, network connection, Kafka broker or database is required.
(() => {
  function makeTrace(fixed = false, fault = 'storage') {
    if (!['record', 'storage', 'event'].includes(fault)) {
      throw new RangeError('Use --fault=record, --fault=storage or --fault=event.');
    }
    const error = fixed ? null : fault;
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
      payload: { value: error === 'event' ? 89 : valueQuantity.value, unit: valueQuantity.unit },
    }));
    const row = {
      observation_id: error === 'record' ? 'obs-71' : event.key,
      // A corrupt Kafka value also reaches storage, even if the consumer is correct.
      reading: error === 'storage' ? 89 : event.payload.value,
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
    const fault = process.argv.find(arg => arg.startsWith('--fault='))?.slice('--fault='.length);
    const checks = checkTrace(makeTrace(process.argv.includes('--fixed'), fault));
    for (const check of checks) {
      const result = check.passed ? 'PASS' : 'FAIL';
      console.log(result, check.name, '· expected', check.expected, '· received', check.actual);
    }
    process.exitCode = checks.every(check => check.passed) ? 0 : 1;
  } else {
    window.observationCheck = { makeTrace, checkTrace };
  }
})();
