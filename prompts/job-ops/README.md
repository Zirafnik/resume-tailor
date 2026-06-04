# Prompts

Extracted LLM prompts from the job-ops pipeline. Each file is self-contained:
full prompt text, variables, expected output schema, and relevant notes.

| File | Purpose |
|---|---|
| [01-job-brief.md](01-job-brief.md) | Extract structured keywords/requirements from a raw job description |
| [02-scoring.md](02-scoring.md) | Score candidate–job fit (0–100) with weighted criteria |
| [03-tailoring.md](03-tailoring.md) | Generate job-specific headline, summary, and skills section |
| [04-field-suggestion.md](04-field-suggestion.md) | AI-edit any specific resume field (bullet points, summaries, etc.) |
| [05-project-selection.md](05-project-selection.md) | Pick the most relevant portfolio projects for a given job |
| [06-ghostwriter.md](06-ghostwriter.md) | Conversational assistant scoped to one job application |

## On the template system

The original codebase uses a `{{placeholder}}` substitution system (`renderPromptTemplate`)
because users can override prompts via a settings UI, and dynamic preferences (language, tone,
word limits) are injected at runtime from a database.

For a single-pipeline use case, this is unnecessary overhead. Just use your language's
string interpolation — Python f-strings, JS template literals, etc. The variable names
in each file (written as `{VARIABLE_NAME}`) map directly to what you'd interpolate.

## Pipeline order

A typical run for one job goes:

1. **Job brief** — extract keywords and requirements (optional, for display)
2. **Scoring** — rank/filter jobs before investing in full tailoring
3. **Project selection** — pick relevant projects for the resume
4. **Tailoring** — generate headline, summary, skills for the selected job
5. **Field suggestion** — on-demand, when the user wants to edit a specific field
6. **Ghostwriter** — on-demand chat for cover letters, emails, interview prep
