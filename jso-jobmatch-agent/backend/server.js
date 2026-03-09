const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "..", "frontend")));

// Load job dataset
const jobsPath = path.join(__dirname, "..", "data", "jobs.json");
const jobs = JSON.parse(fs.readFileSync(jobsPath, "utf-8"));

// ──────────────────────────────────────────────
//  Gemini AI Configuration (FREE)
// ──────────────────────────────────────────────
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'AIzaSyABHQErnLEIjE5CTEfNUqgh4rVvZ32ohh0');
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

// ──────────────────────────────────────────────
//  Skill dictionary – maps variations to a canonical name
// ──────────────────────────────────────────────
const SKILL_ALIASES = {
  // Programming languages
  python: "python", java: "java", javascript: "javascript", js: "javascript",
  typescript: "typescript", ts: "typescript", solidity: "solidity",
  "c++": "c++", "c#": "c#", ruby: "ruby", go: "go", golang: "go",
  rust: "rust", php: "php", swift: "swift", kotlin: "kotlin", r: "r",
  // Web
  html: "html", html5: "html", css: "css", css3: "css",
  react: "react", "react.js": "react", reactjs: "react",
  "react native": "react native", angular: "angular", "vue.js": "vue.js", vue: "vue.js",
  "node.js": "node.js", nodejs: "node.js", node: "node.js", express: "node.js",
  django: "django", flask: "flask", "spring boot": "spring boot", springboot: "spring boot",
  // Data & ML
  "machine learning": "machine learning", ml: "machine learning",
  "deep learning": "deep learning", dl: "deep learning",
  tensorflow: "tensorflow", tf: "tensorflow", pytorch: "pytorch",
  nlp: "nlp", "natural language processing": "nlp",
  "computer vision": "computer vision",
  // Databases
  sql: "sql", mysql: "sql", postgresql: "sql", postgres: "sql",
  mongodb: "mongodb", mongo: "mongodb", redis: "redis", firebase: "firebase",
  // Cloud & DevOps
  aws: "aws", "amazon web services": "aws", azure: "azure", gcp: "gcp",
  "google cloud": "gcp", docker: "docker", kubernetes: "kubernetes", k8s: "kubernetes",
  terraform: "terraform", jenkins: "jenkins", "ci/cd": "jenkins",
  linux: "linux", ubuntu: "linux",
  // Tools
  git: "git", github: "git", gitlab: "git", jira: "jira",
  selenium: "selenium", figma: "figma", tableau: "tableau", "power bi": "tableau",
  excel: "excel",
  // Concepts
  statistics: "statistics", "data visualization": "data visualization",
  "data analysis": "data analysis", analytics: "data analysis",
  networking: "networking", security: "security", cybersecurity: "security",
  firewalls: "firewalls", siem: "siem",
  "rest api": "rest api", "restful api": "rest api", "api testing": "api testing",
  agile: "agile", scrum: "agile",
  "product management": "product management", communication: "communication",
  research: "research", mathematics: "mathematics", math: "mathematics",
  blockchain: "blockchain", ethereum: "ethereum", web3: "web3", "web3.js": "web3",
};

// ──────────────────────────────────────────────
//  Certification dictionary
// ──────────────────────────────────────────────
const CERTIFICATIONS = [
  "AWS Certified", "Azure Certified", "Google Cloud Certified",
  "PMP", "Scrum Master", "CSM", "CISSP", "CEH",
  "TensorFlow Developer Certificate", "AWS Solutions Architect",
  "Kubernetes Administrator", "CKA", "CKAD",
  "CompTIA Security+", "CompTIA Network+",
  "Oracle Certified", "Cisco Certified", "CCNA", "CCNP",
  "Data Science Professional Certificate", "IBM Data Science",
  "Google Data Analytics", "Microsoft Certified",
];

