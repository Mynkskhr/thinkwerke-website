// Public record. Status is fetched from the GitHub API at build time;
// "fallback" is used only when the API is unreachable.
// To add an entry, append an object. Order here is display order.

export type Kind = "pull" | "issue" | "discussion";
export type Status = "merged" | "open" | "closed" | "discussion";

export interface Contribution {
  repo?: string;           // owner/name, omit for non GitHub items
  number?: number;
  kind: Kind;
  label?: string;          // display label when there is no repo/number
  href?: string;
  summary: string;
  fallback: Status;
}

export const contributions: Contribution[] = [
  {
    repo: "falcosecurity/rules",
    number: 374,
    kind: "pull",
    summary: "Fixed false positives in a stable rule on systemd hosts by matching the resolved binary path. Tracked for Falco 0.45.0.",
    fallback: "merged",
  },
  {
    repo: "falcosecurity/prempti",
    number: 60,
    kind: "pull",
    summary: "Second merged contribution to the Falco ecosystem, following work on metadata service and IOC detection for WebFetch (issue 49).",
    fallback: "merged",
  },
  {
    repo: "NVIDIA/garak",
    number: 2502,
    kind: "issue",
    summary: "Proposal for a cloud metadata service probe in the LLM vulnerability scanner.",
    fallback: "open",
  },
  {
    repo: "docker-hardened-images/catalog",
    number: 462,
    kind: "pull",
    summary: "Kyverno plugin and Trivy images for issue 302 (with pull requests 463 and 464).",
    fallback: "open",
  },
  {
    kind: "discussion",
    label: "OWASP NHI to Agentic Top 10",
    summary: "Cross reference between the Non Human Identity Top 10 and the Agentic Top 10 (issue 43). Feeds a research paper with artifacts.",
    fallback: "discussion",
  },
];
