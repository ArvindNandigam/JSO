const { GoogleGenerativeAI } = require("@google/generative-ai");

// Gemini Configuration
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Skill dictionary (simplified for chat)
const SKILL_ALIASES = {
  python: "python", java: "java", javascript: "javascript", js: "javascript",
  typescript: "typescript", react: "react", "node.js": "node.js",
  "machine learning": "machine learning", ml: "machine learning",
  aws: "aws", sql: "sql", docker: "docker", kubernetes: "kubernetes"
};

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

function matchJobs(candidateSkills) {
  // Mock job data for chat
  const mockJobs = [
    {
      title: "Full Stack Developer",
      company: "TechCorp",
      score: 85,
      matchedSkills: candidateSkills.filter(s => ["javascript", "react", "node.js"].includes(s))
    },
    {
      title: "Data Scientist",
      company: "DataTech",
      score: 75,
      matchedSkills: candidateSkills.filter(s => ["python", "machine learning"].includes(s))
    }
  ];

  return mockJobs.map(job => ({
    ...job,
    score: Math.round(job.matchedSkills.length > 0 ? (job.matchedSkills.length / 3) * 100 : 0)
  }));
}

module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { message, resume_text } = req.body;

  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "message is required." });
  }

  const msg = message.toLowerCase();
  let reply = "";

  if (msg.includes("what jobs") || msg.includes("match my skills") || msg.includes("recommend")) {
    if (resume_text) {
      const skills = extractSkillsBasic(resume_text);
      if (skills.length > 0) {
        const results = matchJobs(skills);
        results.sort((a, b) => b.score - a.score);
        const top3 = results.slice(0, 3);
        reply = `Based on your skills (${skills.map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(", ")}), here are your top matches:\n`;
        top3.forEach((r, i) => {
          reply += `${i + 1}. ${r.title} at ${r.company} — ${r.score}% match\n`;
        });
      } else {
        reply = "I couldn't detect specific skills from your resume. Try pasting more details about your technical experience.";
      }
    } else {
      reply = "Please paste your resume first so I can analyze your skills and find matching jobs.";
    }
  } else if (msg.includes("hello") || msg.includes("hi") || msg.includes("hey")) {
    reply = "Hello! I'm the JSO JobMatch AI Assistant. I can help you with:\n• Finding matching jobs\n• Career path suggestions\n• Skill gap analysis\n• Market trends\nPaste your resume and ask away!";
  } else {
    reply = "I can help you with:\n• \"What jobs match my skills?\"\n• \"Suggest career paths\"\n• \"What are my skill gaps?\"\n• \"Show market trends\"\nTry asking one of these!";
  }

  res.json({ reply });
};
