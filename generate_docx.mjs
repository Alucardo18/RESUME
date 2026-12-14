import {
  AlignmentType, BorderStyle, Document, ExternalHyperlink, HeadingLevel,
  LevelFormat, Packer, Paragraph, TabStopType, TextRun, UnderlineType,
} from 'docx';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const root = path.dirname(fileURLToPath(import.meta.url));
// The portfolio links to the Healthcare edition. RESUME_CLIENT='' rebuilds
// the separate unnamed version for application tools without changing that link.
const client = (process.env.RESUME_CLIENT ??
  'Evernorth Health Services (The Cigna Group). The engagement began with Express Scripts.').trim();
export const namedClient = Boolean(client);
export const filename = 'Emmanuel_Gonzalez_Lopez_QA_Automation' + (namedClient ? '_Healthcare' : '');
const author = 'Emmanuel González López';
const role = 'Senior QA Automation Engineer & SDET';
const portfolio = 'https://alucardo18.github.io/RESUME/';
const font = 'Arial';
const navy = '102840';
const ink = '22354A';
const blue = '075D79';
const muted = '40576B';
const pageWidth = 12240;
const inset = 920;

const run = (text, props = {}) => new TextRun({ text, font, ...props });
const strong = text => run(text, { bold: true, color: navy });
const link = (label, url, size = 20, bold = false) => new ExternalHyperlink({
  link: url,
  children: [run(label, { color: blue, size, bold, underline: { type: UnderlineType.SINGLE } })],
});
function para(children, { before = 0, after = 0, line = 263, ...options } = {}) {
  const style = options.heading || options.numbering ? undefined : 'Normal';
  return new Paragraph({ children, style, keepLines: true, spacing: { before, after, line }, ...options });
}

function section(text) {
  return para([run(text.toUpperCase(), { size: 21, bold: true, color: blue, characterSpacing: 22 })], {
    heading: HeadingLevel.HEADING_1, keepNext: true, before: 185, after: 115,
    border: { bottom: { style: BorderStyle.SINGLE, size: 5, color: 'A2BDC9', space: 3 } },
  });
}

function job(company, title, dates, before = 0) {
  return para([
    run(company, { bold: true, size: 25, color: navy }),
    run('   ' + title, { size: 22, color: ink }),
    run('\t' + dates, { size: 20, bold: true, color: muted }),
  ], {
    heading: HeadingLevel.HEADING_2, keepNext: true, before, after: 75,
    tabStops: [{ type: TabStopType.RIGHT, position: pageWidth - inset * 2 }],
  });
}

function bullet(...children) {
  return para(children, { after: 70, numbering: { reference: 'resume', level: 0 } });
}

function detail(title, text) {
  return para([strong(title), run('\t' + text)], {
    after: 58, tabStops: [{ type: TabStopType.LEFT, position: 2360 }],
  });
}

