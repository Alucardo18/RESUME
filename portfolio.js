'use strict';

(() => {
  const header = document.querySelector('.site-header');
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#nav-list');
  const compact = window.matchMedia('(max-width: 48rem)');
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
    nav.hidden = compact.matches && !open;
    menu.hidden = !compact.matches;
  }
  setMenu(false);
  compact.addEventListener('change', () => setMenu(false));
  menu.addEventListener('click', () => setMenu(nav.hidden));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && compact.matches && !nav.hidden) {
      setMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('click', event => {
    if (compact.matches && !nav.hidden && !menu.contains(event.target)) setMenu(false);
  });
  header.addEventListener('focusout', event => {
    if (compact.matches && !nav.hidden && event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
  });

  const tabs = document.querySelector('.project-tabs');
  const buttons = Array.from(tabs.querySelectorAll('[role="tab"]'));
  const panels = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));
  function chooseProject(index) {
    buttons.forEach((button, i) => {
      const active = i === index;
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
    });
  }
  buttons.forEach((button, i) => {
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', button.id);
    button.addEventListener('click', () => chooseProject(i));
    button.addEventListener('keydown', event => {
      const last = buttons.length - 1;
      const next = {
        ArrowDown: i === last ? 0 : i + 1, ArrowRight: i === last ? 0 : i + 1,
        ArrowUp: i === 0 ? last : i - 1, ArrowLeft: i === 0 ? last : i - 1,
        Home: 0, End: last,
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      chooseProject(next);
      buttons[next].focus();
    });
  });
  chooseProject(0);
  tabs.hidden = false;

  // The payment link is also printed in the résumé. Both demos must be directly addressable.
  const lab = document.querySelector('#lab');
  const labs = Array.from(lab.querySelectorAll('.lab-switch a'));
  function showLab(hash) {
    labs.forEach(link => {
      const active = link.hash === hash;
      document.getElementById(link.hash.slice(1)).hidden = !active;
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function followHash() {
    const hash = location.hash;
    if (hash === '#lab' || !hash) {
      showLab(labs[0].hash);
    } else if (labs.some(link => link.hash === hash)) {
      showLab(hash);
      lab.scrollIntoView({ block: 'start' });
    }
    const index = panels.findIndex(panel => '#' + panel.id === hash);
    if (index >= 0) {
      chooseProject(index);
      document.querySelector('#projects').scrollIntoView({ block: 'start' });
    }
    if (hash === '#evolution') document.querySelector('#evolution').open = true;
  }
  showLab(labs[0].hash);
  window.addEventListener('hashchange', followHash);
  for (const link of labs) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      if (location.hash === link.hash) {
        event.preventDefault();
        lab.scrollIntoView({ block: 'start' });
      } else showLab(link.hash);
    });
  }
  followHash();

  const copy = document.querySelector('#copy-email');
  const feedback = document.querySelector('#copy-result');
  let feedbackTimer;
  if (navigator.clipboard?.writeText) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      clearTimeout(feedbackTimer);
      try {
        await navigator.clipboard.writeText(document.querySelector('#mail').textContent);
        copy.querySelector('use').setAttribute('href', '#tick');
        feedback.textContent = 'Copied';
      } catch {
        feedback.textContent = 'Select the address to copy it.';
      }
      feedbackTimer = setTimeout(() => {
        feedback.textContent = '';
        copy.querySelector('use').setAttribute('href', '#copy');
      }, 3200);
    });
  }
})();

(() => {
  if (!window.aiChecks) return;
  const options = document.querySelectorAll('.ai-methods button');
  const button = document.querySelector('#run-eval');
  const label = button.querySelector('span');
  const result = document.querySelector('#eval-result');
  const output = document.querySelector('#sample-output');
  const type = document.querySelector('#sample-type');
  const details = document.querySelector('.eval-details');
  const correction = document.querySelector('#corrected-row');
  let active;
  let next;

  function select(option) {
    options.forEach(item => item.setAttribute('aria-pressed', String(item === option)));
    active = option;
    const sample = window.aiChecks[active.dataset.case];
    document.querySelector('#sample-title').textContent = sample.title;
    document.querySelector('#sample-rule').textContent = sample.scenario;
    document.querySelector('#sample-expected').textContent = sample.expected;
    document.querySelector('#sample-method').textContent = 'How I test this · ' + sample.method;
    document.querySelector('#method-description').textContent = sample.detail;
    document.querySelector('#sample-reference').textContent = JSON.stringify(sample.reference);
    document.querySelector('#sample-original').textContent = JSON.stringify(sample.original);
    document.querySelector('#sample-corrected').textContent = JSON.stringify(sample.corrected);
    details.open = false;
    correction.hidden = true;
    type.textContent = 'AI response';
    output.textContent = sample.describe(sample.original);
    result.replaceChildren();
    result.className = '';
    output.className = '';
    label.textContent = 'Run check';
    button.querySelector('use').setAttribute('href', '#play');
    next = 'original';
  }

  for (const option of options) {
    option.disabled = false;
    option.addEventListener('click', () => select(option));
  }
  select(options[0]);
  button.hidden = false;
  details.hidden = false;

  button.addEventListener('click', () => {
    if (next === 'reset') return select(active);
    const sample = window.aiChecks[active.dataset.case];
    const value = sample[next];
    const passed = sample.check(value);
    const corrected = next === 'corrected';
    type.textContent = corrected ? 'Corrected response' : 'AI response';
    output.textContent = sample.describe(value);
    output.className = passed ? 'pass' : 'fail';
    result.className = output.className;
    const verdict = document.createElement('strong');
    verdict.textContent = passed ? 'Passed' : 'Failed';
    result.replaceChildren(verdict, document.createTextNode(' · ' + (passed ? sample.pass : sample.fail)));
    correction.hidden = !corrected;
    label.textContent = corrected ? 'Reset case' : 'Check correction';
    button.querySelector('use').setAttribute('href', '#reload');
    next = corrected ? 'reset' : 'corrected';
    if (result.getBoundingClientRect().bottom > window.innerHeight) {
      result.scrollIntoView({ block: 'nearest' });
    }
  });
})();
