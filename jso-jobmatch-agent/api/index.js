const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());

// Load job data
let jobs;
try {
  const jobsPath = path.join(__dirname, "..", "data", "jobs.json");
  if (fs.existsSync(jobsPath)) {
    jobs = JSON.parse(fs.readFileSync(jobsPath, "utf-8"));
  } else {
    // Fallback mock data
    jobs = [
      {
        id: 1,
        title: "Full Stack Developer",
        company: "TechCorp",
        location: "Bangalore",
        experienceLevel: "Mid",
        jobType: "Full-time",
        remote: "Remote",
        description: "Looking for experienced full stack developer",
        requiredSkills: ["javascript", "react", "node.js", "sql"],
        salary: "15-25 LPA"
      },
      {
        id: 2,
        title: "Data Scientist",
        company: "DataTech",
        location: "Hyderabad",
        experienceLevel: "Senior",
        jobType: "Full-time",
        remote: "Hybrid",
        description: "Senior data scientist role with ML experience",
        requiredSkills: ["python", "machine learning", "sql", "statistics"],
        salary: "20-35 LPA"
      },
      {
        id: 3,
        title: "DevOps Engineer",
        company: "CloudOps",
        location: "Pune",
        experienceLevel: "Mid",
        jobType: "Full-time",
        remote: "Remote",
        description: "DevOps engineer with cloud and containerization experience",
        requiredSkills: ["aws", "docker", "kubernetes", "linux"],
        salary: "18-30 LPA"
      },
      {
        id: 4,
        title: "Frontend Developer",
        company: "WebTech",
        location: "Mumbai",
        experienceLevel: "Junior",
        jobType: "Full-time",
        remote: "Remote",
        description: "Frontend developer with React experience",
        requiredSkills: ["javascript", "react", "html", "css"],
        salary: "8-15 LPA"
      },
      {
        id: 5,
        title: "Backend Developer",
        company: "ServerTech",
        location: "Chennai",
        experienceLevel: "Mid",
        jobType: "Full-time",
        remote: "Hybrid",
        description: "Backend developer with Node.js experience",
        requiredSkills: ["node.js", "javascript", "sql", "aws"],
        salary: "12-20 LPA"
      }
    ];
  }
} catch (error) {
  console.log('Error loading jobs data, using fallback:', error);
  jobs = [];
}

// Skill dictionary
const SKILL_ALIASES = {
  python: "python", java: "java", javascript: "javascript", js: "javascript",
  typescript: "typescript", ts: "typescript", solidity: "solidity",
  "c++": "c++", "c#": "c#", ruby: "ruby", go: "go", golang: "go",
  rust: "rust", php: "php", swift: "swift", kotlin: "kotlin", r: "r",
  html: "html", html5: "html", css: "css", css3: "css",
  react: "react", "react.js": "react", reactjs: "react",
  "react native": "react native", angular: "angular", vue.js: "vue.js", vue: "vue.js",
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
  "rest api": "rest api", "restful api": "rest api", "api testing": "api testing",
  agile: "agile", scrum: "agile",
  "product management": "product management", communication: "communication",
  research: "research", mathematics: "mathematics", math: "mathematics",
  blockchain: "blockchain", ethereum: "ethereum", web3: "web3", "web3.js": "web3"
};

// Skill extraction function
function extractSkills(resumeText) {
  const text = resumeText.toLowerCase();
  const found = new Set();
  const sortedAliases = Object.keys(SKILL_ALIASES).sort((a, b) => b.length - a.length);

  for (const alias of sortedAliases) {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp("\\b" + escaped + "\\b", "i");
    if (regex.test(text)) {
      found.add(SKILL_ALIASES[alias]);
    }
  }
  return Array.from(found);
}

// Education extraction
function extractEducation(resumeText) {
  const education = [];
  const patterns = [
    /b\.?[a-z]+[\s\-]?[a-z]*\s*in\s*[a-z\s]+/gi,
    /bachelor[a-z\s]*in\s*[a-z\s]+/gi,
    /master[a-z\s]*in\s*[a-z\s]+/gi,
    /phd\s*[a-z\s]*in\s*[a-z\s]+/gi,
    /b\.tech\s*[a-z\s]*in\s*[a-z\s]+/gi,
    /m\.tech\s*[a-z\s]*in\s*[a-z\s]+/gi
  ];

  patterns.forEach(pattern => {
    const matches = resumeText.match(pattern);
    if (matches) {
      education.push(...matches.map(m => m.replace(/\s+/g, ' ').trim()));
    }
  });

  return [...new Set(education)].slice(0, 3);
}

