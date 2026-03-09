const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();

// Load job dataset
const jobsPath = path.join(__dirname, "..", "data", "jobs.json");
const jobs = JSON.parse(fs.readFileSync(jobsPath, "utf-8"));

// Gemini Configuration
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

// Skill dictionary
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
  "rest api": "rest api", "restful api": "rest api", "api testing": "api testing",
  agile: "agile", scrum: "agile",
  "product management": "product management", communication: "communication",
  research: "research", mathematics: "mathematics", math: "mathematics",
  blockchain: "blockchain", ethereum: "ethereum", web3: "web3", "web3.js": "web3",
};

// AI-powered skill extraction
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
      throw new Error('No JSON found in response');
    }
    
    const aiSkills = JSON.parse(jsonMatch[0]);
    
    if (!Array.isArray(aiSkills) || aiSkills.length === 0) {
      return extractSkillsBasic(resumeText);
    }
    
    const normalizedSkills = aiSkills.map(skill => {
      const lowerSkill = skill.toLowerCase();
      return SKILL_ALIASES[lowerSkill] || skill;
    });
    
    return [...new Set(normalizedSkills)];
  } catch (error) {
    console.log('Gemini skill extraction failed, using fallback:', error.message);
    return extractSkillsBasic(resumeText);
  }
}

function extractSkillsBasic(resumeText) {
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

// Other helper functions (simplified for Vercel)
function extractEducation(resumeText) {
  const keywords = ["B.Tech", "M.Tech", "B.E.", "M.E.", "B.Sc", "M.Sc", "MBA", "BCA", "MCA", "PhD", "Bachelor", "Master", "Computer Science", "Information Technology"];
  const found = [];
  for (const kw of keywords) {
    if (resumeText.toLowerCase().includes(kw.toLowerCase())) found.push(kw);
  }
  return found;
}

function extractExperience(resumeText) {
  const patterns = [/(\d+)\+?\s*years?\s*(?:of\s*)?experience/i, /experience\s*[:\-]?\s*(\d+)\+?\s*years?/i, /(\d+)\+?\s*yrs/i];
  for (const p of patterns) {
    const m = resumeText.match(p);
    if (m) return parseInt(m[1], 10);
  }
  return null;
}

function matchJobs(candidateSkills) {
  return jobs.map((job) => {
    const matched = [];
    const missing = [];

    for (const required of job.requiredSkills) {
      if (candidateSkills.includes(required)) matched.push(required);
      else missing.push(required);
    }

    const score = job.requiredSkills.length > 0 ? matched.length / job.requiredSkills.length : 0;
    const explanation = matched.length === 0 
      ? "Your profile does not yet match the required skills for this role."
      : `Recommended because your ${matched.map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(" and ")} experience matches the job requirements.`;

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

module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { resume_text } = req.body;

  if (!resume_text || typeof resume_text !== "string" || resume_text.trim().length === 0) {
    return res.status(400).json({ error: "resume_text is required." });
  }

  try {
    const skills = await extractSkillsWithAI(resume_text);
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
};
