# Step 1 – Fetch the user story from Jira

## Goal

Given a story key (e.g. `PROJ-123`), get its summary, description and
acceptance criteria as clean text. **No AI in this step** — plain API call.

## Concept: REST API

Jira exposes a REST API: send an HTTP request to a URL, get JSON back.

```
GET {JIRA_BASE_URL}/rest/api/3/issue/PROJ-123?fields=summary,description,status
```

## Concept: Authentication (Basic auth)

Jira Cloud accepts `email:apiToken`, base64-encoded, in a header:

```
Authorization: Basic base64("you@company.com:token")
```

Token is created at <https://id.atlassian.com/manage-profile/security/api-tokens>
It acts as YOUR account, so the script can see exactly what you can see.

## Concept: ADF (Atlassian Document Format)

Jira API v3 returns `description` NOT as text, but as a tree (JSON):

```json
{ "type": "doc", "content": [
  { "type": "paragraph", "content": [ { "type": "text", "text": "As a user..." } ] }
]}
```

We walk the tree recursively and join the `text` pieces → plain text.
(Recursion = a function that calls itself for each child node.)

## Code

### `agent/jira/client.ts`

```ts
import 'dotenv/config'; // loads .env into process.env

// ---------- config ----------
function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name} in .env`);
  return value;
}

// Read config only when Jira is first called (not at import time),
// so a missing value becomes a normal error that main().catch() can print.
function getConfig() {
  const baseUrl = requireEnv('JIRA_BASE_URL');
  const email = requireEnv('JIRA_EMAIL');
  const token = requireEnv('JIRA_API_TOKEN');
  const authHeader = 'Basic ' + Buffer.from(`${email}:${token}`).toString('base64');
  return { baseUrl, authHeader };
}

// ---------- types ----------
type AdfNode = { type: string; text?: string; content?: AdfNode[] };

type JiraIssueResponse = {
  key: string;
  fields: {
    summary: string;
    description: AdfNode | null;
    status: { name: string };
    issuetype: { name: string };
    labels: string[];
  };
};

export type UserStory = {
  key: string;
  summary: string;
  description: string;
  status: string;
  issueType: string;
  labels: string[];
};

// ---------- helpers ----------
async function jiraGet<T>(path: string): Promise<T> {
  const { baseUrl, authHeader } = getConfig();
  const res = await fetch(`${baseUrl}${path}`, {
    headers: { Authorization: authHeader, Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`Jira GET ${path} failed: ${res.status} ${await res.text()}`);
  }
  return (await res.json()) as T;
}

/** Convert Atlassian Document Format (tree) into plain text. */
export function adfToText(node: AdfNode | null | undefined): string {
  if (!node) return '';
  if (node.type === 'text') return node.text ?? '';
  if (node.type === 'hardBreak') return '\n';

  const children = (node.content ?? []).map(adfToText).join('');

  switch (node.type) {
    case 'paragraph':
    case 'heading':
      return children + '\n';
    case 'listItem':
      return '- ' + children;
    default:
      return children;
  }
}

// ---------- public API ----------
export async function getStory(key: string): Promise<UserStory> {
  const issue = await jiraGet<JiraIssueResponse>(
    `/rest/api/3/issue/${encodeURIComponent(key)}?fields=summary,description,status,issuetype,labels`,
  );
  return {
    key: issue.key,
    summary: issue.fields.summary,
    description: adfToText(issue.fields.description).trim(),
    status: issue.fields.status.name,
    issueType: issue.fields.issuetype.name,
    labels: issue.fields.labels,
  };
}
```

### `agent/stages/1-fetch-story.ts`

```ts
import { getStory } from '../jira/client';

async function main() {
  const key = process.argv[2]; // the word typed after the script name
  if (!key) {
    console.error('Usage: npx tsx agent/stages/1-fetch-story.ts <STORY-KEY>');
    process.exit(1);
  }
  const story = await getStory(key);
  console.log(JSON.stringify(story, null, 2));
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
```

## Run

```bash
npx tsx agent/stages/1-fetch-story.ts PROJ-123
```

## Line-by-line notes

| Code | Meaning |
|----|----|
| `import 'dotenv/config'` | Side-effect import: just running it loads `.env`. |
| `requireEnv()` | Fail fast with a clear message instead of a confusing 401 later. |
| `Buffer.from(...).toString('base64')` | Node's way to base64-encode for Basic auth. |
| `jiraGet<T>` | Generic: the caller says what shape `T` the JSON has. |
| `res.ok` | true for HTTP 200–299. Anything else → throw with Jira's error body. |
| `encodeURIComponent(key)` | Makes the key safe to put in a URL. |
| `process.argv[2]` | argv\[0\]=node, argv\[1\]=script path, argv\[2\]=first word you typed. |
| `main().catch(...)` | One place to print errors and exit with code 1 (non-zero = failure, CI understands this). |

## Common errors

| Error | Cause |
|----|----|
| `Missing JIRA_... in .env` | `.env` not created or key misspelt |
| `401` | Wrong email/token, or token not allowed by company policy |
| `404` | Story key wrong, or you don't have permission to view it |

## Lesson learned: import-time vs call-time code

First version read `.env` at the top level of `client.ts`. Top-level code runs
the moment the file is **imported** — before `main()` even starts — so a missing
token crashed with a long stack trace that `main().catch()` could not catch.

Fix: wrap it in `getConfig()` and call it inside `jiraGet()`. Now the error
happens **inside** `main()`, and the user sees one clean line:
```
Missing JIRA_API_TOKEN in .env
```
Rule of thumb: keep top-level code in a module to declarations only
(functions, types, constants); do the real work inside functions.

## Key learning

* Stage 1 has no AI: get clean, reliable input first. Garbage in → garbage out.
* The output (`UserStory`) is the **contract** for Stage 2 (AI test design).


