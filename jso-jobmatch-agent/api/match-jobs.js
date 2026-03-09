// Mock API response for testing
export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { resume_text } = req.body;

  if (!resume_text || typeof resume_text !== "string" || resume_text.trim().length === 0) {
    return res.status(400).json({ error: "resume_text is required." });
  }

  try {
    // Mock data for testing
    const mockResponse = {
      extractedProfile: {
        skills: ["javascript", "react", "node.js", "html", "css"],
        education: ["Bachelor of Technology in Computer Science"],
        experienceYears: 3
      },
      recommendations: [
        {
          job: {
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
          score: 75,
          matchedSkills: ["javascript", "react", "node.js"],
          missingSkills: ["sql"],
          explanation: "Matched 3 of 4 required skills: javascript, react, node.js"
        },
        {
          job: {
            id: 2,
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
          score: 100,
          matchedSkills: ["javascript", "react", "html", "css"],
          missingSkills: [],
          explanation: "Matched 4 of 4 required skills: javascript, react, html, css"
        },
        {
          job: {
            id: 3,
            title: "Backend Developer",
            company: "ServerTech",
            location: "Chennai",
            experienceLevel: "Mid",
            jobType: "Full-time",
            remote: "Hybrid",
            description: "Backend developer with Node.js experience",
            requiredSkills: ["node.js", "javascript", "sql", "aws"],
            salary: "12-20 LPA"
          },
          score: 50,
          matchedSkills: ["node.js", "javascript"],
          missingSkills: ["sql", "aws"],
          explanation: "Matched 2 of 4 required skills: node.js, javascript"
        }
      ],
      allResults: []
    };

    res.json(mockResponse);
  } catch (error) {
    console.error('Error processing resume:', error);
    res.status(500).json({ error: "Failed to process resume. Please try again." });
  }
};
