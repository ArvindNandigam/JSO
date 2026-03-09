// ════════════════════════════════════════════════════════════
//  JSO JobMatch Intelligence Agent — Frontend Logic
// ════════════════════════════════════════════════════════════

// ── DOM references ──
const resumeInput = document.getElementById("resumeInput");
const analyzeBtn = document.getElementById("analyzeBtn");
const pdfUpload = document.getElementById("pdfUpload");
const loader = document.getElementById("loader");
const dashboard = document.getElementById("dashboard");
const skillsList = document.getElementById("skillsList");
const educationList = document.getElementById("educationList");
const experienceText = document.getElementById("experienceText");
const certsList = document.getElementById("certsList");
const projectsList = document.getElementById("projectsList");
const profileSummary = document.getElementById("profileSummary");
const jobCards = document.getElementById("jobCards");
const gapChart = document.getElementById("gapChart");
const careerPathsEl = document.getElementById("careerPaths");
const learningRecsEl = document.getElementById("learningRecs");
const resumeSuggestionsEl = document.getElementById("resumeSuggestions");
const embeddingViz = document.getElementById("embeddingViz");
const filterSection = document.getElementById("filterSection");

// Agent interface elements
const agentInput = document.getElementById("agentInput");
const agentSendBtn = document.getElementById("agentSendBtn");
const quickAnalyzeBtn = document.getElementById("quickAnalyzeBtn");
const conversationArea = document.getElementById("conversationArea");
const userMessages = document.getElementById("userMessages");

// Tab navigation elements
const tabs = document.querySelectorAll(".tab");
const tabPanels = document.querySelectorAll(".tab-panel");

// Workflow step elements
const wsInput = document.getElementById("ws-input");
const wsExtract = document.getElementById("ws-extract");
const wsEmbed = document.getElementById("ws-embed");
const wsMatch = document.getElementById("ws-match");
const wsRank = document.getElementById("ws-rank");

// Filter elements
const filterLocation = document.getElementById("filterLocation");
const filterExperience = document.getElementById("filterExperience");
const filterJobType = document.getElementById("filterJobType");
const filterRemote = document.getElementById("filterRemote");
const applyFilters = document.getElementById("applyFilters");

// Application tracking
const trackApplied = document.getElementById("trackApplied");
const trackInterview = document.getElementById("trackInterview");
const trackOffer = document.getElementById("trackOffer");

// Chat elements
const chatToggle = document.getElementById("chatToggle");
const chatPanel = document.getElementById("chatPanel");
const chatClose = document.getElementById("chatClose");
const chatMessages = document.getElementById("chatMessages");
const chatInput = document.getElementById("chatInput");
const chatSend = document.getElementById("chatSend");

// ── Agent Conversation Logic ──
let conversationHistory = [];
let currentResumeText = "";

// Add user message to conversation
function addUserMessage(message) {
  const userDiv = document.createElement("div");
  userDiv.className = "agent-message user";
  userDiv.innerHTML = `
    <div class="agent-avatar">👤</div>
    <div class="agent-bubble">${message}</div>
  `;
  conversationArea.appendChild(userDiv);
  conversationArea.scrollTop = conversationArea.scrollHeight;
}

// Add agent message to conversation
function addAgentMessage(message) {
  const agentDiv = document.createElement("div");
  agentDiv.className = "agent-message";
  agentDiv.innerHTML = `
    <div class="agent-avatar">🤖</div>
    <div class="agent-bubble">${message}</div>
  `;
  conversationArea.appendChild(agentDiv);
  conversationArea.scrollTop = conversationArea.scrollHeight;
}

// Process user input with AI intelligence
async function processAgentInput(userMessage) {
  addUserMessage(userMessage);
  
  // Show typing indicator
  const typingDiv = document.createElement("div");
  typingDiv.className = "agent-message";
  typingDiv.innerHTML = `
    <div class="agent-avatar">🤖</div>
    <div class="agent-bubble">🤔 Thinking...</div>
  `;
  conversationArea.appendChild(typingDiv);
  conversationArea.scrollTop = conversationArea.scrollHeight;

  // Analyze the user's intent and respond accordingly
  const response = await generateAgentResponse(userMessage);
  
  // Remove typing indicator and add response
  typingDiv.remove();
  addAgentMessage(response);
}

