'use strict';

(() => {
  if (!window.observationCheck) return;

  const { makeTrace, checkTrace } = window.observationCheck;
  const figure = document.querySelector('#trace');
  const canvas = document.querySelector('#signal');
  const context = canvas.getContext('2d');
  const run = document.querySelector('#run-clinical');
  const note = document.querySelector('#trace-result');
  const inspect = document.querySelector('#inspect-trace');
  const dialog = document.querySelector('#trace-details');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let trace = makeTrace();
  let state = 'ready';
  let frame = 0;

  // The path converges at the three column centers, directly above the corresponding readings.
  function draw(progress = -1) {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!context || !width || !height) return;
    const scale = Math.min(window.devicePixelRatio || 1, 2.5);
    const w = Math.round(width * scale);
    const h = Math.round(height * scale);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = context;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const cyan = '#76f3de';
    const end = { ready: '#b9b0ff', failed: '#ff968b', passed: cyan }[state];
    const colors = [cyan, '#8edeff', end];
    const pi = Math.PI;
    const radius = Math.min(1.25, Math.max(0.82, width / 510));

    function lineY(x, spread) {
      const bulge = Math.sin(pi * 3 * (x - 0.5));
      const curve = 0.5 + 0.126 * Math.sin(2 * pi * x + 0.49)
        + 0.131 * Math.sin(4 * pi * x - 1.33) + 0.032 * Math.cos(8 * pi * x - 0.83);
      const fan = bulge * (spread * 0.178 + 0.073 * Math.sin(8.4 * x + spread * 3.1));
      const offset = state === 'failed' ? 0.113 * Math.exp(-75 * (x - 0.85) ** 2) : 0;
      return height * (curve + fan + offset);
    }
    const gradient = ctx.createLinearGradient(0, 0, width, 0);
    const stops = [
      [0, '#24838300'], [0.055, '#248383'], [1 / 6, cyan], [0.38, '#37c2d5'],
      [0.52, '#80cbff'], [0.69, '#868dfe'], [5 / 6, end], [0.96, end + '8c'], [1, end + '00'],
    ];
    for (const [x, color] of stops) gradient.addColorStop(x, color);

    function stroke(spread) {
      ctx.beginPath();
      for (let i = 0; i <= 260; i++) {
        const x = i / 260;
        ctx.lineTo(x * width, lineY(x, spread));
      }
      ctx.stroke();
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 0.76;
    for (let i = 0; i < 36; i++) {
      const spread = 2 * i / 35 - 1;
      ctx.globalAlpha = 0.46 + 0.115 * Math.sin(spread * 10 + 0.2);
      stroke(spread);
    }
    ctx.globalAlpha = 0.93;
    ctx.lineWidth = 1.2;
    stroke(0);
    ctx.restore();

    colors.forEach((color, index) => {
      const t = (1 + 2 * index) / 6;
      const x = width * t;
      const y = lineY(t, 0);
      ctx.save();
      ctx.strokeStyle = 'rgba(166,205,240,.26)';
      ctx.lineWidth = 0.8;
      ctx.setLineDash([2, 4]);
      ctx.beginPath();
      ctx.moveTo(x, 10);
      ctx.lineTo(x, height - 9);
      ctx.stroke();
      ctx.restore();

      const size = 30 * radius;
      const halo = ctx.createRadialGradient(x, y, 3, x, y, size);
      halo.addColorStop(0, color + '88');
      halo.addColorStop(1, color + '00');
      ctx.fillStyle = halo;
      ctx.fillRect(x - size, y - size, 2 * size, 2 * size);
      ctx.beginPath();
      ctx.arc(x, y, radius * 9, 0, pi * 2);
      ctx.fillStyle = '#0b1d30';
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, radius * 4.3, 0, pi * 2);
      ctx.fillStyle = color;
      ctx.fill();
    });

    if (progress < 0) return;
    ctx.save();
    ctx.shadowColor = '#dcffff';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#fff';
    for (let i = 10; i >= 0; i--) {
      const t = (1 + 4 * progress) / 6 - i * 0.0045;
      if (t < 1 / 6) continue;
      ctx.globalAlpha = 1 - i / 11;
      ctx.beginPath();
      ctx.arc(width * t, lineY(t, 0), (4.7 - 0.27 * i) * radius, 0, 2 * pi);
      ctx.fill();
    }
    ctx.restore();
  }

  function render() {
    const { row, event, response } = trace;
    const source = response.body.valueQuantity;
    const failed = state === 'failed';
    document.querySelector('#trace-source').textContent = source.value + source.unit;
    document.querySelector('#trace-event').textContent = event.payload.value + event.payload.unit;
    document.querySelector('#trace-row').textContent = row.reading + row.unit;
    figure.dataset.state = state;
    run.querySelector('span').textContent = { ready: 'Run test', failed: 'Fix & rerun', passed: 'Reset test' }[state];
    run.querySelector('use').setAttribute('href', state === 'ready' ? '#play' : '#reload');
    if (state === 'ready') {
      note.textContent = 'Does the stored value match the API?';
    } else if (failed) {
      note.textContent = 'Failed · Expected ' + source.value + source.unit + ', stored ' + row.reading + row.unit;
    } else {
      note.textContent = 'Passed · The stored value matches the API.';
    }
    draw();
  }

  function animate(done) {
    if (!context || motion.matches || document.hidden) return done();
    const start = performance.now();
    const step = now => {
      const progress = (now - start) / 920;
      if (progress >= 1 || motion.matches) {
        frame = 0;
        done();
        return;
      }
      draw(progress);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  run.addEventListener('click', () => {
    if (run.hasAttribute('aria-disabled')) return;
    if (state === 'passed') {
      state = 'ready';
      trace = makeTrace();
      render();
      return;
    }
    if (frame) cancelAnimationFrame(frame);
    run.setAttribute('aria-disabled', 'true');
    inspect.disabled = true;
    figure.dataset.state = 'running';
    note.textContent = 'Comparing records…';
    animate(() => {
      trace = makeTrace(state === 'failed');
      state = checkTrace(trace).every(test => test.passed) ? 'passed' : 'failed';
      render();
      run.removeAttribute('aria-disabled');
      inspect.disabled = false;
    });
  });

  function renderChecks(tbody, checks) {
    tbody.replaceChildren();
    for (const { name, expected, actual, passed } of checks) {
      const tr = tbody.insertRow();
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = name;
      tr.append(th);
      tr.insertCell().textContent = expected;
      tr.insertCell().textContent = actual;
      const result = tr.insertCell();
      result.textContent = passed ? 'Pass' : 'Fail';
      result.className = passed ? 'pass' : 'fail';
    }
  }

  inspect.addEventListener('click', () => {
    const checks = checkTrace(trace);
    renderChecks(document.querySelector('#trace-checks'), checks);
    document.querySelector('#mapping-note').textContent = checks.every(test => test.passed)
      ? 'The corrected mapping copies the event value into storage. The ID, unit and value agree at each step.'
      : 'The API returned 200 OK. The value was still correct in Kafka, but a simulated mapping error transposed the digits before storage.';
    document.querySelector('#trace-json').textContent = JSON.stringify(trace, null, 2);
    dialog.querySelector('details').open = false;
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.querySelector('.trace-lab-link').addEventListener('click', () => dialog.close());

  if (context) {
    canvas.parentElement.classList.add('drawn');
    new ResizeObserver(() => { if (!frame) draw(); }).observe(canvas);
  }
  run.hidden = false;
  inspect.hidden = typeof dialog.showModal !== 'function';
  render();
  if (!location.hash && figure.getBoundingClientRect().top < innerHeight) animate(draw);

  // The lab uses the same assertions as the hero, with its own selected fault and run state.
  const bench = document.querySelector('#fhir-workbench');
  const options = bench.querySelectorAll('[data-fault]');
  const checkButton = bench.querySelector('#run-fhir');
  const verdict = bench.querySelector('#fhir-verdict');
  const report = bench.querySelector('#fhir-report');
  const questions = {
    record: 'Did the reading reach the right record?',
    storage: 'Did the database save the right value?',
    event: 'Where did the reading first change?',
  };
  let fault;
  let labTrace;
  let labState;

  function showReadings(failures = []) {
    const { response, event, row } = labTrace;
    const { id, valueQuantity } = response.body;
    const failed = name => failures.some(check => check.name === name);
    const reading = (key, value, bad) => {
      const cell = bench.querySelector('#' + key);
      cell.textContent = value;
      cell.classList.toggle('fail', Boolean(bad));
    };
    reading('fhir-http', 'HTTP ' + response.status + (response.status === 200 ? ' OK' : ''), failed('HTTP status'));
    reading('api-value', valueQuantity.value + valueQuantity.unit);
    reading('api-id', id);
    reading('event-value', event.payload.value + event.payload.unit, failed('Event value') || failed('Event unit'));
    reading('event-id', event.key, failed('Event key'));
    reading('stored-value', row.reading + row.unit, failed('Stored value') || failed('Stored unit'));
    reading('stored-id', row.observation_id, failed('Stored ID'));
  }

  function showCase(option) {
    options.forEach(item => item.setAttribute('aria-pressed', String(item === option)));
    fault = option.dataset.fault;
    labState = 'ready';
    labTrace = makeTrace(false, fault);
    bench.querySelector('#fhir-question').textContent = questions[fault];
    showReadings();
    verdict.replaceChildren();
    report.open = false;
    report.hidden = true;
    checkButton.querySelector('span').textContent = 'Run checks';
    checkButton.querySelector('use').setAttribute('href', '#play');
  }

  function explain(first) {
    if (!first) return 'The same observation ID, value and unit reached Kafka and the database.';
    if (first.name === 'Stored ID') {
      return 'The value is right, but the database saved it under ' + first.actual + ' instead of ' + first.expected + '. Checking the value alone would miss this.';
    }
    if (first.name === 'Event value') {
      return 'The reading changed from ' + first.expected + '% to ' + first.actual + '% in the Kafka event. The database copied that error. I’d check the event producer first.';
    }
    if (first.name === 'Stored value') {
      return 'Kafka still has ' + first.expected + '%. Only the stored value changed to ' + first.actual + '%. I’d check the mapping from the event to the database.';
    }
    return first.name + ' should be ' + first.expected + ' but was ' + first.actual + '.';
  }

  for (const option of options) option.addEventListener('click', () => showCase(option));
  checkButton.addEventListener('click', () => {
    if (labState === 'passed') return showCase(bench.querySelector('[aria-pressed="true"]'));
    if (labState === 'failed') labTrace = makeTrace(true, fault);
    const checks = checkTrace(labTrace);
    const failures = checks.filter(check => !check.passed);
    const passed = failures.length === 0;
    labState = passed ? 'passed' : 'failed';
    showReadings(failures);
    renderChecks(bench.querySelector('#fhir-checks'), checks);
    report.hidden = false;
    const label = document.createElement('strong');
    label.className = passed ? 'pass' : 'fail';
    label.textContent = passed
      ? 'All ' + checks.length + ' checks passed. '
      : failures.length + ' of ' + checks.length + ' checks failed. ';
    verdict.replaceChildren(label, document.createTextNode(explain(failures[0])));
    checkButton.querySelector('span').textContent = passed ? 'Reset case' : 'Fix & rerun';
    checkButton.querySelector('use').setAttribute('href', '#reload');
    if (verdict.getBoundingClientRect().bottom > innerHeight) verdict.scrollIntoView({ block: 'nearest' });
  });
  showCase(options[0]);
  bench.hidden = false;
})();
