// Resume content shared by the designed PDF (resume-html.mjs) and the ATS-friendly
// DOCX (generate_docx.mjs). Edit text here, never in the renderers.

// The portfolio links to the Healthcare edition. RESUME_CLIENT='' rebuilds
// the separate unnamed version for application tools without changing that link.
const client = (process.env.RESUME_CLIENT ??
  'Evernorth Health Services (The Cigna Group). The engagement began with Express Scripts.').trim();
export const namedClient = Boolean(client);
export const filename = 'Emmanuel_Gonzalez_Lopez_QA_Automation' + (namedClient ? '_Healthcare' : '');

const portfolio = 'https://alucardo18.github.io/RESUME/';

export const resume = {
  name: 'Emmanuel González López',
  role: 'QA Automation Lead & SDET',
  focus: 'API & Kafka event streaming · CI/CD quality gates · AI-assisted testing & red teaming',
  motto: 'I catch what a 200 OK can hide.',
  contacts: {
    location: 'Mérida, Mexico · Remote (UTC−6)',
    email: { label: 'emanuel2464@gmail.com', url: 'mailto:emanuel2464@gmail.com' },
    phone: { label: '+52 999 338 0373', url: 'tel:+529993380373' },
    linkedin: {
      label: 'linkedin.com/in/emmanuel-gonzalez-lopez-6614ba58',
      url: 'https://www.linkedin.com/in/emmanuel-gonzalez-lopez-6614ba58/',
    },
    github: { label: 'github.com/Alucardo18', url: 'https://github.com/Alucardo18' },
    portfolio: { label: 'alucardo18.github.io/RESUME', url: portfolio },
  },
  summary: 'QA Automation Lead and SDET with 11+ years in healthcare platforms: HL7 FHIR API automation in Java, Kafka/CDC pipeline validation through legacy-to-microservices migrations and automated regression in Jenkins CI/CD. Bringing the same rigor to LLM systems with AI red teaming, MCP tool-call validation and RAG evaluation.',
  highlights: [
    ['11+', 'years in healthcare QA'],
    ['API', 'REST · HL7 FHIR · OAuth'],
    ['Kafka', 'CDC, source to record'],
    ['CI/CD', 'Jenkins · Maven · GitHub Actions'],
    ['AI QA', 'Red teaming · MCP · RAG'],
  ],
  jobs: [
    {
      company: 'Motivus',
      title: 'QA Automation Engineer & SDET',
      dates: 'Sep 2015 – Present',
      client: client || 'U.S. healthcare and pharmacy benefits organization',
      bullets: [
        ['Automation leadership', 'Lead HL7 FHIR API automation with Java and REST Assured (Observation, MedicationStatement, MedicationAdministration, AllergyIntolerance); test pharmacogenetics APIs and verify claims and billing workflows.'],
        ['Regression strategy', 'Plan regression coverage with distributed teams, decide what to retest each sprint and review code.'],
        ['Framework & CI/CD', 'Built a Java and Cucumber (BDD) framework whose regression suite runs in Jenkins with Maven; artifacts in JFrog Artifactory, code in GitHub.'],
        ['Kafka & CDC', 'Trace Change Data Capture events through Apache Kafka during legacy-to-microservices migrations, verify how transformers map source fields and reconcile API responses with PostgreSQL and MongoDB records.'],
        ['Performance', 'Run Apache JMeter load and stress tests to pinpoint slowdowns and errors as API traffic rises.'],
        ['API & UI breadth', 'Extend coverage with Python, pytest and Playwright; automated OAuth 1.0 API tests with Spring Boot and login flows with Selenium WebDriver.'],
      ],
    },
    {
      company: 'CENACE',
      title: 'Technical Support Engineer',
      dates: '2014 – 2015',
      bullets: [['', 'Built a web app to monitor and control data center temperatures for Mexico’s national grid operator.']],
    },
  ],
  ai: [
    ['AI-assisted engineering', 'Use Claude Code, GitHub Copilot, Cursor, OpenAI Codex, Antigravity and Hermes Agent to draft tests, refactor automation code and investigate CI failures.'],
    ['AI red teaming', 'Test LLM defenses against prompt injection, data leaks and unauthorized tool calls.'],
    ['Agent & RAG evaluation', 'Validate Model Context Protocol (MCP) tool calls against their schemas; check that RAG answers are relevant and supported by retrieved sources.'],
  ],
  skills: [
    ['API & performance', ['REST Assured', 'Spring Boot', 'HL7 FHIR', 'OAuth 1.0', 'Postman', 'SoapUI', 'Apache JMeter']],
    ['Streaming & data', ['Apache Kafka', 'CDC', 'PostgreSQL', 'MongoDB', 'SQL', 'PL/SQL']],
    ['Automation', ['Java', 'Python', 'JUnit', 'TestNG', 'Cucumber (BDD)', 'pytest', 'Playwright', 'Selenium']],
    ['CI/CD & cloud', ['Jenkins', 'GitHub Actions', 'Maven', 'JFrog Artifactory', 'Pivotal Cloud Foundry', 'Cloudflare Pages & D1']],
    ['AI quality', ['Red teaming', 'Prompt injection', 'MCP', 'RAG evaluation']],
    ['Practices', ['Shift-left', 'BDD/TDD', 'Scrum', 'Kanban', 'Jira', 'Confluence']],
  ],
  labs: [
    { label: 'FHIR data integrity', url: portfolio + '#fhir-demo' },
    { label: 'Payment API regression', url: portfolio + '#interactive-demo' },
    { label: 'AI response checks', url: portfolio + '#ai-quality-stack' },
  ],
  projects: [
    [
      { label: 'Somnera', url: 'https://somnera.emanuel2464.workers.dev/', strong: true },
      ' (iPhone and Apple Watch, ',
      { label: 'App Store', url: 'https://apps.apple.com/us/app/somnera-snore-detector/id6780659696' },
      '): XCTest compares real-time audio segmentation with full-recording results.',
    ],
    [
      { label: 'The Legend of Tzukan', url: 'https://www.obsidianheartstudio.com/', strong: true },
      ': Godot RPG for iOS and Android, tested for recovery from interrupted saves.',
    ],
    [
      { label: 'Web', strong: true },
      ': built a 3D gate configurator for ',
      { label: 'ARDEA', url: 'https://somosardea.com.mx/' },
      ' and a portfolio site for ',
      { label: 'Grupo Arias', url: 'https://grupo-arias-web.pages.dev/' },
      '.',
    ],
  ],
  education: { degree: 'B.Sc. in Electronics Engineering', school: 'Instituto Tecnológico de Mérida', year: '2014' },
  languages: [['Spanish', 'native'], ['English', 'professional working proficiency']],
};
