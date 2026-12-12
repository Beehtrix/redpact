import type { Graph } from "@/api/generated/git";
import { Badge } from "@/components/ui/badge";

// Git returns children before parents. Reserve a lane until its commit appears.
function layout(commits: Graph["commits"]) {
  let lanes: string[] = [];
  return commits.map((commit) => {
    if (!lanes.includes(commit.sha)) {
      lanes.push(commit.sha);
    }
    const lane = lanes.indexOf(commit.sha);
    const next = lanes.filter((sha) => sha !== commit.sha);
    const parents = commit.parents ?? [];
    next.splice(lane, 0, ...parents.filter((sha) => !next.includes(sha)));
    const edges = lanes.flatMap((sha, from) =>
      (sha === commit.sha ? parents : [sha]).map((target) => ({ from, to: next.indexOf(target) })),
    );
    lanes = next;
    return { commit, lane, edges };
  });
}

export function GitGraph({ graph }: { graph: Graph }) {
  const branches = graph.branches ?? [];
  const commits = graph.commits ?? [];
  if (!commits.length) {
    return <p>No commits yet</p>;
  }
  const rows = layout(commits);
  const x = (lane: number) => 12 + lane * 18;
  const width = x(Math.max(...rows.map((row) => row.lane))) + 12;
  return (
    <div className="overflow-x-auto">
      <ol aria-label="Git graph" className="relative min-w-full" style={{ minWidth: width + 200 }}>
        {rows.map(({ commit, lane, edges }, index) => {
          const refs = branches.filter((b) => !b.remote && b.sha === commit.sha);
          return (
            <li key={commit.sha} className="flex h-16 items-center gap-4">
              <svg aria-hidden="true" width={width} height="64" className="shrink-0 overflow-visible">
                {index + 1 < rows.length &&
                  edges.map(({ from, to }, i) => (
                    <path
                      key={i}
                      d={"M" + x(from) + " 32 C" + x(from) + " 72 " + x(to) + " 56 " + x(to) + " 96"}
                      stroke={from === 0 ? "var(--primary)" : "var(--chart-2)"}
                      strokeWidth={2}
                      fill="none"
                    />
                  ))}
                <circle cx={x(lane)} cy={32} r={5} fill="var(--card)" stroke="var(--primary)" strokeWidth={2.5} />
              </svg>
              <div className="flex h-full min-w-0 flex-1 items-center gap-4 border-b">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-2">
                    {refs.length > 0 && (
                      <Badge variant="secondary" title={refs.map((b) => b.name).join(", ")} className="max-w-full sm:max-w-[45%]">
                        <span className="truncate">
                          {refs[0].name}
                          {refs.length > 1 ? " +" + (refs.length - 1) : ""}
                        </span>
                      </Badge>
                    )}
                    <span className="max-w-full truncate font-medium" title={commit.message}>
                      {commit.message}
                    </span>
                  </div>
                  <p className="mt-1 hidden truncate text-xs sm:block text-muted-foreground">
                    {commit.author} · <code>{commit.sha.slice(0, 7)}</code>
                  </p>
                </div>
                <time className="hidden text-xs text-muted-foreground tabular-nums sm:block" dateTime={commit.at}>
                  {commit.at.slice(0, 10)}
                </time>
              </div>
            </li>
          );
        })}
      </ol>
      {graph.truncated && <p className="pt-4 text-xs text-muted-foreground">Older commits aren’t shown.</p>}
    </div>
  );
}