// ──────────────────────────────────────────────
//  Career path mapping: skill combos → roles
// ──────────────────────────────────────────────
const CAREER_PATHS = [
  { skills: ["python", "machine learning", "sql"], roles: ["Data Scientist", "ML Engineer", "AI Research Assistant"] },
  { skills: ["python", "deep learning", "pytorch"], roles: ["Deep Learning Engineer", "AI Researcher", "Computer Vision Engineer"] },
  { skills: ["python", "deep learning", "nlp"], roles: ["NLP Engineer", "AI Research Scientist", "Conversational AI Developer"] },
  { skills: ["javascript", "react", "node.js"], roles: ["Full Stack Developer", "Frontend Lead", "Web Application Architect"] },
  { skills: ["javascript", "react", "typescript"], roles: ["Senior Frontend Developer", "UI Engineer", "React Specialist"] },
  { skills: ["java", "spring boot", "sql"], roles: ["Backend Developer", "Java Architect", "Enterprise Developer"] },
  { skills: ["aws", "docker", "kubernetes"], roles: ["DevOps Engineer", "Cloud Architect", "Site Reliability Engineer"] },
  { skills: ["python", "sql", "data visualization"], roles: ["Data Analyst", "Business Intelligence Analyst", "Analytics Engineer"] },
  { skills: ["security", "networking", "linux"], roles: ["Cybersecurity Analyst", "Security Engineer", "Penetration Tester"] },
  { skills: ["html", "css", "javascript"], roles: ["Frontend Developer", "Web Developer", "UI Developer"] },
  { skills: ["react native", "javascript", "firebase"], roles: ["Mobile App Developer", "Cross-Platform Developer", "React Native Specialist"] },
  { skills: ["solidity", "blockchain", "web3"], roles: ["Blockchain Developer", "Smart Contract Engineer", "Web3 Developer"] },
  { skills: ["python", "django", "sql"], roles: ["Python Backend Developer", "Django Developer", "API Developer"] },
  { skills: ["agile", "product management", "communication"], roles: ["Product Manager", "Scrum Master", "Project Lead"] },
  { skills: ["sql", "excel", "tableau"], roles: ["Data Analyst", "Reporting Analyst", "BI Developer"] },
];

// ──────────────────────────────────────────────
//  Learning resources for skill gaps
// ──────────────────────────────────────────────
const LEARNING_RESOURCES = {
  python: "Learn Python fundamentals — try freeCodeCamp or Codecademy Python courses.",
  java: "Master Java OOP — Oracle's official Java tutorials are a great starting point.",
  javascript: "Strengthen JavaScript — MDN Web Docs and javascript.info are excellent.",
  typescript: "Learn TypeScript — official TypeScript Handbook at typescriptlang.org.",
  react: "Build React projects — React official docs and Scrimba React course.",
  "node.js": "Learn Node.js — The Odin Project or NodeSchool workshops.",
  "machine learning": "Study ML fundamentals — Andrew Ng's Machine Learning course on Coursera.",
  "deep learning": "Master Deep Learning — deeplearning.ai specialization on Coursera.",
  tensorflow: "Learn TensorFlow — official TensorFlow tutorials at tensorflow.org.",
  pytorch: "Practice PyTorch — PyTorch official tutorials and fast.ai course.",
  nlp: "Explore NLP — Hugging Face course and Stanford CS224n lectures.",
  sql: "Practice SQL — SQLZoo, LeetCode SQL problems, or Mode Analytics tutorial.",
  mongodb: "Learn MongoDB — MongoDB University free courses.",
  docker: "Learn Docker fundamentals — Docker official getting started guide.",
  kubernetes: "Master Kubernetes — Kubernetes.io interactive tutorials and CKA prep.",
  aws: "Get AWS certified — AWS Skill Builder free training paths.",
  azure: "Learn Azure — Microsoft Learn free Azure fundamentals path.",
  terraform: "Learn Terraform — HashiCorp Learn platform tutorials.",
  jenkins: "Master CI/CD — Jenkins official documentation and pipeline tutorials.",
  linux: "Learn Linux — Linux Foundation free courses and OverTheWire challenges.",
  git: "Improve Git skills — Pro Git book (free) and Learn Git Branching interactive.",
  figma: "Learn Figma — Figma official YouTube tutorials and design exercises.",
  tableau: "Master Tableau — Tableau Public gallery and free training videos.",
  statistics: "Study Statistics — Khan Academy statistics course.",
  "data visualization": "Learn data viz — D3.js tutorials or Matplotlib/Seaborn documentation.",
  "data analysis": "Practice data analysis — Google Data Analytics Certificate on Coursera.",
  security: "Study cybersecurity — CompTIA Security+ prep and TryHackMe platform.",
  networking: "Learn networking — Cisco Networking Academy free courses.",
  blockchain: "Explore blockchain — CryptoZombies for Solidity and blockchain basics.",
  solidity: "Learn Solidity — CryptoZombies and Solidity by Example.",
  "rest api": "Learn REST APIs — RESTful API Design best practices on Swagger docs.",
  django: "Learn Django — Django official tutorial and Django Girls tutorial.",
  "spring boot": "Master Spring Boot — Spring.io official guides.",
  redis: "Learn Redis — Redis University free courses.",
  firebase: "Learn Firebase — Firebase official codelabs.",
  "react native": "Build mobile apps — React Native official docs and Expo tutorials.",
  selenium: "Learn test automation — Selenium official documentation.",
  "api testing": "Practice API testing — Postman Learning Center tutorials.",
  agile: "Study Agile methodology — Scrum.org free resources.",
  "product management": "Learn product management — Product School free resources.",
  excel: "Level up Excel skills — ExcelJet tutorials and practice.",
  jira: "Master Jira — Atlassian University free training.",
  research: "Build research skills — Google Scholar tutorials and research methodology courses.",
  mathematics: "Strengthen math — Khan Academy and 3Blue1Brown YouTube series.",
  firewalls: "Learn firewall config — CompTIA Network+ study path.",
  siem: "Study SIEM — Splunk free training and IBM QRadar community edition.",
  web3: "Learn Web3 — Alchemy University free Web3 development course.",
  ethereum: "Explore Ethereum — Ethereum.org developer documentation.",
  communication: "Improve communication — Toastmasters or Coursera communication courses.",
};

