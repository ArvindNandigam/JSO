const path = require("path");
const fs = require("fs");
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Load job dataset
const jobsPath = path.join(__dirname, "..", "..", "data", "jobs.json");
const jobs = JSON.parse(fs.readFileSync(jobsPath, "utf-8"));

// Gemini AI Configuration
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

// ──────────────────────────────────────────────
//  Skill dictionary
// ──────────────────────────────────────────────
const SKILL_ALIASES = {
  python: "python", java: "java", javascript: "javascript", js: "javascript",
  typescript: "typescript", ts: "typescript", solidity: "solidity",
  "c++": "c++", "c#": "c#", ruby: "ruby", go: "go", golang: "go",
  rust: "rust", php: "php", swift: "swift", kotlin: "kotlin", r: "r",
  html: "html", html5: "html", css: "css", css3: "css",
  react: "react", "react.js": "react", reactjs: "react",
  "react native": "react native", angular: "angular", "vue.js": "vue.js", vue: "vue.js",
  "node.js": "node.js", nodejs: "node.js", node: "node.js", express: "node.js",
  django: "django", flask: "flask", "spring boot": "spring boot", springboot: "spring boot",
  "machine learning": "machine learning", ml: "machine learning",
  "deep learning": "deep learning", dl: "deep learning",
  tensorflow: "tensorflow", tf: "tensorflow", pytorch: "pytorch",
  nlp: "nlp", "natural language processing": "nlp",
  "computer vision": "computer vision",
  sql: "sql", mysql: "sql", postgresql: "sql", postgres: "sql",
  mongodb: "mongodb", mongo: "mongodb", redis: "redis", firebase: "firebase",
  aws: "aws", "amazon web services": "aws", azure: "azure", gcp: "gcp",
  "google cloud": "gcp", docker: "docker", kubernetes: "kubernetes", k8s: "kubernetes",
  terraform: "terraform", jenkins: "jenkins", "ci/cd": "jenkins",
  linux: "linux", ubuntu: "linux",
  git: "git", github: "git", gitlab: "git", jira: "jira",
  selenium: "selenium", figma: "figma", tableau: "tableau", "power bi": "tableau",
  excel: "excel",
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
//  Certifications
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
//  Career path mapping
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
//  Learning resources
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
//  Job market insights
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

    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error("No JSON found in response");
    }

    const aiSkills = JSON.parse(jsonMatch[0]);

    if (!Array.isArray(aiSkills) || aiSkills.length === 0) {
      return extractSkills(resumeText);
    }

    const normalizedSkills = aiSkills.map((skill) => {
      const lowerSkill = skill.toLowerCase();
      return SKILL_ALIASES[lowerSkill] || skill;
    });

    return [...new Set(normalizedSkills)];
  } catch (error) {
    console.log("Gemini skill extraction failed, using fallback:", error.message);
    return extractSkills(resumeText);
  }
}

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

function extractCertifications(resumeText) {
  const found = [];
  for (const cert of CERTIFICATIONS) {
    if (resumeText.toLowerCase().includes(cert.toLowerCase())) found.push(cert);
  }
  return found;
}

function extractProjects(resumeText) {
  const projects = [];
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

function generateProfileSummary(skills, education, experienceYears, certifications) {
  const parts = [];
  if (experienceYears) {
    parts.push(`Candidate has ${experienceYears} year${experienceYears > 1 ? "s" : ""} of professional experience`);
  } else {
    parts.push("Candidate's experience level is not specified");
  }
  if (skills.length > 0) {
    const topSkills = skills.slice(0, 4).map((s) => s.charAt(0).toUpperCase() + s.slice(1));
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
  for (const p of CAREER_PATHS) {
    const matchCount = p.skills.filter((s) => candidateSkills.includes(s)).length;
    if (matchCount >= 2) {
      suggestions.push({
        matchedOn: p.skills.filter((s) => candidateSkills.includes(s)),
        roles: p.roles,
        strength: Math.round((matchCount / p.skills.length) * 100),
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
//  Learning recommendations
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
//  Simulated resume embedding
// ──────────────────────────────────────────────
function simulateEmbedding(skills) {
  const allSkills = [...new Set(jobs.flatMap((j) => j.requiredSkills))].sort();
  const vector = allSkills.map((s) => (skills.includes(s) ? 1 : 0));
  return { dimensions: allSkills.length, vector, labels: allSkills };
}

// ──────────────────────────────────────────────
//  AI Confidence scoring
// ──────────────────────────────────────────────
function computeConfidence(score, matchedCount, totalRequired, experienceYears, education) {
  let confidence = score;
  if (experienceYears && experienceYears >= 2) confidence += 5;
  if (education.length > 0) confidence += 5;
  if (matchedCount <= 1) confidence -= 15;
  confidence = Math.max(0, Math.min(100, confidence));

  let level;
  if (confidence >= 70) level = "High";
  else if (confidence >= 45) level = "Medium";
  else level = "Low";

  return { value: confidence, level };
}

// ──────────────────────────────────────────────
//  Detailed explanation builder
// ──────────────────────────────────────────────
function buildDetailedExplanation(rec, experienceYears, education) {
  const skillMatch =
    rec.matchedSkills.length > 0
      ? `Skills Match: ${rec.matchedSkills.map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join(", ")}`
      : "Skills Match: None";

  let expMatch = "Experience Match: Unknown";
  if (experienceYears !== null) {
    const jobLevel = rec.job.experienceLevel.toLowerCase();
    if (
      (jobLevel.includes("junior") && experienceYears <= 3) ||
      (jobLevel.includes("mid") && experienceYears >= 2 && experienceYears <= 6) ||
      (jobLevel.includes("senior") && experienceYears >= 4)
    ) {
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

  if (filters) {
    if (filters.location) {
      filteredJobs = filteredJobs.filter((j) => j.location.toLowerCase().includes(filters.location.toLowerCase()));
    }
    if (filters.experienceLevel) {
      filteredJobs = filteredJobs.filter((j) => j.experienceLevel.toLowerCase().includes(filters.experienceLevel.toLowerCase()));
    }
    if (filters.jobType) {
      filteredJobs = filteredJobs.filter((j) => j.jobType.toLowerCase() === filters.jobType.toLowerCase());
    }
    if (filters.remote) {
      filteredJobs = filteredJobs.filter((j) => j.remote.toLowerCase() === filters.remote.toLowerCase());
    }
  }

  return filteredJobs.map((job) => {
    const matched = [];
    const missing = [];

    for (const required of job.requiredSkills) {
      if (candidateSkills.includes(required)) matched.push(required);
      else missing.push(required);
    }

    const score = job.requiredSkills.length > 0 ? matched.length / job.requiredSkills.length : 0;

    let explanation;
    if (matched.length === 0) {
      explanation = "Your profile does not yet match the required skills for this role.";
    } else {
      explanation = `Recommended because your ${matched
        .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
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
//  CORS helper
// ──────────────────────────────────────────────
function setCorsHeaders(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

module.exports = {
  jobs,
  SKILL_ALIASES,
  CERTIFICATIONS,
  CAREER_PATHS,
  LEARNING_RESOURCES,
  JOB_MARKET_INSIGHTS,
  extractSkills,
  extractSkillsWithAI,
  extractEducation,
  extractExperience,
  extractCertifications,
  extractProjects,
  generateProfileSummary,
  suggestCareerPaths,
  getResumeSuggestions,
  getLearningRecommendations,
  simulateEmbedding,
  computeConfidence,
  buildDetailedExplanation,
  matchJobs,
  setCorsHeaders,
};
