// Builds every resume file from resume-content.mjs, independently of the web portfolio:
//   output/pdf/<name>.pdf       designed PDF with photo (resume-html.mjs, printed by Chrome)
//   output/pdf/<name>_ATS.pdf   single column without photo (the DOCX through LibreOffice)
//   output/docx/<name>.docx     ATS-friendly DOCX (generate_docx.mjs)
// With RESUME_CLIENT='' the two root PDFs that job applications upload are copies of the ATS one.
// Run with Node.js and LibreOffice on PATH, or set SOFFICE to the executable.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { copyFile, mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer';
import { root, writeResume } from './generate_docx.mjs';
import { filename, namedClient } from './resume-content.mjs';
import { renderResumeHtml } from './resume-html.mjs';

const bundledOffice = path.join(homedir(), '.cache/codex-runtimes/codex-primary-runtime/dependencies/bin/override/soffice');
const office = process.env.SOFFICE || (existsSync(bundledOffice) ? bundledOffice : 'soffice');
const base64 = async file => (await readFile(path.join(root, file))).toString('base64');

async function printDesigned(output) {
  const html = renderResumeHtml({
    fonts: {
      sans: await base64('fonts/dm-sans.woff2'),
      serif: await base64('fonts/newsreader.woff2'),
      serifItalic: await base64('fonts/newsreader-italic.woff2'),
    },
    photo: await base64('profile_photo.jpg'),
  });
  const browser = await puppeteer.launch();
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 816, height: 1056 });
    await page.emulateMediaType('print');
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    // The sheet has a fixed height, so fail instead of silently clipping text.
    const columns = await page.evaluate(() => [...document.querySelectorAll('[data-fit]')].map(box => ({
      name: box.dataset.fit,
      spare: Math.round(box.getBoundingClientRect().bottom - box.lastElementChild.getBoundingClientRect().bottom),
    })));
    console.log(columns.map(column => `${column.name}: ${column.spare}px free`).join(', '));
    const clipped = columns.filter(column => column.spare < 8);
    if (clipped.length) throw new Error('Resume does not fit on one page: ' + clipped.map(column => column.name).join(', '));
    await page.pdf({ path: output, preferCSSPageSize: true, printBackground: true, tagged: true });
  } finally {
    await browser.close();
  }
}

const work = await mkdtemp(path.join(tmpdir(), 'qa-resume-'));
try {
  const docx = await writeResume();
  const outputDir = path.join(root, 'output', 'pdf');
  await mkdir(outputDir, { recursive: true });

  execFileSync(office, [
    '-env:UserInstallation=' + pathToFileURL(path.join(work, 'office')).href,
    '--headless', '--convert-to', 'pdf:writer_pdf_Export:{"UseTaggedPDF":{"type":"boolean","value":"true"}}',
    '--outdir', work, docx,
  ], { timeout: 90000, stdio: 'ignore' });
  const ats = path.join(outputDir, filename + '_ATS.pdf');
  await copyFile(path.join(work, filename + '.pdf'), ats);

  // The portfolio links directly to the Healthcare PDF. Keep application aliases separate.
  const designed = path.join(outputDir, filename + '.pdf');
  await printDesigned(designed);
  if (!namedClient) {
    // Job portals get the single column without photo; send the designed PDF to people.
    await copyFile(ats, path.join(root, 'Emmanuel_Gonzalez_Antigravity_CV.pdf'));
    await copyFile(ats, path.join(root, 'Emmanuel_Gonzalez_RESUME.pdf'));
  }
  console.log([designed, ats, docx].join('\n'));
} finally {
  await rm(work, { recursive: true, force: true });
}
