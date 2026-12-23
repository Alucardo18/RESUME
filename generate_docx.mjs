// ATS-friendly DOCX: single column, no photo. Text comes from resume-content.mjs.
// The designed PDF with photo lives in resume-html.mjs; generate_pdf.mjs builds both.
import {
  AlignmentType, BorderStyle, Document, ExternalHyperlink, HeadingLevel,
  LevelFormat, Packer, Paragraph, ShadingType, Table, TableCell, TableLayoutType,
  TableRow, TabStopType, TextRun, UnderlineType, WidthType,
} from 'docx';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { filename, namedClient, resume } from './resume-content.mjs';

export const root = path.dirname(fileURLToPath(import.meta.url));
const { name: author, role, contacts } = resume;

const font = 'Arial';
// Colors follow the portfolio: navy header, blue accent, mint highlight.
const navy = '081625';
const accent = '23489D';
const mint = '76F3DE';
const ink = '1B2A3D';
const muted = '4A5A70';
const rule = 'C3CEE0';
const pale = 'EEF3FB';
const white = 'FFFFFF';

const pageWidth = 12240;
const side = 660;
const textWidth = pageWidth - side * 2;
const bodySize = 19;

const run = (text, props = {}) => new TextRun({ text, font, ...props });
const strong = text => run(text, { bold: true, color: navy });
const link = (label, url, props = {}) => new ExternalHyperlink({
  link: url,
  children: [run(label, { color: accent, underline: { type: UnderlineType.SINGLE }, ...props })],
});

function para(children, { before = 0, after = 0, line = 240, ...options } = {}) {
  const style = options.heading || options.numbering ? undefined : 'Normal';
  return new Paragraph({ children, style, keepLines: true, spacing: { before, after, line }, ...options });
}

// Header lines share shading and borders, so they render as one navy block.
// Paragraphs (not a table) keep the name and contact details easy to parse.
const edge = { style: BorderStyle.SINGLE, size: 2, color: navy, space: 9 };
function band(children, options = {}) {
  return para(children, {
    shading: { type: ShadingType.CLEAR, color: 'auto', fill: navy },
    border: { top: edge, bottom: edge, left: edge, right: edge },
    indent: { left: 200, right: 200 },
    ...options,
  });
}

const separator = () => run('   |   ', { size: 17, color: '5B6B86' });
const contact = (label, url, props = {}) =>
  link(label, url, { size: 17, color: white, underline: { type: UnderlineType.NONE }, ...props });

function highlights(items) {
  const none = { style: BorderStyle.NONE, size: 0, color: white };
  const gap = { style: BorderStyle.SINGLE, size: 36, color: white };
  const width = Math.floor(textWidth / items.length);
  return new Table({
    width: { size: width * items.length, type: WidthType.DXA },
    columnWidths: items.map(() => width),
    layout: TableLayoutType.FIXED,
    borders: { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: gap },
    rows: [new TableRow({
      cantSplit: true,
      children: items.map(([value, label], index) => new TableCell({
        width: { size: width, type: WidthType.DXA },
        shading: { type: ShadingType.CLEAR, color: 'auto', fill: pale },
        borders: {
          top: { style: BorderStyle.SINGLE, size: 20, color: accent }, bottom: none,
          left: index ? gap : none, right: index < items.length - 1 ? gap : none,
        },
        margins: { top: 70, bottom: 70, left: 110, right: 50 },
        children: [
          para([run(value, { bold: true, size: 27, color: navy })]),
          para([run(label, { size: 15, color: muted })], { before: 15 }),
        ],
      })),
    })],
  });
}

function section(text) {
  return para([run(text.toUpperCase(), { size: 20, bold: true, color: accent, characterSpacing: 18 })], {
    heading: HeadingLevel.HEADING_1, keepNext: true, before: 165, after: 80,
    border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: rule, space: 2 } },
  });
}

function job(company, title, dates, before = 0) {
  return para([
    run(company, { bold: true, size: 23, color: navy }),
    run('  |  ' + title, { bold: true, size: 20, color: ink }),
    run('\t' + dates, { bold: true, size: 18, color: muted }),
  ], {
    heading: HeadingLevel.HEADING_2, keepNext: true, before, after: 25,
    tabStops: [{ type: TabStopType.RIGHT, position: textWidth }],
  });
}

// A bold lead-in lets a recruiter find each strength without reading the sentence.
function bullet(lead, text) {
  const children = lead ? [strong(lead + ': '), run(text)] : [run(text)];
  return para(children, { after: 40, line: 247, numbering: { reference: 'resume', level: 0 } });
}