// ──────────────────────────────────────────────
//  Job market insights (static data for prototype)
// ──────────────────────────────────────────────
const JOB_MARKET_INSIGHTS = {
  topSkills: [
    { skill: "Python", demand: 92 },
    { skill: "JavaScript", demand: 88 },
    { skill: "AWS", demand: 82 },
    { skill: "SQL", demand: 80 },
    { skill: "React", demand: 77 },
    { skill: "Docker", demand: 74 },
    { skill: "Machine Learning", demand: 71 },
    { skill: "Node.js", demand: 68 },
    { skill: "Kubernetes", demand: 65 },
    { skill: "TypeScript", demand: 62 },
  ],
  popularRoles: [
    { role: "Full Stack Developer", openings: 4200 },
    { role: "Data Scientist", openings: 3800 },
    { role: "DevOps Engineer", openings: 3100 },
    { role: "ML Engineer", openings: 2900 },
    { role: "Cloud Architect", openings: 2500 },
  ],
  salaryRanges: [
    { level: "Junior (1-3 yrs)", min: 6, max: 14 },
    { level: "Mid (3-5 yrs)", min: 14, max: 30 },
    { level: "Senior (5+ yrs)", min: 25, max: 50 },
  ],
};

// ──────────────────────────────────────────────
//  Resume parsing helpers
// ──────────────────────────────────────────────

/** Extract skills from resume text using keyword matching. */
function extractSkills(resumeText) {
  const text = resumeText.toLowerCase();
  const found = new Set();
  const sortedAliases = Object.keys(SKILL_ALIASES).sort((a, b) => b.length - a.length);

  for (const alias of sortedAliases) {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`\\b${escaped}\\b`, "i");
    if (regex.test(text)) {
      found.add(SKILL_ALIASES[alias]);
    }
  }
  return Array.from(found);
}

