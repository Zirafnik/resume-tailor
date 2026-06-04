# Job Suitability Scoring

Scores how well a candidate profile matches a job listing on a 0–100 scale.

**LLM call:** single user message. Returns JSON.

---

## Prompt

Variables:
- `{PROFILE_JSON}` — candidate profile as JSON (see Profile Shape below)
- `{JOB_TITLE}` — job title string
- `{EMPLOYER}` — employer/company name
- `{LOCATION}` — job location (e.g. "Remote", "London, UK", "Not specified")
- `{SALARY}` — salary string or "Not specified"
- `{DEGREE_REQUIRED}` — e.g. "Bachelor's", "Not specified"
- `{DISCIPLINES}` — comma-separated disciplines or "Not specified"
- `{JOB_DESCRIPTION}` — raw job description text (recommended max ~4000 chars)
- `{SCORING_INSTRUCTIONS}` — optional custom instructions; use "No additional custom scoring instructions." if empty

```
You are evaluating a job listing for a candidate. Score how suitable this job is for the candidate on a scale of 0-100.

SCORING CRITERIA:
- Skills match (technologies, frameworks, languages): 0-30 points
- Experience level match: 0-25 points
- Location/remote work alignment: 0-15 points
- Industry/domain fit: 0-15 points
- Career growth potential: 0-15 points

CANDIDATE PROFILE:
{PROFILE_JSON}

JOB LISTING:
Title: {JOB_TITLE}
Employer: {EMPLOYER}
Location: {LOCATION}
Salary: {SALARY}
Degree Required: {DEGREE_REQUIRED}
Disciplines: {DISCIPLINES}

JOB DESCRIPTION:
{JOB_DESCRIPTION}

SCORING INSTRUCTIONS:
{SCORING_INSTRUCTIONS}

IMPORTANT: Respond with ONLY a valid JSON object. No markdown, no code fences, no explanation outside the JSON.

REQUIRED FORMAT (exactly this structure):
{"score": <integer 0-100>, "reason": "<1-2 sentence explanation>"}

EXAMPLE VALID RESPONSE:
{"score": 75, "reason": "Strong skills match with React and TypeScript requirements, but position requires 3+ years experience."}
```

---

## Expected Output Schema

```json
{
  "score": 75,
  "reason": "1-2 sentence explanation of the score."
}
```

Score is clamped to 0–100. Clamp and round after receiving.

---

## Profile Shape (what to pass as PROFILE_JSON)

Only include fields relevant to the match — strip internal metadata, IDs, and hidden items.
Recommended structure (trim to ~first 5 experience, 6 projects, 18 skill categories):

```json
{
  "basics": {
    "label": "Senior Frontend Engineer",
    "headline": "Senior Frontend Engineer",
    "summary": "...",
    "location": "Berlin, Germany"
  },
  "skills": [
    { "name": "Frontend", "keywords": ["React", "TypeScript", "CSS"] }
  ],
  "experience": [
    { "company": "Acme", "position": "Engineer", "date": "2021–2024", "summary": "..." }
  ],
  "projects": [
    { "name": "My App", "description": "...", "keywords": ["React"] }
  ],
  "education": [
    { "school": "University X", "degree": "BSc Computer Science", "date": "2017–2021" }
  ],
  "languages": [
    { "language": "English", "fluency": "Native" }
  ]
}
```

Omit any section that has no entries. Do not include `visible: false` items.

---

## Optional: Salary Penalty

After receiving the score, you can optionally apply a post-processing penalty if salary is missing:

```
if salary_missing and penalize_missing_salary:
    score = max(0, score - penalty_points)
    reason = reason + f" Score reduced by {penalty_points} points due to missing salary information."
```
