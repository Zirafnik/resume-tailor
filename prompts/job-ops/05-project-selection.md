# Project Selection for Resume

Picks which portfolio projects are most relevant to include on a resume for a specific job.

**LLM call:** single user message. Returns JSON.

---

## Prompt

Variables:
- `{DESIRED_COUNT}` — integer, max number of projects to select
- `{JOB_DESCRIPTION}` — raw job description text
- `{PROJECTS_JSON}` — JSON array of candidate projects (see shape below)

```
You are selecting which projects to include on a resume for a specific job.

Rules:
- Choose up to {DESIRED_COUNT} project IDs.
- Only choose IDs from the provided list.
- Prefer projects that strongly match the job description keywords/tech stack.
- Prefer projects that signal impact and real-world engineering.
- Do NOT invent projects or skills.

Job description:
{JOB_DESCRIPTION}

Candidate projects (pick from these IDs only):
{PROJECTS_JSON}

Respond with JSON only, in this exact shape:
{
  "selectedProjectIds": ["id1", "id2"]
}
```

---

## Expected Output Schema

```json
{
  "selectedProjectIds": ["abc123", "def456"]
}
```

Validate after receiving: remove IDs not in the original list, deduplicate, cap at `DESIRED_COUNT`.

---

## Projects Array Shape (PROJECTS_JSON)

```json
[
  {
    "id": "abc123",
    "name": "My SaaS App",
    "description": "Short one-line description",
    "date": "2023",
    "summary": "Longer summary, trimmed to ~500 chars"
  }
]
```

---

## Fallback (if LLM fails)

Score each project with keyword matching against the job description:

```python
signals = [
    "react", "typescript", "javascript", "node", "next", "nextjs",
    "python", "c++", "c#", "java", "kotlin", "sql", "mongodb",
    "aws", "docker", "graphql", "php", "unity", "tailwind"
]

for project in projects:
    text = f"{project.name} {project.description} {project.summary}".lower()
    score = 0
    for signal in signals:
        if signal in text and signal in jd_lower:
            score += 5
    if re.search(r'\b(open source|oss)\b', text):
        score += 2
    if re.search(r'\b(api|backend|frontend|full.?stack)\b', text):
        score += 1

return top_n_by_score(desired_count)
```
