const {
  setCorsHeaders,
  extractSkills,
  matchJobs,
  suggestCareerPaths,
  getLearningRecommendations,
  LEARNING_RESOURCES,
  JOB_MARKET_INSIGHTS,
} = require("./_lib/utils");

module.exports = async (req, res) => {
  setCorsHeaders(res);

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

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
        reply = `Based on your skills (${skills.map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join(", ")}), here are your top matches:\n`;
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
        paths.forEach((p) => {
          reply += `• ${p.roles.join(", ")} (${p.strength}% match)\n`;
        });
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
      results.slice(0, 3).forEach((r) => r.missingSkills.forEach((s) => missing.add(s)));
      if (missing.size > 0) {
        reply = "To improve your job prospects, consider learning:\n";
        [...missing].slice(0, 6).forEach((s) => {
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
    reply += "Top in-demand skills: " + JOB_MARKET_INSIGHTS.topSkills.slice(0, 5).map((s) => s.skill).join(", ") + "\n";
    reply += "Most popular roles: " + JOB_MARKET_INSIGHTS.popularRoles.slice(0, 3).map((r) => r.role).join(", ") + "\n";
  } else if (msg.includes("hello") || msg.includes("hi") || msg.includes("hey")) {
    reply = "Hello! I'm the JSO JobMatch AI Assistant. I can help you with:\n• Finding matching jobs\n• Career path suggestions\n• Skill gap analysis\n• Market trends\nPaste your resume and ask away!";
  } else {
    reply = "I can help you with:\n• \"What jobs match my skills?\"\n• \"Suggest career paths\"\n• \"What are my skill gaps?\"\n• \"Show market trends\"\nTry asking one of these!";
  }

  res.json({ reply });
};
