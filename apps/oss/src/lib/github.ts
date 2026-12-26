// Reads the live state of each pull request and issue from the GitHub API at
// build time. CI rebuilds weekly, so the page refreshes itself. When the API
// is unreachable the "fallback" value in the content file is used and the
// page says so.
export type RefState = "merged" | "open" | "closed";

export interface Ref {
  repo: string;
  number: number;
  kind: "pull" | "issue";
  label?: string;
  role?: "author" | "reviewer";
  fallback: RefState;
}
export interface ResolvedRef extends Ref {
  state: RefState;
  title?: string;
  url: string;
  live: boolean;
}

export async function resolveRef(r: Ref): Promise<ResolvedRef> {
  const url = `https://github.com/${r.repo}/${r.kind === "pull" ? "pull" : "issues"}/${r.number}`;
  if (process.env.TW_OFFLINE === "1") return { ...r, state: r.fallback, url, live: false };
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "thinkwerke-oss-build",
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const res = await fetch(`https://api.github.com/repos/${r.repo}/issues/${r.number}`, {
      headers,
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return { ...r, state: r.fallback, url, live: false };
    const d = await res.json();
    let state: RefState = d.state === "open" ? "open" : "closed";
    if (d.pull_request?.merged_at) state = "merged";
    return { ...r, state, title: d.title, url, live: true };
  } catch {
    return { ...r, state: r.fallback, url, live: false };
  }
}

export type Display = "merged" | "review" | "proposed" | "closed" | "maintained" | "building";
export const displayLabel: Record<Display, string> = {
  merged: "Merged",
  review: "In review",
  proposed: "Proposed",
  closed: "Closed",
  maintained: "Maintained",
  building: "Building",
};
// Maps a display state to the shared status colours in the brand CSS.
export const displayColour: Record<Display, string> = {
  merged: "merged",
  review: "open",
  proposed: "open",
  closed: "closed",
  maintained: "shipping",
  building: "building",
};

// One headline state for a piece of work, from its references.
export function headline(all: ResolvedRef[], own?: "maintained" | "building"): Display {
  if (own) return own;
  const refs = all.filter((r) => r.role !== "reviewer");
  if (refs.some((r) => r.kind === "pull" && r.state === "merged")) return "merged";
  if (refs.some((r) => r.kind === "pull" && r.state === "open")) return "review";
  if (refs.some((r) => r.state === "open")) return "proposed";
  return "closed";
}

export const refLabel = (r: ResolvedRef) =>
  `${r.label ?? r.repo} ${r.kind === "pull" ? "PR" : "issue"} #${r.number}`;
export const refState = (r: ResolvedRef): string =>
  r.state === "merged" ? "Merged" : r.state === "open" ? (r.kind === "pull" ? "Open" : "Open") : "Closed";
