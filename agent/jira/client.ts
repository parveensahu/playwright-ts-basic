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
