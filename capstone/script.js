/* ============================================================
   CV Information Extractor – script.js
   Pure browser-side, no server, no API key.
   ============================================================ */

'use strict';

/* ------------------------------------------------------------------
   SAMPLE CV  (clearly marked as an example)
   ------------------------------------------------------------------ */
const SAMPLE_CV = `[EXAMPLE CV – FOR DEMONSTRATION PURPOSES ONLY]

FULL NAME: Alexandra Reeves

CONTACT INFORMATION
Email: alexandra.reeves@email.com
Phone: +1 (415) 555-0192
LinkedIn: linkedin.com/in/alexandrareeves
Location: San Francisco, CA, USA

PROFESSIONAL SUMMARY
Experienced Full-Stack Software Engineer with 7+ years of expertise in
designing scalable web applications and distributed systems. Passionate
about clean code, agile methodologies, and mentoring junior engineers.
Proven track record of delivering high-impact projects on time and within
budget across fintech and SaaS domains.

EDUCATION
Bachelor of Science in Computer Science
University of California, Berkeley — 2013 – 2017
GPA: 3.8 / 4.0

Master of Science in Software Engineering
Stanford University — 2017 – 2019

WORK EXPERIENCE
Senior Software Engineer | Stripe, Inc. | Jan 2022 – Present
- Led a team of 6 engineers to redesign the payment processing pipeline,
  reducing average latency by 40%.
- Built RESTful APIs and microservices using Node.js, Express, and PostgreSQL.
- Implemented CI/CD pipelines with GitHub Actions and Docker.

Software Engineer | Salesforce | Aug 2019 – Dec 2021
- Developed frontend features with React and TypeScript for the CRM platform.
- Collaborated with UX designers to improve dashboard accessibility (WCAG 2.1).
- Optimised SQL queries, cutting report generation time by 30%.

Junior Developer | Startup XYZ | Jun 2017 – Jul 2019
- Built and maintained RESTful services in Python (Django).
- Wrote unit and integration tests achieving 90% code coverage.
- Participated in daily standups and sprint planning.

SKILLS
Programming Languages: JavaScript, TypeScript, Python, Java, SQL
Frontend: React, Vue.js, HTML5, CSS3, Tailwind CSS
Backend: Node.js, Express, Django, REST APIs, GraphQL
Databases: PostgreSQL, MySQL, MongoDB, Redis
DevOps & Cloud: Docker, Kubernetes, AWS, GitHub Actions, CI/CD
Tools: Git, JIRA, Figma, Postman
Soft Skills: Leadership, Communication, Problem Solving, Agile, Scrum

CERTIFICATIONS
- AWS Certified Developer – Associate (2023)
- Google Cloud Professional Data Engineer (2022)`;

/* ------------------------------------------------------------------
   SKILLS KEYWORD DATABASE
   ------------------------------------------------------------------ */
const SKILLS_DB = [
  // Languages
  'javascript','typescript','python','java','c#','c++','c','go','golang','ruby','php','swift',
  'kotlin','rust','scala','r','matlab','bash','shell','perl','lua','elixir','haskell',
  'cobol','fortran','dart','groovy','powershell','vba','sql','nosql','html','html5','css','css3',
  // Frontend
  'react','reactjs','react.js','angular','angularjs','vue','vue.js','vuejs','svelte','nextjs','next.js',
  'nuxt','gatsby','ember','backbone','jquery','redux','zustand','tailwind','tailwindcss','bootstrap',
  'material-ui','material ui','mui','chakra ui','styled-components','sass','scss','less','webpack',
  'vite','rollup','babel','parcel','storybook','figma','sketch','adobe xd',
  // Backend
  'node.js','nodejs','express','expressjs','fastapi','flask','django','spring','spring boot',
  'asp.net','.net','laravel','rails','ruby on rails','gin','fiber','nestjs','nest.js','hapi',
  'koa','graphql','rest','rest api','restful','soap','grpc','websocket','websockets',
  // Databases
  'mysql','postgresql','postgres','sqlite','mongodb','mongodb atlas','redis','cassandra','dynamodb',
  'firebase','supabase','mariadb','oracle','mssql','sql server','elasticsearch','neo4j','couchdb',
  // DevOps / Cloud
  'docker','kubernetes','k8s','aws','amazon web services','azure','gcp','google cloud',
  'ci/cd','cicd','github actions','gitlab ci','jenkins','travis ci','circleci','terraform',
  'ansible','chef','puppet','vagrant','nginx','apache','linux','ubuntu','centos','debian',
  'helm','prometheus','grafana','datadog','splunk','cloudflare','heroku','vercel','netlify',
  // Data / ML / AI
  'machine learning','deep learning','artificial intelligence','ai','ml','nlp','computer vision',
  'tensorflow','pytorch','keras','scikit-learn','sklearn','pandas','numpy','matplotlib',
  'seaborn','jupyter','spark','hadoop','airflow','dbt','looker','tableau','power bi',
  'hugging face','langchain','openai','llm','bert','gpt',
  // Testing
  'jest','mocha','chai','jasmine','cypress','playwright','selenium','pytest','unittest',
  'junit','testng','tdd','bdd','unit testing','integration testing','e2e','end-to-end',
  // Tools / Methods
  'git','github','gitlab','bitbucket','jira','confluence','trello','slack','postman','insomnia',
  'swagger','openapi','agile','scrum','kanban','waterfall','devops','devsecops','microservices',
  'monorepo','oauth','jwt','saml','sso','api gateway','message queue','rabbitmq','kafka',
  'celery','socket.io','websocket','grpc','rest','graphql',
  // Mobile
  'react native','flutter','ionic','xamarin','android','ios','expo',
  // Soft skills
  'leadership','communication','teamwork','problem solving','critical thinking','time management',
  'project management','mentoring','agile','scrum','kanban','stakeholder management',
];