function skill(title, text) {
  return para([strong(title), run('\t' + text)], {
    after: 22, indent: { left: 1980, hanging: 1980 },
    tabStops: [{ type: TabStopType.LEFT, position: 1980 }],
  });
}

function buildResume() {
  const [summaryLead, ...summaryRest] = resume.summary.split(': ');
  return new Document({
    creator: author, lastModifiedBy: author, title: author + ' - ' + role,
    subject: 'API and Kafka event-driven testing, CI/CD, AI-assisted testing and performance testing',
    keywords: 'QA Automation Lead, SDET, API testing, REST Assured, HL7 FHIR, Apache Kafka, CDC, CI/CD, Jenkins, AI testing, red teaming, JMeter',
    styles: {
      default: {
        document: { run: { font, size: bodySize, color: ink, language: { value: 'en-US' } } },
        title: { run: { font, bold: true, size: 50, color: navy } },
        heading1: { run: { font, color: accent, bold: true, size: 20 }, paragraph: { outlineLevel: 0 } },
        heading2: { run: { font, color: navy, bold: false, size: 20 }, paragraph: { outlineLevel: 1 } },
      },
      paragraphStyles: [{ id: 'Normal', name: 'Normal', quickFormat: true, run: { font, size: bodySize, color: ink } }],
    },
    numbering: { config: [{
      reference: 'resume',
      levels: [{
        level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
        style: {
          paragraph: { indent: { left: 250, hanging: 210 } },
          run: { font, size: bodySize, color: accent },
        },
      }],
    }] },
    sections: [{
      properties: { page: {
        size: { width: pageWidth, height: 15840 },
        margin: { top: 500, bottom: 400, left: side, right: side },
      } },
      children: [
        band([run(author, { bold: true, size: 50, color: white })], { heading: HeadingLevel.TITLE }),
        band([run(role, { bold: true, size: 29, color: mint })], { before: 20 }),
        band([run(resume.focus, { size: 19, color: 'E3EAF6' })], { before: 35, after: 90 }),
        band([
          run(contacts.location, { size: 17, color: 'C7D2E4' }), separator(),
          contact(contacts.phone.label, contacts.phone.url), separator(),
          contact(contacts.email.label, contacts.email.url),
        ]),
        band([
          contact(contacts.linkedin.label, contacts.linkedin.url), separator(),
          contact(contacts.github.label, contacts.github.url), separator(),
          contact('Portfolio & live QA labs', contacts.portfolio.url, { color: mint, bold: true }),
        ], { before: 25 }),

        para([strong(summaryLead + ': '), run(summaryRest.join(': '))], { before: 210, after: 130, line: 262 }),

        highlights(resume.highlights),

        section('Professional experience'),
        ...resume.jobs.flatMap((item, index) => [
          job(item.company, item.title, item.dates, index ? 70 : 0),
          ...(item.client ? [para([
            run('Client: ', { bold: true, color: accent, size: 18 }),
            run(item.client, { size: 18, color: muted }),
          ], { after: 55, keepNext: true })] : []),
          ...item.bullets.map(([lead, text]) => bullet(lead, text)),
        ]),

        section('AI-assisted testing and LLM quality'),
        ...resume.ai.map(([lead, text]) => bullet(lead, text)),

        section('Technical skills'),
        ...resume.skills.map(([title, items]) => skill(title, items.join(', '))),

        section('Projects and live demos'),
        para([
          strong('Live QA labs: '),
          ...resume.labs.flatMap((lab, index) => [
            ...(index ? [run('  ·  ')] : []),
            link(lab.label, lab.url),
          ]),
        ], { after: 30 }),
        ...resume.projects.map(parts => para(parts.map(part => {
          if (typeof part === 'string') return run(part);
          if (!part.url) return strong(part.label);
          return link(part.label, part.url, { bold: Boolean(part.strong) });
        }), { after: 30 })),

        section('Education and languages'),
        para([
          strong(resume.education.degree),
          run(', ' + resume.education.school + ', ' + resume.education.year),
        ], { after: 25 }),
        para([
          strong('Languages: '),
          run(resume.languages.map(([language, level]) => language + ' (' + level + ')').join(', ')),
        ]),
      ],
    }],
  });
}

export async function writeResume() {
  const output = path.join(root, 'output', 'docx', filename + '.docx');
  const bytes = await Packer.toBuffer(buildResume());
  await mkdir(path.dirname(output), { recursive: true });
  await writeFile(output, bytes);
  if (!namedClient) await writeFile(path.join(root, 'Emmanuel_Gonzalez_Antigravity_CV.docx'), bytes);
  return output;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(await writeResume());
}