// Generate intelligent agent responses
async function generateAgentResponse(userMessage) {
  const message = userMessage.toLowerCase();
  let resumeText = currentResumeText || userMessage;

  // Check if this is a resume paste
  if (message.length > 200 && (message.includes("experience") || message.includes("skills") || message.includes("education"))) {
    currentResumeText = userMessage;
    return await analyzeResumeIntelligently(userMessage);
  }

  // Handle different conversation intents
  if (message.includes("hello") || message.includes("hi") || message.includes("hey")) {
    return "Hello! I'm your AI Career Intelligence Agent. I can help you find the perfect job opportunities based on your skills and experience. Tell me about your background or paste your resume to get started!";
  }

  if (message.includes("python") || message.includes("javascript") || message.includes("react") || message.includes("node")) {
    return await provideSkillSpecificAdvice(message);
  }

  if (message.includes("remote") || message.includes("work from home")) {
    return "Great choice! Remote opportunities are abundant. Based on current market trends, Python, JavaScript, and Cloud Computing skills have the highest remote job availability. Would you like me to analyze your resume for remote-specific opportunities?";
  }

  if (message.includes("salary") || message.includes("pay") || message.includes("lpa")) {
    return "Salary ranges vary by role and experience:\n• Junior (1-3 yrs): 6-14 LPA\n• Mid (3-5 yrs): 14-30 LPA\n• Senior (5+ yrs): 25-50+ LPA\n\nSkills like AI/ML and Cloud Computing typically command 20-30% higher salaries. Want me to analyze your specific profile?";
  }

  if (message.includes("skills") || message.includes("learn") || message.includes("improve")) {
    return "I'd be happy to help you identify skill gaps! Based on current market demand, the most valuable skills are:\n• Python & AI/ML\n• JavaScript & React\n• Cloud Computing (AWS/Azure)\n• DevOps (Docker, K8s)\n\nPaste your resume and I'll provide personalized recommendations!";
  }

  if (message.includes("career") || message.includes("path") || message.includes("role")) {
    return "Let me suggest some career paths! Based on your skills, you could explore:\n• Full Stack Development (if you have both frontend & backend)\n• Data Science (if you have Python & ML)\n• Cloud Architecture (if you have AWS/Azure)\n• DevOps Engineering (if you have Docker/K8s)\n\nTell me about your current skills and I'll provide more specific guidance!";
  }

  // Default intelligent response
  return "I understand you're looking for career guidance! I can help you with:\n• Resume analysis and skill extraction\n• Job matching and recommendations\n• Career path suggestions\n• Learning recommendations\n\nCould you tell me about your experience or paste your resume so I can provide personalized advice?";
}

// Analyze resume with AI intelligence
async function analyzeResumeIntelligently(resumeText) {
  try {
    setWorkflowStep(1);
    await delay(500);
    setWorkflowStep(2);
    await delay(500);
    setWorkflowStep(3);

    const response = await fetch("/api/match-jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resume_text: resumeText }),
    });

    if (!response.ok) throw new Error(`Server error: ${response.status}`);
    const data = await response.json();

    setWorkflowStep(4);
    await delay(300);
    setWorkflowStep(5);

    // Update resume input for traditional mode
    resumeInput.value = resumeText;
    
    // Show results
    displayResults(data);
    showDashboard();

    // Generate intelligent summary
    const skills = data.extractedProfile.skills;
    const experience = data.extractedProfile.experienceYears;
    const topJobs = data.recommendations.slice(0, 3);

    let responseMessage = `🎯 **Analysis Complete!**\n\nI've analyzed your profile and found some great insights:\n\n`;
    responseMessage += `📋 **Skills Detected:** ${skills.length} key skills including ${skills.slice(0, 3).map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(", ")}\n\n`;
    
    if (experience) {
      responseMessage += `💼 **Experience:** ${experience} years\n\n`;
    }

    responseMessage += `🏆 **Top Matches:**\n`;
    topJobs.forEach((job, i) => {
      responseMessage += `${i + 1}. ${job.job.title} at ${job.job.company} (${job.score}% match)\n`;
    });

    responseMessage += `\n💡 **Next Steps:** I can help you with skill gap analysis, career path suggestions, or learning recommendations. What would you like to explore?`;

    return responseMessage;

  } catch (error) {
    setWorkflowStep(0);
    return "❌ I had trouble analyzing your resume. Could you try pasting it again, or use the traditional upload method below? Make sure your text includes clear skill descriptions and experience details.";
  }
}