/** Enhanced skill extraction using advanced keyword matching + ML techniques. */
function extractSkillsEnhanced(resumeText) {
  const text = resumeText.toLowerCase();
  const found = new Set();
  
  // 1. Basic keyword matching (existing method)
  const sortedAliases = Object.keys(SKILL_ALIASES).sort((a, b) => b.length - a.length);
  for (const alias of sortedAliases) {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`\\b${escaped}\\b`, "i");
    if (regex.test(text)) {
      found.add(SKILL_ALIASES[alias]);
    }
  }
  
  // 2. Context-aware skill detection
  const contextPatterns = [
    // Programming experience patterns
    { pattern: /(?:developed|built|created|coded|programmed)\s+(?:in\s+)?([a-z+#.]+)/gi, extract: true },
    // Skill proficiency patterns  
    { pattern: /(?:proficient|expert|skilled|experienced)\s+(?:in\s+)?([a-z+#.]+)/gi, extract: true },
    // Technology stack patterns
    { pattern: /(?:tech\s+stack|technologies|tools|frameworks)[:\s]*([a-z\s,+#.]+)/gi, extract: true },
    // Project descriptions
    { pattern: /(?:project|application|system)\s+(?:using|with|built\s+in)\s+([a-z\s,+#.]+)/gi, extract: true },
  ];
  
  for (const { pattern, extract } of contextPatterns) {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      if (extract && match[1]) {
        const skills = match[1].split(/[\s,]+/).filter(s => s.length > 2);
        for (const skill of skills) {
          const normalized = SKILL_ALIASES[skill.toLowerCase()];
          if (normalized) found.add(normalized);
        }
      }
    }
  }
  
  // 3. Fuzzy matching for common typos
  const commonTypos = {
    'javascrpt': 'javascript',
    'pythn': 'python', 
    'reactjs': 'react',
    'nodjs': 'node.js',
    'sqlserver': 'sql',
    'awscloud': 'aws'
  };
  
  for (const [typo, correct] of Object.entries(commonTypos)) {
    if (text.includes(typo)) {
      found.add(correct);
    }
  }
  
  // 4. Skill level detection (for confidence scoring)
  const skillLevels = {};
  const levelPatterns = [
    { level: 'expert', patterns: [/expert\s+in\s+(\w+)/gi, /\w+\s+(?:expert|guru)/gi] },
    { level: 'advanced', patterns: [/advanced\s+(\w+)/gi, /\w+\s+advanced/gi] },
    { level: 'intermediate', patterns: [/intermediate\s+(\w+)/gi, /\w+\s+intermediate/gi] },
    { level: 'beginner', patterns: [/beginner\s+(\w+)/gi, /\w+\s+beginner/gi] }
  ];
  
  for (const { level, patterns } of levelPatterns) {
    for (const pattern of patterns) {
      const matches = text.match(pattern);
      if (matches) {
        matches.forEach(match => {
          const skill = match.toLowerCase().replace(new RegExp(level, 'g'), '').trim();
          const normalized = SKILL_ALIASES[skill];
          if (normalized) {
            skillLevels[normalized] = level;
          }
        });
      }
    }
  }
  
  const skills = Array.from(found);
  
  // Return skills with confidence scores based on detection method
  return skills.map(skill => ({
    name: skill,
    confidence: skillLevels[skill] ? 
      (skillLevels[skill] === 'expert' ? 0.95 : 
       skillLevels[skill] === 'advanced' ? 0.85 : 
       skillLevels[skill] === 'intermediate' ? 0.75 : 0.65) : 0.8,
    level: skillLevels[skill] || 'unknown'
  }));
}

/** AI-powered skill extraction using Google Gemini (FREE). */
async function extractSkillsWithAI(resumeText) {
  try {
    const prompt = `Extract technical skills from this resume text. Return ONLY a JSON array of standardized skill names.
    
    Focus on: programming languages, frameworks, databases, cloud platforms, tools, and technical concepts.
    
    Standardize variations to these canonical forms:
    - JavaScript variations (js, javascript) → "javascript"
    - Python variations → "python" 
    - React variations → "react"
    - Node.js variations (node, nodejs) → "node.js"
    - Machine Learning variations (ml) → "machine learning"
    - AWS variations → "aws"
    - SQL variations (mysql, postgresql) → "sql"
    
    Resume text:
    ${resumeText}
    
    Return format: ["skill1", "skill2", "skill3"]`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Extract JSON from response
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }
    
    const aiSkills = JSON.parse(jsonMatch[0]);
    
    // Fallback to keyword extraction if AI fails
    if (!Array.isArray(aiSkills) || aiSkills.length === 0) {
      return extractSkills(resumeText);
    }
    
    // Normalize AI skills using our skill dictionary
    const normalizedSkills = aiSkills.map(skill => {
      const lowerSkill = skill.toLowerCase();
      return SKILL_ALIASES[lowerSkill] || skill;
    });
    
    return [...new Set(normalizedSkills)]; // Remove duplicates
  } catch (error) {
    console.log('Gemini skill extraction failed, using fallback:', error.message);
    return extractSkills(resumeText); // Fallback to original method
  }
}

/** Extract education keywords from resume text. */
function extractEducation(resumeText) {
  const keywords = [
    "B.Tech", "M.Tech", "B.E.", "M.E.", "B.Sc", "M.Sc",
    "MBA", "BCA", "MCA", "PhD", "Bachelor", "Master",
    "Computer Science", "Information Technology",
    "Electronics", "Electrical", "Mechanical",
    "Data Science", "Artificial Intelligence",
  ];
  const found = [];
  for (const kw of keywords) {
    if (resumeText.toLowerCase().includes(kw.toLowerCase())) found.push(kw);
  }
  return found;
}

/** Extract years of experience from resume text. */
function extractExperience(resumeText) {
  const patterns = [
    /(\d+)\+?\s*years?\s*(?:of\s*)?experience/i,
    /experience\s*[:\-]?\s*(\d+)\+?\s*years?/i,
    /(\d+)\+?\s*yrs/i,
  ];
  for (const p of patterns) {
    const m = resumeText.match(p);
    if (m) return parseInt(m[1], 10);
  }
  return null;
}

/** Extract certifications from resume text. */
function extractCertifications(resumeText) {
  const found = [];
  for (const cert of CERTIFICATIONS) {
    if (resumeText.toLowerCase().includes(cert.toLowerCase())) found.push(cert);
  }
  return found;
}

/** Extract project mentions from resume text. */
function extractProjects(resumeText) {
  const projects = [];
  // Look for lines starting with project-like patterns
  const lines = resumeText.split(/\n/);
  let inProjectSection = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (/^projects?\s*[:\-]/i.test(trimmed)) {
      inProjectSection = true;
      continue;
    }
    if (inProjectSection) {
      if (/^(education|experience|skills|certification|summary|objective)\s*[:\-]/i.test(trimmed)) {
        inProjectSection = false;
        continue;
      }
      if (trimmed.length > 5 && (trimmed.startsWith("-") || trimmed.startsWith("•") || trimmed.startsWith("*") || /^\d+[\.\)]/.test(trimmed))) {
        projects.push(trimmed.replace(/^[-•*\d\.\)]+\s*/, ""));
      } else if (trimmed.length > 10 && projects.length < 8) {
        projects.push(trimmed);
      }
    }
  }
  // Fallback: try to find project names in general text
  if (projects.length === 0) {
    const projectPatterns = [
      /(?:built|developed|created|designed|implemented)\s+(?:a\s+)?(.+?)(?:\.|,|;|$)/gi,
    ];
    for (const pat of projectPatterns) {
      let match;
      while ((match = pat.exec(resumeText)) !== null && projects.length < 5) {
        const proj = match[1].trim();
        if (proj.length > 5 && proj.length < 120) projects.push(proj);
      }
    }
  }
  return projects.slice(0, 6);
}

/** Generate a candidate profile summary. */
function generateProfileSummary(skills, education, experienceYears, certifications) {
  const parts = [];
  if (experienceYears) {
    parts.push(`Candidate has ${experienceYears} year${experienceYears > 1 ? "s" : ""} of professional experience`);
  } else {
    parts.push("Candidate's experience level is not specified");
  }

  if (skills.length > 0) {
    const topSkills = skills.slice(0, 4).map(s => s.charAt(0).toUpperCase() + s.slice(1));
    parts.push(`with strong skills in ${topSkills.join(", ")}`);
  }

  if (education.length > 0) {
    parts.push(`holding a ${education[0]} background`);
  }

  if (certifications.length > 0) {
    parts.push(`and certified in ${certifications[0]}`);
  }

  return parts.join(" ") + ".";
}

// ──────────────────────────────────────────────
//  Career path suggestion engine
// ──────────────────────────────────────────────
function suggestCareerPaths(candidateSkills) {
  const suggestions = [];
  for (const path of CAREER_PATHS) {
    const matchCount = path.skills.filter(s => candidateSkills.includes(s)).length;
    if (matchCount >= 2) {
      suggestions.push({
        matchedOn: path.skills.filter(s => candidateSkills.includes(s)),
        roles: path.roles,
        strength: Math.round((matchCount / path.skills.length) * 100),
      });
    }
  }
  suggestions.sort((a, b) => b.strength - a.strength);
  return suggestions.slice(0, 5);
}

// ──────────────────────────────────────────────
//  Resume improvement suggestions
// ──────────────────────────────────────────────
function getResumeSuggestions(resumeText, skills, education, certifications, projects) {
  const suggestions = [];
  const text = resumeText.toLowerCase();

  if (projects.length === 0 && !text.includes("project")) {
    suggestions.push({ type: "content", message: "Add project descriptions to showcase hands-on experience." });
  }
  if (!text.includes("github") && !text.includes("gitlab") && !text.includes("portfolio")) {
    suggestions.push({ type: "links", message: "Include GitHub/GitLab profile links or a portfolio URL." });
  }
  if (certifications.length === 0) {
    suggestions.push({ type: "certification", message: "Add relevant certifications to strengthen your profile." });
  }
  if (education.length === 0) {
    suggestions.push({ type: "education", message: "Include your educational qualifications clearly." });
  }
  if (skills.length < 5) {
    suggestions.push({ type: "skills", message: "List more technical skills — aim for at least 6-8 key skills." });
  }
  if (!text.includes("lead") && !text.includes("managed") && !text.includes("mentor")) {
    suggestions.push({ type: "leadership", message: "Highlight leadership or mentoring experience if applicable." });
  }
  if (resumeText.length < 300) {
    suggestions.push({ type: "length", message: "Your resume seems brief. Expand on experience and achievements." });
  }
  if (!text.includes("quantif") && !text.includes("%") && !/\d+\s*(users|clients|projects|team)/i.test(text)) {
    suggestions.push({ type: "metrics", message: "Include quantifiable achievements (e.g., improved performance by 30%)." });
  }
  return suggestions;
}

// ──────────────────────────────────────────────
//  Learning recommendations for skill gaps
// ──────────────────────────────────────────────
function getLearningRecommendations(missingSkillsSet) {
  const recs = [];
  for (const skill of missingSkillsSet) {
    if (LEARNING_RESOURCES[skill]) {
      recs.push({ skill, recommendation: LEARNING_RESOURCES[skill] });
    } else {
      recs.push({ skill, recommendation: `Learn ${skill.charAt(0).toUpperCase() + skill.slice(1)} — search for beginner courses online.` });
    }
  }
  return recs;
}

// ──────────────────────────────────────────────
//  Simulated resume embedding (vector similarity)
// ──────────────────────────────────────────────
function simulateEmbedding(skills) {
  // Create a simple simulated embedding vector based on skill presence
  const allSkills = [...new Set(jobs.flatMap(j => j.requiredSkills))].sort();
  const vector = allSkills.map(s => skills.includes(s) ? 1 : 0);
  return { dimensions: allSkills.length, vector, labels: allSkills };
}

// ──────────────────────────────────────────────
//  AI Confidence scoring
// ──────────────────────────────────────────────
function computeConfidence(score, matchedCount, totalRequired, experienceYears, education) {
  let confidence = score;

  // Boost confidence if experience and education exist
  if (experienceYears && experienceYears >= 2) confidence += 5;
  if (education.length > 0) confidence += 5;

  // Penalise if very few skills matched
  if (matchedCount <= 1) confidence -= 15;

  confidence = Math.max(0, Math.min(100, confidence));

  let level;
  if (confidence >= 70) level = "High";
  else if (confidence >= 45) level = "Medium";
  else level = "Low";

  return { value: confidence, level };
}

// ──────────────────────────────────────────────
//  Detailed explanation panel builder
// ──────────────────────────────────────────────
function buildDetailedExplanation(rec, experienceYears, education) {
  const skillMatch = rec.matchedSkills.length > 0
    ? `Skills Match: ${rec.matchedSkills.map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(", ")}`
    : "Skills Match: None";

  let expMatch = "Experience Match: Unknown";
  if (experienceYears !== null) {
    const jobLevel = rec.job.experienceLevel.toLowerCase();
    if ((jobLevel.includes("junior") && experienceYears <= 3) ||
        (jobLevel.includes("mid") && experienceYears >= 2 && experienceYears <= 6) ||
        (jobLevel.includes("senior") && experienceYears >= 4)) {
      expMatch = "Experience Match: Yes";
    } else {
      expMatch = "Experience Match: Partial";
    }
  }

  const eduMatch = education.length > 0 ? "Education Match: Partial" : "Education Match: Unknown";

  let overallFit;
  if (rec.score >= 70) overallFit = "Overall Fit: Strong";
  else if (rec.score >= 40) overallFit = "Overall Fit: Moderate";
  else overallFit = "Overall Fit: Weak";

  return { skillMatch, expMatch, eduMatch, overallFit };
}

// ──────────────────────────────────────────────
//  Job matching algorithm
// ──────────────────────────────────────────────
function matchJobs(candidateSkills, filters) {
  let filteredJobs = [...jobs];

  // Apply filters if provided
  if (filters) {
    if (filters.location) {
      filteredJobs = filteredJobs.filter(j =>
        j.location.toLowerCase().includes(filters.location.toLowerCase())
      );
    }
    if (filters.experienceLevel) {
      filteredJobs = filteredJobs.filter(j =>
        j.experienceLevel.toLowerCase().includes(filters.experienceLevel.toLowerCase())
      );
    }
    if (filters.jobType) {
      filteredJobs = filteredJobs.filter(j =>
        j.jobType.toLowerCase() === filters.jobType.toLowerCase()
      );
    }
    if (filters.remote) {
      filteredJobs = filteredJobs.filter(j =>
        j.remote.toLowerCase() === filters.remote.toLowerCase()
      );
    }
  }

  return filteredJobs.map((job) => {
    const matched = [];
    const missing = [];

    for (const required of job.requiredSkills) {
      if (candidateSkills.includes(required)) matched.push(required);
      else missing.push(required);
    }

    const score = job.requiredSkills.length > 0
      ? matched.length / job.requiredSkills.length
      : 0;

    let explanation;
    if (matched.length === 0) {
      explanation = "Your profile does not yet match the required skills for this role.";
    } else {
      explanation = `Recommended because your ${matched
        .map(s => s.charAt(0).toUpperCase() + s.slice(1))
        .join(" and ")} experience matches the job requirements.`;
    }

    return {
      job: {
        id: job.id,
        title: job.title,
        company: job.company,
        location: job.location,
        experienceLevel: job.experienceLevel,
        jobType: job.jobType,
        remote: job.remote,
        description: job.description,
        salary: job.salary,
        requiredSkills: job.requiredSkills,
      },
      score: Math.round(score * 100),
      matchedSkills: matched,
      missingSkills: missing,
      explanation,
    };
  });
}

// ──────────────────────────────────────────────
//  API: Main match-jobs endpoint
// ──────────────────────────────────────────────
app.post("/match-jobs", async (req, res) => {
  const { resume_text, filters } = req.body;

  if (!resume_text || typeof resume_text !== "string" || resume_text.trim().length === 0) {
    return res.status(400).json({ error: "resume_text is required." });
  }

  try {
    // Step 1 – Parse resume with Gemini AI (FREE)
    const skills = await extractSkillsWithAI(resume_text);
    const education = extractEducation(resume_text);
    const experience = extractExperience(resume_text);
    const certifications = extractCertifications(resume_text);
    const projects = extractProjects(resume_text);
    const profileSummary = generateProfileSummary(skills, education, experience, certifications);

    // Step 2 – Match and rank jobs
    const results = matchJobs(skills, filters);
    results.sort((a, b) => b.score - a.score);
    const top5 = results.slice(0, 5);

    // Step 3 – Collect all missing skills across top recommendations
    const allMissing = new Set();
    top5.forEach(r => r.missingSkills.forEach(s => allMissing.add(s)));

    // Step 4 – AI confidence + detailed explanation for each recommendation
    top5.forEach(rec => {
      rec.confidence = computeConfidence(rec.score, rec.matchedSkills.length, rec.job.requiredSkills.length, experience, education);
      rec.detailedExplanation = buildDetailedExplanation(rec, experience, education);
    });

    // Step 5 – Career paths
    const careerPaths = suggestCareerPaths(skills);

    // Step 6 – Resume improvement suggestions
    const resumeSuggestions = getResumeSuggestions(resume_text, skills, education, certifications, projects);

    // Step 7 – Learning recommendations
    const learningRecs = getLearningRecommendations(allMissing);

    // Step 8 – Simulated embedding
    const embedding = simulateEmbedding(skills);

    res.json({
      extractedProfile: {
        skills,
        education,
        experienceYears: experience,
        certifications,
        projects,
        summary: profileSummary,
      },
      recommendations: top5,
      allResults: results,
      careerPaths,
      resumeSuggestions,
      learningRecommendations: learningRecs,
      embedding,
      jobMarketInsights: JOB_MARKET_INSIGHTS,
    });
  } catch (error) {
    console.error('Error processing resume:', error);
    res.status(500).json({ error: "Failed to process resume. Please try again." });
  }
});

// ──────────────────────────────────────────────
//  API: Chat assistant endpoint
// ──────────────────────────────────────────────
app.post("/chat", (req, res) => {
  const { message, resume_text } = req.body;
  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "message is required." });
  }

  const msg = message.toLowerCase();
  let reply = "";

  if (msg.includes("what jobs") || msg.includes("match my skills") || msg.includes("recommend")) {
    if (resume_text) {
      const skills = extractSkills(resume_text);
      if (skills.length > 0) {
        const results = matchJobs(skills);
        results.sort((a, b) => b.score - a.score);
        const top3 = results.slice(0, 3);
        reply = `Based on your skills (${skills.map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(", ")}), here are your top matches:\n`;
        top3.forEach((r, i) => {
          reply += `${i + 1}. ${r.job.title} at ${r.job.company} — ${r.score}% match\n`;
        });
      } else {
        reply = "I couldn't detect specific skills from your resume. Try pasting more details about your technical experience.";
      }
    } else {
      reply = "Please paste your resume first so I can analyze your skills and find matching jobs.";
    }
  } else if (msg.includes("career") || msg.includes("path") || msg.includes("role")) {
    if (resume_text) {
      const skills = extractSkills(resume_text);
      const paths = suggestCareerPaths(skills);
      if (paths.length > 0) {
        reply = "Based on your skill set, here are suggested career paths:\n";
        paths.forEach(p => { reply += `• ${p.roles.join(", ")} (${p.strength}% match)\n`; });
      } else {
        reply = "I need more skills detected to suggest career paths. Try expanding your resume details.";
      }
    } else {
      reply = "Please paste your resume first so I can suggest career paths.";
    }
  } else if (msg.includes("skill gap") || msg.includes("missing") || msg.includes("improve")) {
    if (resume_text) {
      const skills = extractSkills(resume_text);
      const results = matchJobs(skills);
      results.sort((a, b) => b.score - a.score);
      const missing = new Set();
      results.slice(0, 3).forEach(r => r.missingSkills.forEach(s => missing.add(s)));
      if (missing.size > 0) {
        reply = "To improve your job prospects, consider learning:\n";
        [...missing].slice(0, 6).forEach(s => {
          reply += `• ${s.charAt(0).toUpperCase() + s.slice(1)}`;
          if (LEARNING_RESOURCES[s]) reply += ` — ${LEARNING_RESOURCES[s]}`;
          reply += "\n";
        });
      } else {
        reply = "Great news! You already have strong coverage of in-demand skills.";
      }
    } else {
      reply = "Paste your resume first so I can identify skill gaps.";
    }
  } else if (msg.includes("market") || msg.includes("trend") || msg.includes("demand")) {
    reply = "Current job market trends:\n";
    reply += "Top in-demand skills: " + JOB_MARKET_INSIGHTS.topSkills.slice(0, 5).map(s => s.skill).join(", ") + "\n";
    reply += "Most popular roles: " + JOB_MARKET_INSIGHTS.popularRoles.slice(0, 3).map(r => r.role).join(", ") + "\n";
  } else if (msg.includes("hello") || msg.includes("hi") || msg.includes("hey")) {
    reply = "Hello! I'm the JSO JobMatch AI Assistant. I can help you with:\n• Finding matching jobs\n• Career path suggestions\n• Skill gap analysis\n• Market trends\nPaste your resume and ask away!";
  } else {
    reply = "I can help you with:\n• \"What jobs match my skills?\"\n• \"Suggest career paths\"\n• \"What are my skill gaps?\"\n• \"Show market trends\"\nTry asking one of these!";
  }

  res.json({ reply });
});

// ──────────────────────────────────────────────
//  API: Job market insights
// ──────────────────────────────────────────────
app.get("/market-insights", (_req, res) => {
  res.json(JOB_MARKET_INSIGHTS);
});

// Serve frontend for root path
app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "..", "frontend", "index.html"));
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 JSO JobMatch Intelligence Agent running at http://localhost:${PORT}`);
});