// Deduplicate and lowercase
const SKILLS_SET = [...new Set(SKILLS_DB.map(s => s.toLowerCase()))];

/* ------------------------------------------------------------------
   EXTRACTION ENGINE
   ------------------------------------------------------------------ */

/**
 * Extract a full name from CV text.
 * Strategy: Look for labeled fields first, then fall back to heuristics
 * (a capitalized two-word line near the top).
 */
function extractName(text) {
  // Labeled patterns
  const labeled = text.match(
    /(?:full\s*name|name)\s*[:\-–]\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,4})/i
  );
  if (labeled) return labeled[1].trim();

  // First non-empty line that looks like a name (1–4 capitalized words, no special chars)
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  for (const line of lines.slice(0, 10)) {
    // Skip lines with brackets (like [EXAMPLE CV…])
    if (/[\[\]]/.test(line)) continue;
    // Skip lines that are purely uppercase headings > 4 words
    const wordCount = line.split(/\s+/).length;
    if (wordCount >= 2 && wordCount <= 5) {
      const isName = /^[A-Z][a-z]+(\s+[A-Z][a-z'-]+){1,4}$/.test(line);
      if (isName) return line;
    }
  }
  return null;
}

/** Extract email */
function extractEmail(text) {
  const m = text.match(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/);
  return m ? m[0] : null;
}

/** Extract phone number (various international formats) */
function extractPhone(text) {
  const m = text.match(
    /(?:\+?\d{1,3}[\s.\-]?)?(?:\(?\d{2,4}\)?[\s.\-]?)(?:\d{2,4}[\s.\-]?){2,4}\d{2,4}/
  );
  return m ? m[0].trim() : null;
}

/**
 * Extract professional summary / objective.
 * Looks for a section heading then captures the paragraph beneath it.
 */
function extractSummary(text) {
  const m = text.match(
    /(?:professional\s+summary|summary|objective|profile|about\s+me)\s*[:\-–]?\s*\n+([\s\S]{30,600}?)(?:\n{2,}|\n[A-Z][A-Z\s]{3,}|\n[A-Z][a-z]+(?:\s[A-Z][a-z]+)*\s*\n)/i
  );
  if (m) {
    return m[1].replace(/\s+/g, ' ').trim();
  }
  return null;
}

/**
 * Extract an entire section's raw text by heading name.
 */
function extractSection(text, headings) {
  const pattern = headings.join('|');
  const regex = new RegExp(
    `(?:^|\\n)(?:${pattern})\\s*[:\\-–]?\\s*\\n+([\\s\\S]{10,2000}?)(?=\\n(?:[A-Z][A-Z\\s]{3,}|[A-Z][a-z]+(?:\\s[A-Z][a-z]+)*\\s*\\n)|$)`,
    'i'
  );
  const m = text.match(regex);
  return m ? m[1].trim() : null;
}

/** Extract education block */
function extractEducation(text) {
  return extractSection(text, [
    'education','educational background','academic background',
    'academic qualifications','qualifications','degrees?'
  ]);
}

/** Extract work experience block */
function extractExperience(text) {
  return extractSection(text, [
    'work experience','professional experience','experience',
    'employment history','career history','work history','positions? held'
  ]);
}

/**
 * Extract skills.
 * 1. Find a Skills section and scan its text for known keywords.
 * 2. Also scan the full CV for known keywords as fallback.
 * Returns deduplicated array.
 */
function extractSkills(text) {
  const found = new Set();

  // Priority: skills section
  const section = extractSection(text, ['skills','technical skills','core competencies',
    'competencies','technologies','tech stack','tools','key skills','areas of expertise']);

  const scanTarget = section ? (section + '\n' + text) : text;

  // Build a lookup-safe version
  const lower = scanTarget.toLowerCase();

  for (const skill of SKILLS_SET) {
    // Match whole word / phrase
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(?<![a-z])${escaped}(?![a-z])`, 'i');
    if (re.test(lower)) {
      // Store with original casing from SKILLS_DB
      const idx = SKILLS_DB.findIndex(s => s.toLowerCase() === skill);
      found.add(SKILLS_DB[idx] !== undefined ? SKILLS_DB[idx] : skill);
    }
  }

  // Deduplicate keeping most-specific (longer) variants
  const arr = [...found];
  const filtered = arr.filter(skill => {
    const sl = skill.toLowerCase();
    return !arr.some(other => {
      const ol = other.toLowerCase();
      return ol !== sl && ol.includes(sl) && ol.length > sl.length;
    });
  });

  return filtered.length > 0 ? filtered.sort() : null;
}

/**
 * Main extraction orchestrator.
 * Returns an object with all fields (null = not found).
 */
function extractCVData(rawText) {
  return {
    fullName:   extractName(rawText),
    email:      extractEmail(rawText),
    phone:      extractPhone(rawText),
    summary:    extractSummary(rawText),
    education:  extractEducation(rawText),
    experience: extractExperience(rawText),
    skills:     extractSkills(rawText),
  };
}

/* ------------------------------------------------------------------
   DISPLAY HELPERS
   ------------------------------------------------------------------ */

const FIELD_LABELS = {
  fullName:   'Full Name',
  email:      'Email',
  phone:      'Phone Number',
  summary:    'Professional Summary',
  education:  'Education',
  experience: 'Work Experience',
  skills:     'Skills',
};

/** Build table rows from extracted data */
function buildTableRows(data) {
  const tbody = document.getElementById('result-tbody');
  tbody.innerHTML = '';

  for (const [key, label] of Object.entries(FIELD_LABELS)) {
    const val = data[key];
    const tr = document.createElement('tr');
    tr.className = 'result-tr';

    const tdField = document.createElement('td');
    tdField.className = 'result-field';
    tdField.textContent = label;

    const tdValue = document.createElement('td');
    tdValue.className = 'result-value';

    if (val === null || val === undefined) {
      tdValue.classList.add('not-found');
      tdValue.textContent = '–';
    } else if (key === 'skills' && Array.isArray(val)) {
      val.forEach(skill => {
        const chip = document.createElement('span');
        chip.className = 'skill-chip';
        chip.textContent = skill;
        tdValue.appendChild(chip);
      });
    } else {
      // Multi-line text: preserve line breaks
      const formatted = String(val).replace(/\n{3,}/g, '\n\n');
      formatted.split('\n').forEach((line, i) => {
        if (i > 0) tdValue.appendChild(document.createElement('br'));
        tdValue.appendChild(document.createTextNode(line));
      });
    }

    tr.appendChild(tdField);
    tr.appendChild(tdValue);
    tbody.appendChild(tr);
  }
}

/** Syntax-highlight JSON for display */
function highlightJSON(json) {
  return json
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(
      /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
      match => {
        if (/^"/.test(match)) {
          if (/:$/.test(match)) return `<span class="jk">${match}</span>`;
          // Check for dash-only string values
          if (match === '"–"') return `<span class="jn">${match}</span>`;
          return `<span class="js">${match}</span>`;
        }
        if (/null/.test(match)) return `<span class="jn">${match}</span>`;
        return `<span class="ji">${match}</span>`;
      }
    );
}

/** Convert extracted data to JSON-serializable object (nulls → "–") */
function toJSONObject(data) {
  const obj = {};
  for (const [key, label] of Object.entries(FIELD_LABELS)) {
    const val = data[key];
    if (val === null || val === undefined) {
      obj[label] = '–';
    } else if (key === 'skills' && Array.isArray(val)) {
      obj[label] = val;
    } else {
      obj[label] = val;
    }
  }
  return obj;
}

/* ------------------------------------------------------------------
   STATE
   ------------------------------------------------------------------ */
let lastExtracted = null;
let isSample = false;

/* ------------------------------------------------------------------
   MAIN: EXTRACT & RENDER
   ------------------------------------------------------------------ */
function runExtraction(text, fromSample = false) {
  if (!text || !text.trim()) {
    showToast('⚠️ Please paste or upload a CV first.');
    return;
  }

  isSample = fromSample;
  const data = extractCVData(text);
  lastExtracted = toJSONObject(data);

  // Build table
  buildTableRows(data);

  // Build JSON
  const jsonStr = JSON.stringify(lastExtracted, null, 2);
  const jsonOut = document.getElementById('json-output');
  jsonOut.innerHTML = highlightJSON(jsonStr);

  // Sample indicator
  const indicator = document.getElementById('sample-indicator');
  if (fromSample) {
    indicator.classList.remove('hidden');
  } else {
    indicator.classList.add('hidden');
  }

  // Reveal results
  const section = document.getElementById('results-section');
  section.classList.remove('hidden');
  setTimeout(() => section.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
}

/* ------------------------------------------------------------------
   TOAST
   ------------------------------------------------------------------ */
let toastTimer = null;
function showToast(msg = 'Copied!') {
  const toast = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  toast.classList.remove('hidden');
  void toast.offsetWidth; // reflow
  toast.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.classList.add('hidden'), 220);
  }, 2200);
}

/* ------------------------------------------------------------------
   EVENT WIRING
   ------------------------------------------------------------------ */
document.addEventListener('DOMContentLoaded', () => {

  const cvText    = document.getElementById('cv-text');
  const cvFile    = document.getElementById('cv-file');
  const uploadZone = document.getElementById('upload-zone');
  const fileName  = document.getElementById('file-name');

  /* ---- Load Sample ---- */
  document.getElementById('btn-load-sample').addEventListener('click', () => {
    cvText.value = SAMPLE_CV;
    runExtraction(SAMPLE_CV, true);
  });

  /* ---- Extract ---- */
  document.getElementById('btn-extract').addEventListener('click', () => {
    runExtraction(cvText.value, false);
  });

  /* ---- Clear ---- */
  document.getElementById('btn-clear').addEventListener('click', () => {
    cvText.value = '';
    cvFile.value = '';
    fileName.classList.add('hidden');
    fileName.textContent = '';
    document.getElementById('results-section').classList.add('hidden');
    lastExtracted = null;
  });

  /* ---- File Upload ---- */
  cvFile.addEventListener('change', () => {
    const file = cvFile.files[0];
    if (!file) return;
    if (!file.name.endsWith('.txt')) {
      showToast('Only .txt files are supported.');
      return;
    }
    fileName.textContent = `📄 ${file.name}`;
    fileName.classList.remove('hidden');
    const reader = new FileReader();
    reader.onload = (e) => {
      cvText.value = e.target.result;
    };
    reader.readAsText(file);
  });

  /* ---- Drag & Drop ---- */
  uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.classList.add('drag-over');
  });
  uploadZone.addEventListener('dragleave', () => {
    uploadZone.classList.remove('drag-over');
  });
  uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadZone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (!file) return;
    if (!file.name.endsWith('.txt')) {
      showToast('Only .txt files are supported.');
      return;
    }
    fileName.textContent = `📄 ${file.name}`;
    fileName.classList.remove('hidden');
    const reader = new FileReader();
    reader.onload = (ev) => {
      cvText.value = ev.target.result;
    };
    reader.readAsText(file);
  });

  /* ---- Copy JSON ---- */
  document.getElementById('btn-copy-json').addEventListener('click', () => {
    if (!lastExtracted) return;
    const text = JSON.stringify(lastExtracted, null, 2);
    navigator.clipboard.writeText(text).then(() => {
      showToast('✓ JSON copied to clipboard!');
    }).catch(() => {
      // Fallback for older browsers
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('✓ JSON copied to clipboard!');
    });
  });

  /* ---- Download JSON ---- */
  document.getElementById('btn-download-json').addEventListener('click', () => {
    if (!lastExtracted) return;
    const text = JSON.stringify(lastExtracted, null, 2);
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const name = lastExtracted['Full Name'];
    const safeName = (name && name !== '–')
      ? name.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '')
      : 'cv_data';
    a.download = `${safeName}_extracted.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('✓ JSON file downloaded!');
  });

  /* ---- Keyboard shortcut: Ctrl/Cmd + Enter to extract ---- */
  cvText.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      runExtraction(cvText.value, false);
    }
  });
});
