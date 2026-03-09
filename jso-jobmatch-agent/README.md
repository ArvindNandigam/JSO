# JSO JobMatch Intelligence Agent

An AI-powered prototype that analyzes candidate resumes and recommends the best-matching job opportunities using a keyword-based skill extraction and scoring system.

---

## Features

- **Resume Parsing** — Extracts skills, education, and experience from pasted resume text.
- **Job Matching** — Scores 15 job listings against your profile using `matched_skills / required_skills`.
- **Top 5 Recommendations** — Returns the best matches sorted by compatibility score.
- **Explainable Output** — Each recommendation shows matched skills, missing skills, and a plain-English explanation.
- **Skill Gap Analysis** — Visual chart showing which skills you have and which ones to develop.
- **AI Workflow Visualization** — Step-by-step animated workflow diagram on the UI.

---

## Project Structure
jso-jobmatch-agent/
├── frontend/
│ ├── index.html # Dashboard UI
│ ├── style.css # Styling
│ └── script.js # Frontend logic
├── backend/
│ └── server.js # Express API server
├── data/
│ └── jobs.json # Mock job dataset (15 listings)
├── package.json
└── README.md


---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v14 or later

### Installation

```bash
cd jso-jobmatch-agent
npm install
```
### Running the App
``` bash
node backend/server.js
```
The server starts at http://localhost:3000.
Open that URL in your browser.

Usage
Open http://localhost:3000 in your browser.
Paste your resume text into the text area.
Click "Analyze & Find Jobs".
View your extracted profile, top 5 job recommendations, and skill gap analysis.
Example Resume Text
API Reference
POST /match-jobs
Request Body:

Response:

Tech Stack
Layer	Technology
Frontend	HTML, CSS, JS
Backend	Node.js + Express
Data	JSON file (mock)


License
This is a prototype for demonstration purposes.

---

All 7 files are above. To set up and run:

```bash
cd "c:\Users\Arvind Nandigam\Documents\Personal project\JSO\jso-jobmatch-agent"
npm install
node backend/server.js
```

Then open http://localhost:3000 in your browser. Paste any resume text and click "Analyze & Find Jobs" to see the extracted skills, top 5 job recommendations with compatibility scores, and a skill gap analysis chart. The workflow diagram at the top animates through each step as the agent processes your resume.Then open http://localhost:3000 in your browser. Paste any resume text and click "Analyze & Find Jobs" to see the extracted skills, top 5 job recommendations with compatibility scores, and a skill gap analysis chart. The workflow diagram at the top animates through each step as the agent processes your resume.