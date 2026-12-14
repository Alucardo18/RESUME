'use strict';

// The browser and Node.js execute the same steps against an isolated mock per scenario.
(() => {
  const feature = 'Payment processing';
  const scenarios = [
    { name: 'Approve a valid payment', amount: 2500, status: 201, result: 'approved' },
    { name: 'Reject a zero amount', amount: 0, status: 422, result: 'invalid_amount' },
    { name: 'Reject a duplicate reference', amount: 2500, retry: true, status: 409, result: 'duplicate_reference' },
  ];

  function createMockPaymentHandler(allowDuplicates) {
    const acceptedReferences = new Set();
    return ({ reference, amountInCents }) => {
      if (!Number.isSafeInteger(amountInCents) || amountInCents <= 0) {
        return { status: 422, body: { result: 'invalid_amount' } };
      }
      if (!allowDuplicates && acceptedReferences.has(reference)) {
        return { status: 409, body: { result: 'duplicate_reference' } };
      }
      acceptedReferences.add(reference);
      return { status: 201, body: { result: 'approved' } };
    };
  }

  function defineSteps(scenario, allowDuplicates = false) {
    const request = { reference: 'example-001', amountInCents: scenario.amount };
    const post = createMockPaymentHandler(allowDuplicates);
    let response;
    return [
      {
        keyword: 'Given',
        text: scenario.retry ? 'a previously approved payment' : `a new payment for ${scenario.amount} cents`,
        execute() {
          if (scenario.retry && post(request).status !== 201) throw new Error('Could not seed an approved payment.');
        },
      },
      {
        keyword: 'When',
        text: 'I POST the payment to "/payments"',
        get responseStatus() { return response?.status; },
        execute() {
          response = post(request);
          return `HTTP ${response.status}\n${JSON.stringify(response.body)}`;
        },
      },
      {
        keyword: 'Then',
        text: `the response status is ${scenario.status}`,
        execute() {
          if (response.status !== scenario.status) throw new Error(`Expected ${scenario.status} · Received ${response.status}`);
        },
      },
      {
        keyword: 'And',
        text: 'the response body contains',
        table: `| field  | ${'value'.padEnd(scenario.result.length)} |\n| result | ${scenario.result} |`,
        execute() {
          if (response.body.result !== scenario.result) throw new Error(`Received result "${response.body.result}".`);
        },
      },
    ];
  }

  function* executeScenario(scenario, allowDuplicates) {
    let failed = false;
    for (const step of defineSteps(scenario, allowDuplicates)) {
      if (failed) {
        yield { ...step, state: 'skipped' };
        continue;
      }
      try {
        const detail = step.execute();
        yield { ...step, state: 'passed', detail };
      } catch (error) {
        failed = true;
        yield { ...step, state: 'failed', detail: error.message };
      }
    }
  }

  function stepLog(step) {
    const mark = { passed: '✓', failed: '✗', skipped: '–' }[step.state];
    return [`${mark} ${step.keyword} ${step.text}`, step.table, step.detail].filter(Boolean).join('\n');
  }

  function summary(passedScenarios, passedSteps, totalSteps) {
    return `${passedScenarios}/${scenarios.length} scenarios passed · ${passedSteps}/${totalSteps} steps passed`;
  }

  if (typeof document === 'undefined') {
    const allowDuplicates = process.argv.includes('--allow-duplicates');
    let passedScenarios = 0;
    let passedSteps = 0;
    let totalSteps = 0;
    console.log(`Feature: ${feature}`);
    for (const scenario of scenarios) {
      console.log(`\nScenario: ${scenario.name}`);
      const steps = [...executeScenario(scenario, allowDuplicates)];
      for (const step of steps) console.log(stepLog(step));
      totalSteps += steps.length;
      passedSteps += steps.filter(step => step.state === 'passed').length;
      if (steps.every(step => step.state === 'passed')) passedScenarios += 1;
    }
    console.log('\n' + summary(passedScenarios, passedSteps, totalSteps));
    process.exitCode = passedScenarios === scenarios.length ? 0 : 1;
    return;
  }

  const source = document.querySelector('#feature-source');
  const output = document.querySelector('#demo-console');
  const button = document.querySelector('#run-demo-btn');
  const duplicateOption = document.querySelector('#allow-duplicates');
  const status = document.querySelector('#demo-status');
  const finding = document.querySelector('#payment-finding');
  const verdict = document.querySelector('#payment-verdict');
  const switchPayment = document.querySelector('#switch-payment');

  function showFinding(passed, retryStatus) {
    const heading = element('strong', passed ? 'pass' : 'fail', passed ? 'Passed' : 'Failed');
    let reason;
    if (passed) {
      reason = 'The first payment succeeded (201). The retry was rejected (' + retryStatus + '), preventing a second charge.';
    } else if (retryStatus === 201) {
      reason = 'The API accepted the same payment twice (201). I expected the retry to be rejected (409). A customer could be charged twice.';
    } else {
      reason = 'A response broke the payment contract. Check the failed step in the execution console.';
    }
    verdict.replaceChildren(heading, ' · ' + reason);
    switchPayment.textContent = duplicateOption.checked ? 'Fix & rerun' : 'Simulate the bug';
    finding.hidden = false;
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
  }

  function gherkinLine(keyword, text) {
    const line = element('div', 'gherkin-line', '');
    line.append(element('b', 'keyword', keyword), ' ' + text);
    return line;
  }

  source.append(gherkinLine('Feature:', feature));
  const sourceRows = scenarios.map(scenario => {
    const block = element('div', 'gherkin-scenario', '');
    block.append(gherkinLine('Scenario:', scenario.name));
    const rows = defineSteps(scenario).map(step => {
      const line = gherkinLine(step.keyword, step.text);
      if (step.table) line.append(element('pre', 'gherkin-table', step.table));
      block.append(line);
      return line;
    });
    source.append(block);
    return rows;
  });

  function log(text, state) {
    output.append(element('p', 'log-' + state, text));
    output.scrollTop = output.scrollHeight;
  }

  function resetResults() {
    output.replaceChildren();
    for (const row of sourceRows.flat()) delete row.dataset.state;
    source.scrollTop = 0;
  }

  duplicateOption.addEventListener('change', () => {
    resetResults();
    finding.hidden = true;
    log(duplicateOption.checked ? 'Duplicate protection is off. Run the suite to test a retry.' : 'Duplicate protection is back on. Run the suite to verify the fix.', 'idle');
    status.textContent = 'Run the suite to test this setting.';
    button.textContent = 'Run BDD suite ▶';
  });

  switchPayment.addEventListener('click', () => {
    if (duplicateOption.disabled) return;
    duplicateOption.checked = !duplicateOption.checked;
    button.click();
  });

  button.addEventListener('click', async () => {
    if (button.getAttribute('aria-disabled') === 'true') return;
    button.setAttribute('aria-disabled', 'true');
    const allowDuplicates = duplicateOption.checked;
    duplicateOption.disabled = true;
    switchPayment.setAttribute('aria-disabled', 'true');
    if (!finding.hidden) {
      switchPayment.textContent = 'Running…';
      verdict.textContent = allowDuplicates ? 'Testing a retry with duplicate protection off…' : 'Verifying the fix with duplicate protection on…';
    }
    button.textContent = 'Running…';
    status.textContent = 'Running scenarios…';
    resetResults();

    let passedScenarios = 0;
    let passedSteps = 0;
    let totalSteps = 0;
    let retryStatus;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    try {
      for (const [index, scenario] of scenarios.entries()) {
        log('Scenario: ' + scenario.name, 'scenario');
        let allPassed = true;
        let stepIndex = 0;
        for (const step of executeScenario(scenario, allowDuplicates)) {
          if (scenario.retry && step.responseStatus !== undefined) retryStatus = step.responseStatus;
          const row = sourceRows[index][stepIndex++];
          row.dataset.state = step.state;
          const bottom = row.getBoundingClientRect().bottom - source.getBoundingClientRect().bottom;
          if (bottom > 0) source.scrollTop += bottom + 12;
          log(stepLog(step), step.state);
          totalSteps += 1;
          if (step.state === 'passed') passedSteps += 1;
          else allPassed = false;
          if (!reducedMotion) await new Promise(resolve => setTimeout(resolve, 220));
        }
        if (allPassed) passedScenarios += 1;
      }
      const result = summary(passedScenarios, passedSteps, totalSteps);
      status.textContent = result;
      log(result, passedScenarios === scenarios.length ? 'passed' : 'failed');
      showFinding(passedScenarios === scenarios.length, retryStatus);
    } finally {
      button.textContent = 'Re-run suite ↻';
      button.removeAttribute('aria-disabled');
      switchPayment.removeAttribute('aria-disabled');
      duplicateOption.disabled = false;
    }
  });

  document.querySelector('#bdd-panes').hidden = false;
  document.querySelector('#runner-controls').hidden = false;
})();
