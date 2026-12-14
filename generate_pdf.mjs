// Generate both formats from the same resume, independently of the web portfolio.
// Run with Node.js and LibreOffice on PATH, or set SOFFICE to the executable.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { copyFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { filename, namedClient, root, writeResume } from './generate_docx.mjs';

const bundledOffice = path.join(homedir(), '.cache/codex-runtimes/codex-primary-runtime/dependencies/bin/override/soffice');
const office = process.env.SOFFICE || (existsSync(bundledOffice) ? bundledOffice : 'soffice');
const work = await mkdtemp(path.join(tmpdir(), 'qa-resume-'));
try {
  const docx = await writeResume();
  const pdf = path.join(work, filename + '.pdf');
  const output = path.join(root, 'output', 'pdf', filename + '.pdf');
  execFileSync(office, [
    '-env:UserInstallation=' + pathToFileURL(path.join(work, 'office')).href,
    '--headless', '--convert-to', 'pdf:writer_pdf_Export:{"UseTaggedPDF":{"type":"boolean","value":"true"}}',
    '--outdir', work, docx,
  ], { timeout: 90000 });
  await mkdir(path.dirname(output), { recursive: true });
  // The page links directly to the Healthcare PDF. Keep application aliases separate.
  await copyFile(pdf, output);
  if (!namedClient) {
    await copyFile(pdf, path.join(root, 'Emmanuel_Gonzalez_Antigravity_CV.pdf'));
    await copyFile(pdf, path.join(root, 'Emmanuel_Gonzalez_RESUME.pdf'));
  }
  console.log(docx);
  console.log(output);
} finally {
  await rm(work, { recursive: true, force: true });
}
