// Designed one-page resume: photo masthead, highlight strip and two columns.
// Text comes from resume-content.mjs; generate_pdf.mjs prints this page with Chrome.
import { resume } from './resume-content.mjs';

const esc = value => String(value).replace(/[&<>"]/g, char => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[char]
));
const anchor = (label, url, className) =>
  `<a${className ? ` class="${className}"` : ''} href="${esc(url)}">${esc(label)}</a>`;

const icons = {
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 7 8.5-7"/>',
  phone: '<path d="M6.6 3h3L11 7.500l-2 1.600a12 12 0 0 0 5.800 5.800l1.600-2L21 14.400v3a2 2 0 0 1-2.200 2A17 17 0 0 1 4.600 5.200 2 2 0 0 1 6.600 3Z"/>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10.500V17M8 7.200v.1M12 17v-6.500m0 2.700c1-3.200 5-3.200 5 .3V17"/>',
  code: '<path d="m8 7-5 5 5 5m8-10 5 5-5 5M13.500 5l-3 14"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.200 3.200 3.200 14.800 0 18-3.200-3.200-3.200-14.800 0-18Z"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`;

// Echoes the flowing data trace on the portfolio home page. Purely decorative,
// drawn as a background so it never takes part in the PDF text order.
const wave = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 180" preserveAspectRatio="none">
  <defs><linearGradient id="flow" x1="0" x2="1">
    <stop offset="0" stop-color="#76f3de" stop-opacity="0"/>
    <stop offset=".45" stop-color="#76f3de"/>
    <stop offset="1" stop-color="#b9b0ff"/>
  </linearGradient></defs>
  <g fill="none" stroke="url(#flow)" stroke-width=".7" opacity=".5">
    ${Array.from({ length: 9 }, (_, i) => `<path opacity="${(0.9 - i * 0.08).toFixed(2)}" d="M0 ${104 + i * 5} C 45 ${150 + i * 2}, 85 ${30 + i * 4}, 130 ${56 + i * 4} S 195 ${132 - i * 5}, 230 ${54 + i * 2}"/>`).join('')}
  </g>
</svg>`;
const waveUrl = 'data:image/svg+xml;base64,' + Buffer.from(wave).toString('base64');

function styles(fonts, photo) {
  const face = (family, data, style = 'normal') =>
    `@font-face{font-family:'${family}';src:url(data:font/woff2;base64,${data}) format('woff2');font-weight:100 900;font-style:${style}}`;
  return `
${face('DM Sans', fonts.sans)}
${face('Newsreader', fonts.serif)}
${face('Newsreader', fonts.serifItalic, 'italic')}
@page { size: 8.5in 11in; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 8.5in; height: 11in; }
body { font: 400 8.8pt/1.38 'DM Sans', Arial, sans-serif; color: #152437; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
a { color: inherit; text-decoration: none; }
ul { list-style: none; }
strong { font-weight: 700; color: #081625; }
.page { width: 8.5in; height: 11in; display: flex; flex-direction: column; overflow: hidden; }

.masthead { display: flex; align-items: center; gap: .28in; padding: .27in .4in .25in; background: #081625 url('${waveUrl}') no-repeat right top / 2.3in 100%; color: #f5faff; }
.photo { flex: none; width: 1.42in; height: 1.42in; border-radius: 50%; background: url(data:image/jpeg;base64,${photo}) 50% 1% / 119% no-repeat; box-shadow: 0 0 0 2.5pt #081625, 0 0 0 4pt #76f3de; }
h1 { font: 500 29pt/1.02 'Newsreader', Georgia, serif; word-spacing: .06em; }
.role { margin-top: 3pt; color: #76f3de; font-weight: 700; font-size: 13pt; }
.focus { margin-top: 2pt; color: #c5d3e8; }
.contacts { display: grid; grid-template-columns: auto auto; justify-content: start; gap: 2.5pt 22pt; margin-top: 8pt; font-size: 8.2pt; }
.contacts li { display: flex; align-items: center; gap: 5pt; }
.contacts svg { width: 9pt; height: 9pt; fill: none; stroke: #76f3de; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }

.highlights { display: grid; grid-template-columns: .85fr 1fr 1.05fr 1.2fr 1fr; padding: 7pt .4in 8pt; background: #eef3fb; border-bottom: 1px solid #d6dfef; }
.highlights li { padding: 0 9pt; border-left: 1px solid #c6d2e8; }
.highlights li:first-child { padding-left: 0; border-left: 0; }
.highlights li:last-child { padding-right: 0; }
.highlights strong { display: block; font: 600 17pt/1.08 'Newsreader', Georgia, serif; color: #23489d; }
.highlights span { display: block; font-size: 7.4pt; line-height: 1.25; color: #465669; }

.columns { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) 2.38in; grid-template-rows: minmax(0, 1fr); }
main { min-height: 0; padding: .15in .22in 0 .4in; }
aside { min-height: 0; padding: .15in .24in 0 .18in; background: #f6f8fc; border-left: 1px solid #e0e7f3; }
section + section { margin-top: 10.5pt; }
h2 { display: flex; align-items: center; gap: 6pt; margin-bottom: 4.5pt; color: #23489d; font-size: 8.4pt; font-weight: 750; letter-spacing: .1em; text-transform: uppercase; }
h2::after { content: ''; flex: 1; height: 1px; background: #d6dfef; }
.motto { margin-bottom: 3.5pt; font: italic 500 14.5pt/1.2 'Newsreader', Georgia, serif; color: #081625; }
.motto em { color: #23489d; }

.job { padding-left: 11pt; border-left: 1.5pt solid #d6dfef; }
.job::before { content: ''; display: block; width: 7pt; height: 7pt; margin: 3.5pt 0 -10.5pt -15.25pt; border-radius: 50%; background: #fff; border: 1.6pt solid #23489d; }
.job + .job { margin-top: 6pt; }
.job-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8pt; }
h3 { font-size: 9.8pt; font-weight: 700; color: #081625; }
.job-head h3 span { color: #23489d; }
.dates { flex: none; font-size: 7.8pt; font-weight: 650; color: #465669; }
.client { margin: .5pt 0 3.5pt; font-size: 7.8pt; color: #5d6c82; }
.bullets { list-style: disc; padding-left: 9pt; }
.bullets li { margin-bottom: 3.2pt; }
.bullets li::marker { color: #23489d; font-size: 1.1em; }
.projects li { margin-bottom: 2.6pt; }
.projects a { color: #23489d; font-weight: 600; }
.projects a.name { font-weight: 700; }

.group + .group { margin-top: 6pt; }
.group h3 { margin-bottom: 3pt; font-size: 8pt; }
.chips { display: flex; flex-wrap: wrap; gap: 2.6pt; }
.chips li { padding: .9pt 4.2pt; border: 1px solid #d2dcef; border-radius: 3pt; background: #fff; font-size: 7.5pt; line-height: 1.35; }
.labs li { margin-bottom: 2.6pt; font-weight: 650; color: #23489d; }
.labs li::after { content: ' \\2197'; }
.side p { font-size: 8pt; line-height: 1.4; color: #465669; }
.side p strong { display: block; }
.side p + p { margin-top: 3pt; }
.side .languages p strong { display: inline; }
`;
}

export function renderResumeHtml({ fonts, photo }) {
  const { contacts, education } = resume;
  const [summaryLead, ...summaryRest] = resume.summary.split(': ');
  const [mottoStart, mottoEnd] = resume.motto.split('200 OK');
  const contactItem = (name, item) => `<li>${icon(name)}${item.url
    ? anchor(item.label, item.url)
    : `<span>${esc(item.label)}</span>`}</li>`;
  const bullets = list => `<ul class="bullets">${list.map(([lead, text]) =>
    `<li>${lead ? `<strong>${esc(lead)}:</strong> ` : ''}${esc(text)}</li>`).join('')}</ul>`;
  const project = parts => `<li>${parts.map(part => {
    if (typeof part === 'string') return esc(part);
    if (!part.url) return `<strong>${esc(part.label)}</strong>`;
    return anchor(part.label, part.url, part.strong ? 'name' : '');
  }).join('')}</li>`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(resume.name)} - ${esc(resume.role)}</title>
<style>${styles(fonts, photo)}</style>
</head>
<body>
<div class="page">
  <header class="masthead">
    <div class="photo" role="img" aria-label="Photo of ${esc(resume.name)}"></div>
    <div class="identity">
      <h1>${esc(resume.name)}</h1>
      <p class="role">${esc(resume.role)}</p>
      <p class="focus">${esc(resume.focus)}</p>
      <ul class="contacts">
        ${contactItem('mail', contacts.email)}
        ${contactItem('phone', contacts.phone)}
        ${contactItem('linkedin', contacts.linkedin)}
        ${contactItem('pin', { label: contacts.location })}
        ${contactItem('globe', contacts.portfolio)}
        ${contactItem('code', contacts.github)}
      </ul>
    </div>
  </header>
  <ul class="highlights">
    ${resume.highlights.map(([value, label]) => `<li><strong>${esc(value)}</strong> <span>${esc(label)}</span></li>`).join('')}
  </ul>
  <div class="columns">
    <main data-fit="main column">
      <section>
        <p class="motto">${esc(mottoStart)}<em>200 OK</em>${esc(mottoEnd)}</p>
        <p><strong>${esc(summaryLead)}:</strong> ${esc(summaryRest.join(': '))}</p>
      </section>
      <section>
        <h2>Professional experience</h2>
        ${resume.jobs.map(job => `<article class="job">
          <div class="job-head"><h3>${esc(job.company)} <span>· ${esc(job.title)}</span></h3> <p class="dates">${esc(job.dates)}</p></div>
          ${job.client ? `<p class="client"><strong>Client:</strong> ${esc(job.client)}</p>` : ''}
          ${bullets(job.bullets)}
        </article>`).join('')}
      </section>
      <section>
        <h2>AI-assisted testing &amp; LLM quality</h2>
        ${bullets(resume.ai)}
      </section>
      <section>
        <h2>Projects</h2>
        <ul class="projects">${resume.projects.map(project).join('')}</ul>
      </section>
    </main>
    <aside class="side" data-fit="sidebar">
      <section>
        <h2>Technical skills</h2>
        ${resume.skills.map(([title, items]) => `<div class="group"><h3>${esc(title)}</h3>
          <ul class="chips">${items.map(item => `<li>${esc(item)}</li>`).join(' ')}</ul></div>`).join('')}
      </section>
      <section>
        <h2>Live QA labs</h2>
        <ul class="labs">${resume.labs.map(lab => `<li>${anchor(lab.label, lab.url)}</li>`).join('')}</ul>
      </section>
      <section>
        <h2>Education</h2>
        <p><strong>${esc(education.degree)}</strong>${esc(education.school)}, ${esc(education.year)}</p>
      </section>
      <section class="languages">
        <h2>Languages</h2>
        ${resume.languages.map(([language, level]) => `<p><strong>${esc(language)}:</strong> ${esc(level)}</p>`).join('')}
      </section>
    </aside>
  </div>
</div>
</body>
</html>`;
}