// Provide skill-specific advice
async function provideSkillSpecificAdvice(message) {
  const skills = [];
  if (message.includes("python")) skills.push("python");
  if (message.includes("javascript") || message.includes("js")) skills.push("javascript");
  if (message.includes("react")) skills.push("react");
  if (message.includes("node")) skills.push("node.js");
  if (message.includes("aws")) skills.push("aws");

  if (skills.length === 0) {
    return "I'd love to help with specific skills! Could you tell me which technologies you're working with? For example: Python, JavaScript, React, AWS, etc.";
  }

  let advice = `🚀 **Great choice focusing on ${skills.map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(" & ")}!**\n\n`;
  
  if (skills.includes("python")) {
    advice += "🐍 Python is in high demand, especially in Data Science and AI. Average salary: 15-25 LPA for experienced developers.\n";
  }
  if (skills.includes("javascript")) {
    advice += "⚡ JavaScript is essential for web development. Combined with React/Node.js, you can command 12-20 LPA.\n";
  }
  if (skills.includes("aws")) {
    advice += "☁️ AWS skills are gold in the market! Cloud architects earn 18-35 LPA with good experience.\n";
  }

  advice += "\n💡 Want me to analyze your full resume to see how these skills fit into job opportunities?";

  return advice;
}

// Event listeners for agent interface
agentSendBtn.addEventListener("click", () => {
  const message = agentInput.value.trim();
  if (message) {
    processAgentInput(message);
    agentInput.value = "";
  }
});

agentInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    agentSendBtn.click();
  }
});

quickAnalyzeBtn.addEventListener("click", () => {
  const message = agentInput.value.trim();
  if (message) {
    processAgentInput(message);
  } else {
    addAgentMessage("📝 Please tell me about your experience or paste your resume first!");
  }
});

// State – store the last API response for reuse
let lastResponse = null;

// ══════════════════════════════════════════════
//  Tab navigation
// ══════════════════════════════════════════════
tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((t) => t.classList.remove("active"));
    tabPanels.forEach((p) => p.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById("panel-" + tab.dataset.tab).classList.add("active");

    // Load market insights when the market tab is first opened
    if (tab.dataset.tab === "market") loadMarketInsights();
  });
});

// ══════════════════════════════════════════════
//  PDF / text file upload handler with PDF.js
// ══════════════════════════════════════════════
pdfUpload.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  
  if (file.type === "application/pdf") {
    // Show loading message
    addAgentMessage("📄 Processing PDF... Extracting text from your resume.");
    
    try {
      const text = await extractTextFromPDF(file);
      
      if (text && text.length > 100) {
        resumeInput.value = text;
        agentInput.value = text;
        addAgentMessage("✅ PDF processed successfully! I've extracted " + text.length + " characters from your resume. Would you like me to analyze it now?");
      } else {
        addAgentMessage("⚠️ I could extract some text, but it might be incomplete. Here's what I found:\n\n" + (text || "No readable text found") + "\n\nFor best results, try copying and pasting the text directly from your PDF.");
      }
    } catch (error) {
      console.error('PDF extraction error:', error);
      addAgentMessage("❌ I had trouble extracting text from your PDF. This can happen with:\n• Scanned PDFs (images instead of text)\n• Password-protected PDFs\n• Complex formatting\n\nTry copying and pasting the text directly for best results.");
    }
    
    // Clear the file input
    e.target.value = '';
    
  } else if (file.type === "text/plain") {
    // For text files
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target.result;
      resumeInput.value = text;
      agentInput.value = text;
      addAgentMessage("📄 Text file uploaded successfully! I can see your resume content. Would you like me to analyze it now?");
    };
    reader.readAsText(file);
  } else {
    addAgentMessage("❌ Unsupported file format. Please upload a PDF or text file (.txt), or simply paste your resume text directly in the chat.");
    e.target.value = '';
  }
});