// Experience extraction
function extractExperience(resumeText) {
  const patterns = [
    /(\d+)\+?\s*years?/gi,
    /(\d+)\s*-\s*(\d+)\s*years?/gi,
    /experience[:\s]*(\d+)\s*years?/gi
  ];

  for (const pattern of patterns) {
    const match = resumeText.match(pattern);
    if (match) {
      const years = parseInt(match[0].match(/\d+/)[0]);
      if (years > 0 && years < 50) return years;
    }
  }

  return null;
}

// Job matching function
function matchJobs(skills) {
  return jobs.map(job => {
    const matchedSkills = skills.filter(skill => 
      job.requiredSkills.includes(skill.toLowerCase())
    );
    const missingSkills = job.requiredSkills.filter(skill => 
      !skills.includes(skill.toLowerCase())
    );
    
    const score = job.requiredSkills.length > 0 
      ? Math.round((matchedSkills.length / job.requiredSkills.length) * 100)
      : 0;

    return {
      job,
      score,
      matchedSkills,
      missingSkills,
      explanation: "Matched " + matchedSkills.length + " of " + job.requiredSkills.length + " required skills: " + matchedSkills.join(', ')
    };
  });
}

// Main API endpoints
app.post("/api/match-jobs", (req, res) => {
  const { resume_text } = req.body;

  if (!resume_text || typeof resume_text !== "string" || resume_text.trim().length === 0) {
    return res.status(400).json({ error: "resume_text is required." });
  }

  try {
    const skills = extractSkills(resume_text);
    const education = extractEducation(resume_text);
    const experience = extractExperience(resume_text);
    
    const results = matchJobs(skills);
    results.sort((a, b) => b.score - a.score);
    const top5 = results.slice(0, 5);

    res.json({
      extractedProfile: {
        skills,
        education,
        experienceYears: experience,
      },
      recommendations: top5,
      allResults: results,
    });
  } catch (error) {
    console.error('Error processing resume:', error);
    res.status(500).json({ error: "Failed to process resume. Please try again." });
  }
});

// Chat endpoint
app.post("/api/chat", (req, res) => {
  const { message, resume_text } = req.body;

  if (!message) {
    return res.status(400).json({ error: "message is required." });
  }

  try {
    // Simple chat responses
    const lowerMessage = message.toLowerCase();
    let reply = "I'm here to help with your career! ";

    if (lowerMessage.includes("hello") || lowerMessage.includes("hi")) {
      reply = "Hello! I'm your AI Career Assistant. I can help you analyze your resume, find job opportunities, and provide career guidance. How can I help you today?";
    } else if (lowerMessage.includes("python")) {
      reply = "Python is in high demand! It's great for data science, AI, and backend development. Average salary: 15-25 LPA for experienced developers.";
    } else if (lowerMessage.includes("javascript")) {
      reply = "JavaScript is essential for web development! Combined with React/Node.js, you can command 12-20 LPA.";
    } else if (lowerMessage.includes("aws")) {
      reply = "AWS skills are gold in the market! Cloud architects earn 18-35 LPA with good experience.";
    } else if (lowerMessage.includes("remote")) {
      reply = "Remote opportunities are abundant! Python, JavaScript, and Cloud Computing skills have the highest remote job availability.";
    } else if (lowerMessage.includes("salary")) {
      reply = "Salary ranges vary: Junior (1-3 yrs): 6-14 LPA, Mid (3-5 yrs): 14-30 LPA, Senior (5+ yrs): 25-50+ LPA.";
    } else if (resume_text && resume_text.length > 200) {
      reply = "I can see you've shared your resume. Let me analyze it for you and provide personalized job recommendations!";
    } else {
      reply = "I can help you with resume analysis, job matching, career advice, and skill recommendations. Could you tell me more about your experience or paste your resume?";
    }

    res.json({ reply });
  } catch (error) {
    console.error('Error processing chat:', error);
    res.status(500).json({ error: "Failed to process chat. Please try again." });
  }
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ 
    status: "OK", 
    timestamp: new Date().toISOString(),
    jobsCount: jobs.length,
    version: "1.0.0"
  });
});

// Export for Vercel serverless
module.exports = app;