function buildResume() {
  return new Document({
    creator: author, lastModifiedBy: author, title: author + ' - ' + role,
    subject: 'Healthcare QA automation, HL7 FHIR APIs, Kafka, Change Data Capture and performance testing',
    styles: {
      default: {
        document: { run: { font, size: 21, color: ink, language: { value: 'en-US' } } },
        title: { run: { font, bold: true, size: 51, color: navy } },
        heading1: { run: { font, color: blue, bold: true, size: 21 }, paragraph: { outlineLevel: 0 } },
        heading2: { run: { font, color: navy, bold: false, size: 22 }, paragraph: { outlineLevel: 1 } },
      },
      paragraphStyles: [{ id: 'Normal', name: 'Normal', quickFormat: true, run: { font, size: 21, color: ink } }],
    },
    numbering: { config: [{
      reference: 'resume',
      levels: [{
        level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
        style: {
          paragraph: { indent: { left: 280, hanging: 265 } },
          run: { font, size: 19, color: blue },
        },
      }],
    }] },
    sections: [{
      properties: { page: {
        size: { width: pageWidth, height: 15840 },
        margin: { top: 730, bottom: 720, left: inset, right: inset },
      } },
      children: [
        para([run(author, { characterSpacing: -9 })], { heading: HeadingLevel.TITLE, line: 247 }),
        para([run(role, { bold: true, size: 29, color: blue })], { before: 28, after: 92 }),
        para([
          run('Mérida, Mexico     ', { size: 20, color: muted }),
          link('+52 999 338 0373', 'tel:+529993380373'), run('     '),
          link('emanuel2464@gmail.com', 'mailto:emanuel2464@gmail.com'), run('     '),
          link('LinkedIn', 'https://www.linkedin.com/in/emmanuel-gonzalez-lopez-6614ba58/'), run('     '),
          link('GitHub', 'https://github.com/Alucardo18'), run('     '),
          link('Portfolio', portfolio),
        ]),
        para([
          strong('11+ years in healthcare QA'), run(' focused on backend API automation with Java and HL7 FHIR, data streaming with Apache Kafka and performance testing for microservices.'),
        ], { before: 154, line: 275 }),

        section('Professional experience'),
        job('Motivus', 'QA Automation Engineer & SDET', 'Sep 2015 - Present'),
        para([
          run('Client   ', { bold: true, color: blue }),
          run(client || 'U.S. healthcare and pharmacy benefits organization'),
        ], { after: 78, keepNext: true }),
        bullet(run('Lead '), strong('HL7 FHIR API automation'), run(' with Java and REST Assured for Observation, MedicationStatement, MedicationAdministration and AllergyIntolerance resources.')),
        bullet(run('Built a '), strong('Java and Cucumber automation framework'), run(' to run regression tests with Maven in Jenkins.')),
        bullet(run('Contribute to '), strong('regression strategy'), run(', sprint planning and code reviews with distributed teams.')),
        bullet(run('Test pharmacogenetics APIs and verify healthcare claims and billing workflows.')),
        bullet(run('Trace '), strong('Change Data Capture (CDC)'), run(' events through Kafka during migrations from legacy systems to microservices. Verify how transformers map source fields to downstream records.')),
        bullet(run('Prepare test data and compare API responses with '), strong('PostgreSQL and MongoDB'), run(' records.')),
        bullet(run('Run '), strong('load and stress tests'), run(' with Apache JMeter to identify slowdowns and errors as API traffic rises.')),
        bullet(run('Extend REST API and browser tests with Python, pytest and Playwright.')),
        bullet(run('Automated OAuth 1.0 API tests with Spring Boot and login tests with Selenium WebDriver.')),
        job('CENACE', 'Technical Support Engineer', '2014 - 2015', 92),
        bullet(run('Built a web app to monitor and control data center temperatures for Mexico’s national grid operator.')),

        section('AI testing and development'),
        bullet(run('Conduct '), strong('AI red teaming'), run(' to test defenses against prompt injection, data leaks and unauthorized tool calls.')),
        bullet(run('Validate Model Context Protocol (MCP) tool calls against their schemas. Evaluate whether LLM answers in RAG systems are relevant and supported by the retrieved sources.')),
        bullet(run('Use AI coding assistants to draft tests, refactor automation code and investigate CI failures.')),

        section('Technical skills'),
        detail('Testing & data', 'JUnit, TestNG, Cucumber (BDD), pytest, Postman, SoapUI, SQL, PL/SQL'),
        detail('CI/CD & cloud', 'GitHub Actions, Jenkins, Maven, JFrog Artifactory, Cloudflare Pages, D1, PCF'),
        detail('AI tools & harnesses', 'Claude Code, GitHub Copilot, Cursor, OpenAI Codex, Antigravity, Hermes Agent'),

        section('Independent projects'),
        para([
          strong('Interactive QA demos'), run('   '),
          link('FHIR data integrity', portfolio + '#fhir-demo', 21, true), run('   ·   '),
          link('Payment API regression', portfolio + '#interactive-demo', 21, true), run('   ·   '),
          link('AI response checks', portfolio + '#ai-quality-stack', 21, true),
        ], { after: 56 }),
        para([
          link('Somnera', 'https://somnera.emanuel2464.workers.dev/', 21, true),
          run('   Published a snore tracker for iPhone and Apple Watch on the '),
          link('App Store', 'https://apps.apple.com/us/app/somnera-snore-detector/id6780659696', 21),
          run('. Used XCTest to compare audio segments selected in real time with those selected from full recordings.'),
        ], { after: 56 }),
        para([
          link('The Legend of Tzukan', 'https://www.obsidianheartstudio.com/', 21, true),
          run('   Built a Godot RPG for iOS and Android. Tested recovery from interrupted saves.'),
        ], { after: 56 }),
        para([
          strong('Websites'), run('   Built and deployed a 3D gate configurator for '),
          link('ARDEA', 'https://somosardea.com.mx/', 21, true),
          run(' and a portfolio for '),
          link('Grupo Arias', 'https://grupo-arias-web.pages.dev/', 21, true), run('.'),
        ], { after: 56 }),

        section('Education and languages'),
        para([strong('B.Sc. in Electronics Engineering'), run('   Instituto Tecnológico de Mérida, 2014')], { after: 38 }),
        para([run('Spanish (native) and English (professional working proficiency)')]),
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
