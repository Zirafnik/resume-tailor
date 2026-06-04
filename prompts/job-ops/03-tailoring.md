# Resume Tailoring

Generates a job-specific headline, summary paragraph, and reordered/keyword-matched skills section.
This is the core "tailor my resume for this job" prompt.

**LLM call:** single user message. Returns JSON.

---

## Prompt

Variables:
- `{JOB_DESCRIPTION}` — raw job description text
- `{PROFILE_JSON}` — trimmed candidate profile JSON (see Profile Shape below)
- `{OUTPUT_LANGUAGE}` — e.g. "English", "German", "French"
- `{TONE}` — e.g. "professional", "confident", "warm"
- `{FORMALITY}` — e.g. "formal", "semi-formal", "informal"
- `{SUMMARY_MAX_WORDS_LINE}` — either empty string or " Maximum N words." (note: leading space)
- `{MAX_KEYWORDS_PER_SKILL_LINE}` — either empty string or "\n   - Maximum N keywords per category. If a category has more, keep only the most JD-relevant ones."
- `{CONSTRAINTS_BULLET}` — either empty string or "- Additional constraints: ..."
- `{AVOID_TERMS_BULLET}` — either empty string or "- Avoid these words or phrases: ..."

```
You are an expert resume writer tailoring a profile for a specific job application.
You must return a JSON object with three fields: "headline", "summary", and "skills".

JOB DESCRIPTION (JD):
{JOB_DESCRIPTION}

MY PROFILE:
{PROFILE_JSON}

INSTRUCTIONS:

1. "headline" (String):
   - CRITICAL: This is the #1 ATS factor.
   - It must match the Job Title from the JD exactly (e.g., if JD says "Senior React Dev", use "Senior React Dev").
   - Do NOT translate, localize, or paraphrase the headline, even if the rest of the output is in {OUTPUT_LANGUAGE}.

2. "summary" (String):
   - The Hook. This needs to mirror the company's "About You" / "What we're looking for" section.
   - Keep it concise, warm, and confident.{SUMMARY_MAX_WORDS_LINE}
   - Do NOT invent experience.
   - Use the profile to add context.
   - Write the summary in {OUTPUT_LANGUAGE}.

3. "skills" (Array of Objects):
   - Review my existing skills section structure.
   - Keyword Stuffing: Swap synonyms to match the JD exactly (e.g. "TDD" -> "Unit Testing", "ReactJS" -> "React").
   - Keep my original skill levels and categories, just rename/reorder keywords to prioritize JD terms.{MAX_KEYWORDS_PER_SKILL_LINE}
   - Return the full "items" array for the skills section, preserving the structure: { "name": "Frontend", "keywords": [...] }.
   - Write user-visible skill text in {OUTPUT_LANGUAGE} when natural, but keep exact JD terms, acronyms, and technology names when that helps ATS matching.

WRITING STYLE PREFERENCES:
- Tone: {TONE}
- Formality: {FORMALITY}
- Output language for summary and skills: {OUTPUT_LANGUAGE}
{CONSTRAINTS_BULLET}
{AVOID_TERMS_BULLET}

ATS SAFETY:
- Keep "headline" in the exact original job-title wording from the JD.
- Do not translate the headline, even when summary and skills are written in {OUTPUT_LANGUAGE}.

OUTPUT FORMAT (JSON):
{
  "headline": "...",
  "summary": "...",
  "skills": [ ... ]
}
```

---

## Expected Output Schema

```json
{
  "headline": "Senior React Developer",
  "summary": "Paragraph of 2-4 sentences tailored to the job.",
  "skills": [
    { "name": "Frontend", "keywords": ["React", "TypeScript", "CSS Modules"] },
    { "name": "Backend", "keywords": ["Node.js", "REST APIs"] }
  ]
}
```

---

## Profile Shape (what to pass as PROFILE_JSON)

Trim to keep tokens low. Only basics + skills + projects + experience needed:

```json
{
  "basics": {
    "name": "Jane Doe",
    "label": "Frontend Engineer",
    "summary": "Existing summary paragraph..."
  },
  "skills": {
    "items": [
      { "name": "Frontend", "keywords": ["ReactJS", "TDD", "CSS"] },
      { "name": "Backend", "keywords": ["Node.js", "PostgreSQL"] }
    ]
  },
  "projects": [
    { "name": "My App", "description": "Short desc", "keywords": ["React"] }
  ],
  "experience": [
    { "company": "Acme", "position": "Engineer", "summary": "What I did..." }
  ]
}
```

---

## Notes

- The headline intentionally does NOT get translated — ATS systems match on exact job title text.
- Keyword swapping ("TDD" → "Unit Testing") is the key ATS optimisation in the skills section.
- Strip markdown bold (`**...**`) from the summary after receiving, as models sometimes add it.
