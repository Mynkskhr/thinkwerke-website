import { contributions, type Contribution, type Status } from "../data/contributions";

export interface ResolvedContribution extends Contribution {
  status: Status;
  title?: string;
  url?: string;
  live: boolean; // true when status came from the API at build time
}

const API = "https://api.github.com";

async function fetchStatus(c: Contribution): Promise<Pick<ResolvedContribution, "status" | "title" | "live">> {
  if (!c.repo || !c.number) return { status: c.fallback, live: false };
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "thinkwerke-site-build",
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const res = await fetch(`${API}/repos/${c.repo}/issues/${c.number}`, {
      headers,
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return { status: c.fallback, live: false };
    const data = await res.json();
    let status: Status = data.state === "open" ? "open" : "closed";
    if (data.pull_request?.merged_at) status = "merged";
    return { status, title: data.title, live: true };
  } catch {
    return { status: c.fallback, live: false };
  }
}

export async function getContributions(): Promise<ResolvedContribution[]> {
  const offline = process.env.TW_OFFLINE === "1";
  return Promise.all(
    contributions.map(async (c) => {
      const url = c.href ?? (c.repo && c.number
        ? `https://github.com/${c.repo}/${c.kind === "pull" ? "pull" : "issues"}/${c.number}`
        : undefined);
      const resolved = offline ? { status: c.fallback, live: false } : await fetchStatus(c);
      return { ...c, ...resolved, url };
    }),
  );
}