// PDF.js text extraction function
async function extractTextFromPDF(file) {
  try {
    // Set up PDF.js worker
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    
    // Convert file to array buffer
    const arrayBuffer = await file.arrayBuffer();
    
    // Load PDF document
    const pdf = await pdfjsLib.getDocument({data: arrayBuffer}).promise;
    
    let fullText = '';
    
    // Extract text from each page
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      
      // Combine text items
      const pageText = textContent.items
        .map(item => item.str)
        .join(' ');
      
      fullText += pageText + '\n';
    }
    
    // Clean up the extracted text
    fullText = fullText
      .replace(/\s+/g, ' ')  // Replace multiple spaces with single space
      .replace(/\n\s*\n/g, '\n')  // Replace multiple newlines with single newline
      .trim();
    
    return fullText;
    
  } catch (error) {
    console.error('PDF.js extraction failed:', error);
    throw error;
  }
}

// ══════════════════════════════════════════════
//  Helpers
// ══════════════════════════════════════════════
function cap(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function getScoreClass(score) {
  if (score >= 60) return "score-high";
  if (score >= 35) return "score-mid";
  return "score-low";
}

function getBarColor(score) {
  if (score >= 60) return "#22c55e";
  if (score >= 35) return "#eab308";
  return "#ef4444";
}

function getConfClass(level) {
  return "conf-" + level.toLowerCase();
}

// ══════════════════════════════════════════════
//  Workflow animation
// ══════════════════════════════════════════════
function setWorkflowStep(idx) {
  const steps = [wsInput, wsExtract, wsEmbed, wsMatch, wsRank];
  steps.forEach((el, i) => {
    el.classList.remove("active", "done");
    if (i < idx) el.classList.add("done");
    if (i === idx) el.classList.add("active");
  });
}

// ══════════════════════════════════════════════
//  Render – Extracted Profile
// ══════════════════════════════════════════════
function renderProfile(profile) {
  // Summary
  profileSummary.textContent = profile.summary || "";

  // Skills
  skillsList.innerHTML = "";
  if (profile.skills.length === 0) {
    skillsList.innerHTML = '<span class="tag">No skills detected</span>';
  } else {
    profile.skills.forEach((s) => {
      const t = document.createElement("span");
      t.className = "tag";
      t.textContent = cap(s);
      skillsList.appendChild(t);
    });
  }

  // Education
  educationList.innerHTML = "";
  if (profile.education.length === 0) {
    educationList.innerHTML = '<span class="tag education">Not found</span>';
  } else {
    profile.education.forEach((e) => {
      const t = document.createElement("span");
      t.className = "tag education";
      t.textContent = e;
      educationList.appendChild(t);
    });
  }

  // Experience
  if (profile.experienceYears !== null) {
    experienceText.textContent = `${profile.experienceYears} year${profile.experienceYears !== 1 ? "s" : ""}`;
    experienceText.style.fontSize = "";
  } else {
    experienceText.textContent = "Not specified";
    experienceText.style.fontSize = "1rem";
  }

  // Certifications
  certsList.innerHTML = "";
  if (!profile.certifications || profile.certifications.length === 0) {
    certsList.innerHTML = '<span class="tag cert">None detected</span>';
  } else {
    profile.certifications.forEach((c) => {
      const t = document.createElement("span");
      t.className = "tag cert";
      t.textContent = c;
      certsList.appendChild(t);
    });
  }

  // Projects
  projectsList.innerHTML = "";
  if (!profile.projects || profile.projects.length === 0) {
    projectsList.innerHTML = "<li>No specific projects detected</li>";
  } else {
    profile.projects.forEach((p) => {
      const li = document.createElement("li");
      li.textContent = p;
      projectsList.appendChild(li);
    });
  }
}

// ══════════════════════════════════════════════
//  Render – Embedding Visualization
// ══════════════════════════════════════════════
function renderEmbedding(embedding) {
  embeddingViz.innerHTML = "";
  if (!embedding) return;

  embedding.labels.forEach((label, i) => {
    const cell = document.createElement("div");
    cell.className = "embed-cell";
    cell.title = cap(label) + (embedding.vector[i] ? " ✓" : " ✗");
    cell.style.background = embedding.vector[i] ? "#22c55e" : "#334155";
    cell.textContent = embedding.vector[i] ? "1" : "0";
    embeddingViz.appendChild(cell);
  });
}

// ══════════════════════════════════════════════
//  Render – Job Recommendation Cards
// ══════════════════════════════════════════════
function renderJobs(recommendations) {
  jobCards.innerHTML = "";
  if (recommendations.length === 0) {
    jobCards.innerHTML = "<p>No matching jobs found. Try adjusting your filters.</p>";
    return;
  }

  recommendations.forEach((rec) => {
    const card = document.createElement("div");
    card.className = "job-card";

    const scoreClass = getScoreClass(rec.score);
    const barColor = getBarColor(rec.score);
    const confClass = rec.confidence ? getConfClass(rec.confidence.level) : "";
    const confLabel = rec.confidence ? `AI Confidence: ${rec.confidence.level}` : "";

    // Detailed explanation
    const de = rec.detailedExplanation || {};
    const fitClass = de.overallFit
      ? de.overallFit.includes("Strong") ? "fit-strong" : de.overallFit.includes("Moderate") ? "fit-moderate" : "fit-weak"
      : "";

    card.innerHTML = `
      <div class="job-card-header">
        <div>
          <div class="job-title">${rec.job.title}</div>
          <div class="job-company">${rec.job.company}</div>
        </div>
        <div>
          <span class="score-badge ${scoreClass}">${rec.score}% Match</span>
          ${rec.confidence ? `<span class="confidence-badge ${confClass}">${confLabel}</span>` : ""}
        </div>
      </div>
      <div class="job-meta">
        <span>📍 ${rec.job.location}</span>
        <span>💼 ${rec.job.experienceLevel}</span>
        <span>💰 ${rec.job.salary}</span>
        <span>🏷️ ${rec.job.jobType || "Full-time"}</span>
        <span>🏠 ${rec.job.remote || "Onsite"}</span>
      </div>
      <div class="score-bar-container">
        <div class="score-bar" style="width:${rec.score}%;background:${barColor}"></div>
      </div>
      <div class="card-skills">
        ${rec.matchedSkills.map((s) => `<span class="skill-matched">✓ ${cap(s)}</span>`).join("")}
        ${rec.missingSkills.map((s) => `<span class="skill-missing">✗ ${cap(s)}</span>`).join("")}
      </div>
      <p class="job-company" style="margin-top:0.4rem">${rec.job.description}</p>
      <div class="explanation">${rec.explanation}</div>
      ${de.skillMatch ? `
      <div class="detail-panel">
        <span>${de.skillMatch}</span>
        <span>${de.expMatch}</span>
        <span>${de.eduMatch}</span>
        <span class="${fitClass}">${de.overallFit}</span>
      </div>` : ""}
    `;
    jobCards.appendChild(card);
  });
}

// ══════════════════════════════════════════════
//  Render – Skill Gap Analysis Chart
// ══════════════════════════════════════════════
function renderGapChart(recommendations) {
  gapChart.innerHTML = "";
  const skillMap = new Map();

  recommendations.forEach((rec) => {
    rec.matchedSkills.forEach((s) => {
      if (!skillMap.has(s)) skillMap.set(s, { matched: 0, total: 0 });
      skillMap.get(s).matched++;
      skillMap.get(s).total++;
    });
    rec.missingSkills.forEach((s) => {
      if (!skillMap.has(s)) skillMap.set(s, { matched: 0, total: 0 });
      skillMap.get(s).total++;
    });
  });

  const sorted = Array.from(skillMap.entries()).sort(
    (a, b) => b[1].matched / b[1].total - a[1].matched / a[1].total
  );

  sorted.forEach(([skill, data]) => {
    const pct = Math.round((data.matched / data.total) * 100);
    const color = data.matched > 0 ? "#22c55e" : "#ef4444";
    const row = document.createElement("div");
    row.className = "gap-row";
    row.innerHTML = `
      <div class="gap-label">${cap(skill)}</div>
      <div class="gap-bar-bg"><div class="gap-bar-fill" style="width:${pct}%;background:${color}"></div></div>
      <div class="gap-value">${data.matched > 0 ? "✓ Have" : "✗ Gap"}</div>
    `;
    gapChart.appendChild(row);
  });
}

// ══════════════════════════════════════════════
//  Render – Career Path Suggestions
// ══════════════════════════════════════════════
function renderCareerPaths(paths) {
  careerPathsEl.innerHTML = "";
  if (!paths || paths.length === 0) {
    careerPathsEl.innerHTML = '<p class="section-desc">Not enough skill data to suggest career paths.</p>';
    return;
  }

  paths.forEach((p) => {
    const card = document.createElement("div");
    card.className = "career-card";
    const strengthClass = p.strength >= 70 ? "score-high" : p.strength >= 50 ? "score-mid" : "score-low";
    card.innerHTML = `
      <div class="career-card-header">
        <div class="career-roles">${p.roles.map((r) => `<span class="career-role-tag">${r}</span>`).join("")}</div>
        <span class="career-strength ${strengthClass}">${p.strength}%</span>
      </div>
      <div class="career-based-on">Based on: ${p.matchedOn.map(cap).join(", ")}</div>
    `;
    careerPathsEl.appendChild(card);
  });
}

// ══════════════════════════════════════════════
//  Render – Learning Recommendations
// ══════════════════════════════════════════════
function renderLearningRecs(recs) {
  learningRecsEl.innerHTML = "";
  if (!recs || recs.length === 0) {
    learningRecsEl.innerHTML = '<p class="section-desc">No skill gaps detected — you\'re well covered!</p>';
    return;
  }

  recs.forEach((r) => {
    const item = document.createElement("div");
    item.className = "learning-item";
    item.innerHTML = `
      <div class="learning-skill">✗ ${cap(r.skill)}</div>
      <div class="learning-text">${r.recommendation}</div>
    `;
    learningRecsEl.appendChild(item);
  });
}

// ══════════════════════════════════════════════
//  Render – Resume Improvement Suggestions
// ══════════════════════════════════════════════
function renderResumeSuggestions(suggestions) {
  resumeSuggestionsEl.innerHTML = "";
  if (!suggestions || suggestions.length === 0) {
    resumeSuggestionsEl.innerHTML = '<p class="section-desc">Your resume looks solid!</p>';
    return;
  }

  suggestions.forEach((s) => {
    const item = document.createElement("div");
    item.className = "suggestion-item";
    item.textContent = s.message;
    resumeSuggestionsEl.appendChild(item);
  });
}

// ══════════════════════════════════════════════
//  Render – Application Tracking Simulation
// ══════════════════════════════════════════════
function renderTracking(recommendations) {
  const applied = recommendations.length;
  const interview = recommendations.filter((r) => r.score >= 50).length;
  const offer = recommendations.filter((r) => r.score >= 75).length;
  trackApplied.textContent = applied;
  trackInterview.textContent = interview;
  trackOffer.textContent = offer;
}

// ══════════════════════════════════════════════
//  Render – Recruiter View
// ══════════════════════════════════════════════
function renderRecruiterView(data) {
  const el = document.getElementById("recruiterDash");
  if (!data) {
    el.innerHTML = '<p>Analyze a candidate resume in the <strong>Candidate</strong> tab first to populate this view.</p>';
    return;
  }

  const profile = data.extractedProfile;
  const recs = data.recommendations;

  // Skill breakdown
  const allSkills = new Set();
  recs.forEach((r) => {
    r.matchedSkills.forEach((s) => allSkills.add(s));
    r.missingSkills.forEach((s) => allSkills.add(s));
  });

  const skillBreakdown = Array.from(allSkills).map((s) => {
    const has = profile.skills.includes(s);
    return { name: s, has };
  });

  el.innerHTML = `
    <div class="recruiter-card">
      <h3>📋 Candidate Summary</h3>
      <p style="color:#94a3b8;font-size:0.88rem;margin-bottom:0.5rem">${profile.summary}</p>
      <div style="display:flex;gap:1rem;flex-wrap:wrap;font-size:0.82rem;color:#64748b">
        <span>🎓 ${profile.education.length > 0 ? profile.education.join(", ") : "N/A"}</span>
        <span>📅 ${profile.experienceYears ? profile.experienceYears + " years exp." : "Exp. N/A"}</span>
        <span>📜 ${profile.certifications.length > 0 ? profile.certifications.join(", ") : "No certifications"}</span>
      </div>
    </div>
    <div class="recruiter-card">
      <h3>🎯 Skill Breakdown</h3>
      <div class="recruiter-skills-breakdown">
        ${skillBreakdown.map((s) => `
          <div class="recruiter-skill-item">
            <div class="recruiter-skill-circle" style="background:${s.has ? "#22c55e33" : "#ef444433"};color:${s.has ? "#4ade80" : "#f87171"};border:2px solid ${s.has ? "#22c55e" : "#ef4444"}">
              ${s.has ? "✓" : "✗"}
            </div>
            <div class="recruiter-skill-name">${cap(s.name)}</div>
          </div>
        `).join("")}
      </div>
    </div>
    <div class="recruiter-card">
      <h3>🏆 Recommended Job Matches</h3>
      <div class="recruiter-candidates">
        ${recs.map((r) => `
          <div class="recruiter-candidate-row">
            <span>${r.job.title} — ${r.job.company}</span>
            <span class="score-badge ${getScoreClass(r.score)}" style="font-size:0.75rem">${r.score}%</span>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

// ══════════════════════════════════════════════
//  Market Insights
// ══════════════════════════════════════════════
let marketLoaded = false;

async function loadMarketInsights() {
  if (marketLoaded) return;
  try {
    const res = await fetch("/api/market-insights");
    const data = await res.json();
    renderMarketInsights(data);
    marketLoaded = true;
  } catch (e) {
    console.error("Failed to load market insights:", e);
  }
}

function renderMarketInsights(data) {
  // Top skills
  const skillsEl = document.getElementById("marketSkills");
  skillsEl.innerHTML = "";
  data.topSkills.forEach((s) => {
    skillsEl.innerHTML += `
      <div class="market-row">
        <div class="market-label">${s.skill}</div>
        <div class="market-bar-bg"><div class="market-bar-fill" style="width:${s.demand}%"></div></div>
        <div class="market-value">${s.demand}%</div>
      </div>`;
  });

  // Roles
  const rolesEl = document.getElementById("marketRoles");
  rolesEl.innerHTML = "";
  const maxOpenings = Math.max(...data.popularRoles.map((r) => r.openings));
  data.popularRoles.forEach((r) => {
    const pct = Math.round((r.openings / maxOpenings) * 100);
    rolesEl.innerHTML += `
      <div class="market-row">
        <div class="market-label">${r.role}</div>
        <div class="market-bar-bg"><div class="market-bar-fill" style="width:${pct}%"></div></div>
        <div class="market-value">${r.openings.toLocaleString()}</div>
      </div>`;
  });

  // Salary
  const salaryEl = document.getElementById("marketSalary");
  salaryEl.innerHTML = "";
  data.salaryRanges.forEach((s) => {
    const pct = Math.round((s.max / 50) * 100);
    salaryEl.innerHTML += `
      <div class="market-row">
        <div class="market-label">${s.level}</div>
        <div class="market-bar-bg"><div class="market-bar-fill" style="width:${pct}%"></div></div>
        <div class="market-value">₹${s.min}-${s.max}L</div>
      </div>`;
  });
}

// ══════════════════════════════════════════════
//  Chat Assistant
// ══════════════════════════════════════════════
chatToggle.addEventListener("click", () => chatPanel.classList.toggle("hidden"));
chatClose.addEventListener("click", () => chatPanel.classList.add("hidden"));

async function sendChat() {
  const msg = chatInput.value.trim();
  if (!msg) return;

  // Add user message
  const userDiv = document.createElement("div");
  userDiv.className = "chat-msg user";
  userDiv.textContent = msg;
  chatMessages.appendChild(userDiv);
  chatInput.value = "";
  chatMessages.scrollTop = chatMessages.scrollHeight;

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: msg, resume_text: resumeInput.value.trim() || null }),
    });
    const data = await res.json();
    const botDiv = document.createElement("div");
    botDiv.className = "chat-msg bot";
    botDiv.textContent = data.reply;
    chatMessages.appendChild(botDiv);
  } catch {
    const errDiv = document.createElement("div");
    errDiv.className = "chat-msg bot";
    errDiv.textContent = "Sorry, I couldn't reach the server. Please try again.";
    chatMessages.appendChild(errDiv);
  }
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

