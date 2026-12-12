import { useState } from "react";
import { FileCode2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsContent, TabsTrigger } from "@/components/ui/tabs";
import { FileDiff } from "./file-diff";
import { readApi, useResource, type Read } from "./resource";
import type { Graph, Commit, Tree, File, Changes } from "@/api/generated/git";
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

export function GitGraph({ graph, read = readApi }: { graph: Graph; read?: Read }) {
  const [selection, select] = useState("");
  const current = graph.commits?.find((c) => c.sha === selection);
  const branches = graph.branches ?? [];
  const commits = graph.commits ?? [];
  if (!commits.length) {
    return <p>No commits yet</p>;
  }
  const rows = layout(commits);
  const x = (lane: number) => 12 + lane * 18;
  const width = x(Math.max(...rows.map((row) => row.lane))) + 12;
  return (
    <div className="min-w-0 text-sm">
      <div className={current ? "max-h-[40dvh] overflow-auto" : "overflow-x-auto"}>
        <ol aria-label="Git graph" className="relative min-w-full" style={{ minWidth: width + 200 }}>
          {rows.map(({ commit, lane, edges }, index) => {
            const refs = branches.filter((b) => !b.remote && b.sha === commit.sha);
            return (
              <li
                key={commit.sha}
                className="relative flex h-16 items-center gap-4 rounded-md hover:bg-accent/50 has-aria-pressed:bg-accent"
              >
                <button
                  type="button"
                  className="absolute inset-0 z-10 rounded-md focus-visible:outline-ring"
                  aria-pressed={selection === commit.sha}
                  aria-label={commit.message + " · " + commit.sha.slice(0, 7)}
                  onClick={() => select(current === commit ? "" : commit.sha)}
                />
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
      {current && <CommitDetail key={graph.repoId + current.sha} read={read} repoId={graph.repoId} commit={current} />}
    </div>
  );
}

type RepositoryView = { read: Read; path: string };

export function CommitDetail({
  read,
  repoId,
  commit,
  initial = "Commit",
}: {
  read: Read;
  repoId: string;
  commit: Commit;
  initial?: "Commit" | "Changes" | "File tree";
}) {
  const path = commit.sha.startsWith("wip:")
    ? "checkouts/" + encodeURIComponent(commit.sha.slice(4))
    : "repos/" + encodeURIComponent(repoId) + "/commits/" + encodeURIComponent(commit.sha);
  return (
    <Tabs defaultValue={initial} className="mt-3 border-t pt-3">
      <TabsList aria-label="Commit details">
        {["Changes", "File tree", "Commit"].map((tab) => (
          <TabsTrigger key={tab} value={tab}>
            {tab}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="Changes">
        <CommitChanges path={path} read={read} />
      </TabsContent>
      <TabsContent value="File tree">
        <FileViewer path={path} read={read} />
      </TabsContent>
      <TabsContent value="Commit" className="space-y-4 px-1 py-3">
        <h2 className="text-base font-semibold wrap-anywhere">{commit.message}</h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 wrap-anywhere [&_dt]:text-muted-foreground">
          <dt>Author</dt>
          <dd>{commit.author}</dd>
          <dt>Date</dt>
          <dd>
            <time dateTime={commit.at}>{commit.at.slice(0, 10)}</time>
          </dd>
          <dt>Commit</dt>
          <dd className="font-mono text-xs">{commit.sha}</dd>
          {!!commit.parents?.length && (
            <>
              <dt>Parents</dt>
              <dd className="font-mono text-xs">{commit.parents.join(", ")}</dd>
            </>
          )}
        </dl>
      </TabsContent>
    </Tabs>
  );
}

function CommitChanges({ read, path }: RepositoryView) {
  const changes = useResource<Changes>(read, path + "/changes", 0);
  if (changes.loading) {
    return <p>Loading changes…</p>;
  }
  if (!changes.data) {
    return <p role="alert">Couldn’t load changes.</p>;
  }
  if (!changes.data.files?.length) {
    return <p>No changes</p>;
  }
  return (
    <div className="space-y-2 py-2">
      {changes.data.files.map((file, i) => (
        <FileDiff file={file} key={file.path} initial={i === 0} />
      ))}
      {changes.data.truncated && <p>Some changes aren’t shown.</p>}
    </div>
  );
}

export function FileViewer({ read, path }: RepositoryView) {
  const tree = useResource<Tree>(read, path + "/tree", 0);
  const [picked, pick] = useState("");
  const files = tree.data?.paths ?? [];
  const file = files.includes(picked) ? picked : files[0];
  const content = useResource<File>(read, file ? path + "/files/" + file.split("/").map(encodeURIComponent).join("/") : "", 0);
  if (tree.loading) {
    return <p>Loading files…</p>;
  }
  if (!tree.data) {
    return <p role="alert">Couldn’t load files.</p>;
  }
  if (!file) {
    return <p>No files</p>;
  }
  return (
    <div className="grid min-w-0 gap-3 py-2 text-sm sm:grid-cols-[minmax(12rem,25%)_1fr]">
      <nav aria-label="Commit files" className="max-h-96 overflow-auto">
        {files.map((name) => (
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start aria-pressed:bg-accent"
            aria-pressed={file === name}
            key={name}
            onClick={() => pick(name)}
            title={name}
          >
            <FileCode2 />
            <span className="truncate">{name}</span>
          </Button>
        ))}
        {tree.data.truncated && <p>Some files aren’t shown.</p>}
      </nav>
      <section aria-label="File contents" className="min-w-0 rounded-lg border">
        <h3 className="truncate border-b bg-muted/40 px-3 py-2 text-xs font-medium" title={file}>
          {file}
        </h3>
        <div className="max-h-96 overflow-auto p-3 text-xs">
          {content.loading ? (
            "Loading file…"
          ) : !content.data?.lines ? (
            "File unavailable"
          ) : content.data.lines.length ? (
            <pre>{content.data.lines.join("\n")}</pre>
          ) : (
            "Empty file"
          )}
        </div>
      </section>
    </div>
  );
}
