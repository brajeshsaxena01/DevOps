import snapshot from "@/data/stats-snapshot.json";

/**
 * Public LeetCode and GitHub numbers, read when the site is built.
 * The site is static, so they refresh on every build; if either site can't be
 * reached, the last saved snapshot is used instead.
 */

export type Count = { name: string; solved: number; total?: number };

export type Stats = {
  fetchedAt: string;
  leetcode: {
    username: string;
    solved: number;
    total: number;
    difficulty: Count[];
    topics: Count[];
    languages: Count[];
  };
  github: {
    username: string;
    repos: number;
    since: number;
    languages: Count[];
    lastPush: string;
  };
};

const TIMEOUT = 8000;
const query = `query($u: String!) {
  matchedUser(username: $u) {
    submitStatsGlobal { acSubmissionNum { difficulty count } }
    languageProblemCount { languageName problemsSolved }
    tagProblemCounts {
      advanced { tagName problemsSolved }
      intermediate { tagName problemsSolved }
      fundamental { tagName problemsSolved }
    }
  }
  allQuestionsCount { difficulty count }
}`;

type Tag = { tagName: string; problemsSolved: number };

async function leetcode(username: string): Promise<Stats["leetcode"]> {
  const response = await fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json", Referer: "https://leetcode.com" },
    body: JSON.stringify({ query, variables: { u: username } }),
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!response.ok) throw new Error(`LeetCode ${response.status}`);
  const { data } = await response.json();
  const user = data?.matchedUser;
  if (!user) throw new Error("LeetCode user not found");

  const solvedBy = new Map<string, number>(
    user.submitStatsGlobal.acSubmissionNum.map((d: { difficulty: string; count: number }) => [d.difficulty, d.count]),
  );
  const totalBy = new Map<string, number>(
    data.allQuestionsCount.map((d: { difficulty: string; count: number }) => [d.difficulty, d.count]),
  );
  const tags: Tag[] = [...user.tagProblemCounts.fundamental, ...user.tagProblemCounts.intermediate, ...user.tagProblemCounts.advanced];

  return {
    username,
    solved: solvedBy.get("All") ?? 0,
    total: totalBy.get("All") ?? 0,
    difficulty: ["Easy", "Medium", "Hard"].map((name) => ({ name, solved: solvedBy.get(name) ?? 0, total: totalBy.get(name) ?? 0 })),
    topics: tags
      .sort((a, b) => b.problemsSolved - a.problemsSolved)
      .slice(0, 8)
      .map((t) => ({ name: t.tagName, solved: t.problemsSolved })),
    languages: user.languageProblemCount
      .sort((a: { problemsSolved: number }, b: { problemsSolved: number }) => b.problemsSolved - a.problemsSolved)
      .map((l: { languageName: string; problemsSolved: number }) => ({ name: l.languageName, solved: l.problemsSolved })),
  };
}

async function github(username: string): Promise<Stats["github"]> {
  const get = async (path: string) => {
    const response = await fetch(`https://api.github.com${path}`, {
      headers: { Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(TIMEOUT),
    });
    if (!response.ok) throw new Error(`GitHub ${response.status}`);
    return response.json();
  };
  const [user, repos] = await Promise.all([get(`/users/${username}`), get(`/users/${username}/repos?per_page=100&type=owner`)]);
  const own = (repos as { fork: boolean; language: string | null; pushed_at: string }[]).filter((r) => !r.fork);
  const counts = new Map<string, number>();
  for (const { language } of own) if (language) counts.set(language, (counts.get(language) ?? 0) + 1);

  return {
    username,
    repos: user.public_repos,
    since: new Date(user.created_at).getFullYear(),
    languages: [...counts].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, solved]) => ({ name, solved })),
    lastPush: own.map((r) => r.pushed_at).sort().at(-1) ?? user.updated_at,
  };
}

export async function getStats(): Promise<Stats> {
  const fallback = snapshot as Stats;
  const [lc, gh] = await Promise.allSettled([leetcode(fallback.leetcode.username), github(fallback.github.username)]);
  for (const result of [lc, gh]) if (result.status === "rejected") console.warn("Stats: using snapshot,", result.reason);
  const fresh = lc.status === "fulfilled" || gh.status === "fulfilled";
  return {
    fetchedAt: fresh ? new Date().toISOString() : fallback.fetchedAt,
    leetcode: lc.status === "fulfilled" ? lc.value : fallback.leetcode,
    github: gh.status === "fulfilled" ? gh.value : fallback.github,
  };
}
