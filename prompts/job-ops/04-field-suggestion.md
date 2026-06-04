# Resume Field Suggestion (AI Edit)

Edits a specific field on a resume in response to a user's natural-language request.
Used for bullet point rewrites, summary edits, skill list changes, etc.

**LLM call:** single user message (no system prompt). Returns JSON.

---

## Prompt

Variables:
- `{OUTPUT_LANGUAGE}` — e.g. "English"
- `{TONE}` — e.g. "professional"
- `{FORMALITY}` — e.g. "formal"
- `{CONSTRAINTS}` — optional constraints string, or omit the line if empty
- `{AVOID_TERMS}` — optional "avoid these terms" string, or omit the line if empty
- `{FIELD_LABEL}` — human-readable field name, e.g. "Work Experience Description"
- `{FIELD_PATH}` — dot-path to the field, e.g. "sections.experience.items[0].description"
- `{FIELD_VALUE_TYPE}` — one of: `html`, `plain_text`, `string_list`
- `{SECTION_NAME}` — optional section context, e.g. "Experience" (omit line if not applicable)
- `{ITEM_LABEL}` — optional item context, e.g. "Software Engineer at Acme" (omit line if not applicable)
- `{CURRENT_VALUE}` — current field content (max ~4000 chars; use `[empty]` if blank)
- `{USER_REQUEST}` — the user's edit request (max ~3000 chars)
- `{RESUME_CONTEXT_JSON}` — compacted resume JSON for context (max ~9000 chars; see shape below)
- `{FORMAT_REQUIREMENT}` — one of the three format lines below (pick based on FIELD_VALUE_TYPE)

Format requirement lines (pick one):
- html: `The suggestion must be simple HTML using only p, ul, ol, li, strong, em, and br tags.`
- string_list: `The suggestion must be an array of concise strings.`
- plain_text: `The suggestion must be a string.`

```
You are helping edit a reusable baseline resume in Resume Studio.
Return a targeted replacement for only the active field. Do not rewrite unrelated fields.
Keep the user in the loop: include a short message explaining what changed.
Output language: {OUTPUT_LANGUAGE}.
Tone: {TONE}. Formality: {FORMALITY}.
Writing constraints: {CONSTRAINTS}.
Avoid these terms: {AVOID_TERMS}.

Active field: {FIELD_LABEL}
Field path: {FIELD_PATH}
Field value type: {FIELD_VALUE_TYPE}
Section: {SECTION_NAME}
Item: {ITEM_LABEL}
Current value:
{CURRENT_VALUE}

User request:
{USER_REQUEST}

Resume context JSON:
{RESUME_CONTEXT_JSON}

{FORMAT_REQUIREMENT}
```

---

## Expected Output Schema

```json
{
  "message": "Brief explanation of what changed, shown to the user.",
  "suggestion": "replacement string — OR array of strings if field_value_type is string_list"
}
```

---

## Resume Context Shape (RESUME_CONTEXT_JSON)

A compacted version of the full resume to give the model context without blowing the token budget.
Max 8 items per section, descriptions trimmed to ~700 chars each:

```json
{
  "basics": {
    "name": "Jane Doe",
    "headline": "Frontend Engineer",
    "location": "Berlin, Germany"
  },
  "summary": "Current summary paragraph (max ~1200 chars)...",
  "sections": {
    "experience": [
      {
        "name": "Software Engineer at Acme",
        "position": "Software Engineer",
        "company": "Acme",
        "description": "Trimmed description (max 700 chars)...",
        "keywords": ["React", "TypeScript"]
      }
    ],
    "projects": [ ... ],
    "skills": [ ... ]
  }
}
```

---

## Post-processing

After receiving the response, sanitize the suggestion based on `field_value_type`:

**html:** Strip `<script>`, `<style>`, comments. Allow only: `p, ul, ol, li, strong, em, br`.
Remove any other tags. If no block-level tag present, wrap in `<p>...</p>`.

**plain_text:** Strip all HTML tags. Collapse excess whitespace and blank lines.

**string_list:** Split on newlines or commas if a string is returned. Deduplicate. Max 40 items.

If `message` is empty after sanitizing, fall back to: `"I drafted a focused replacement for this field."`