chatSend.addEventListener("click", sendChat);
chatInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendChat();
});

// ══════════════════════════════════════════════
//  Main analysis handler
// ══════════════════════════════════════════════
async function runAnalysis(filters) {
  const text = resumeInput.value.trim();
  if (!text) {
    alert("Please paste your resume text before analyzing.");
    return;
  }

  // Reset & show loader
  dashboard.classList.add("hidden");
  loader.classList.remove("hidden");
  analyzeBtn.disabled = true;

  // Animate workflow
  setWorkflowStep(0);
  await delay(300);
  setWorkflowStep(1);
  await delay(300);
  setWorkflowStep(2);
  await delay(300);
  setWorkflowStep(3);

  try {
    const body = { resume_text: text };
    if (filters) body.filters = filters;

    const response = await fetch("/api/match-jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!response.ok) throw new Error(`Server error: ${response.status}`);
    const data = await response.json();
    lastResponse = data;

    // Complete workflow
    setWorkflowStep(4);
    await delay(200);

    // Render all dashboard sections
    renderProfile(data.extractedProfile);
    renderEmbedding(data.embedding);
    renderJobs(data.recommendations);
    renderGapChart(data.recommendations);
    renderCareerPaths(data.careerPaths);
    renderLearningRecs(data.learningRecommendations);
    renderResumeSuggestions(data.resumeSuggestions);
    renderTracking(data.recommendations);
    renderRecruiterView(data);

    // Show filter panel + dashboard
    filterSection.classList.remove("hidden");
    loader.classList.add("hidden");
    dashboard.classList.remove("hidden");

    // Mark all workflow steps done
    [wsInput, wsExtract, wsEmbed, wsMatch, wsRank].forEach((el) => {
      el.classList.remove("active");
      el.classList.add("done");
    });
  } catch (err) {
    loader.classList.add("hidden");
    alert("Error analyzing resume. Make sure the backend server is running.\n\n" + err.message);
  } finally {
    analyzeBtn.disabled = false;
  }
}

// Analyze button
analyzeBtn.addEventListener("click", () => runAnalysis(null));

// Apply filters button — re-run with filters
applyFilters.addEventListener("click", () => {
  const filters = {};
  if (filterLocation.value) filters.location = filterLocation.value;
  if (filterExperience.value) filters.experienceLevel = filterExperience.value;
  if (filterJobType.value) filters.jobType = filterJobType.value;
  if (filterRemote.value) filters.remote = filterRemote.value;
  runAnalysis(Object.keys(filters).length > 0 ? filters : null);
});