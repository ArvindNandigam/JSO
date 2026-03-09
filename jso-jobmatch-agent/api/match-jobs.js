const {
  setCorsHeaders,
  extractSkillsWithAI,
  extractEducation,
  extractExperience,
  extractCertifications,
  extractProjects,
  generateProfileSummary,
  matchJobs,
  suggestCareerPaths,
  getResumeSuggestions,
  getLearningRecommendations,
  simulateEmbedding,
  computeConfidence,
  buildDetailedExplanation,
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

  const { resume_text, filters } = req.body;

  if (!resume_text || typeof resume_text !== "string" || resume_text.trim().length === 0) {
    return res.status(400).json({ error: "resume_text is required." });
  }

  try {
    // Step 1 – Parse resume with Gemini AI (falls back to keyword matching)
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
    top5.forEach((r) => r.missingSkills.forEach((s) => allMissing.add(s)));

    // Step 4 – AI confidence + detailed explanation for each recommendation
    top5.forEach((rec) => {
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
    console.error("Error processing resume:", error);
    res.status(500).json({ error: "Failed to process resume. Please try again." });
  }
};
