# Step 0 – Project setup for the Agentic QA workflow

## Goal

Prepare the project so TypeScript scripts (not just Playwright tests) can run,
and so secrets (Jira token, AI key) stay out of the code and out of GitHub.

## New tools

| Package | Why |
|----|----|
| `tsx` | Runs a `.ts` file directly: `npx tsx file.ts`. Playwright runs TS for tests, but our agent scripts are not tests, so we need our own runner. |
| `dotenv` | Loads variables from a `.env` file into `process.env`. Same idea as `process.env.SAUCE_USERNAME` in our fixtures. |

Install as dev dependencies:

```bash
npm install -D tsx dotenv
```

## Secrets: `.env` vs `.env.example`

* `.env` → real values (token). **Never committed.**
* `.env.example` → same keys, fake values. **Committed**, so others know what to set.

`.env.example`:

```
JIRA_BASE_URL=https://your-site.atlassian.net
JIRA_EMAIL=your.name@company.com
JIRA_API_TOKEN=paste-token-here
```

`.gitignore` additions:

```
.env
.auth/
```

## Folder structure

```
agent/
  jira/          ← talks to Jira (no AI)
  stages/        ← one file per pipeline stage
docs/agentic-qa/ ← these learning notes
evals/           ← later: tests for the AI itself
```

## Key learning

* Secrets live in environment variables, never in code.
* The pipeline is plain TypeScript; AI is only called in specific stages.


