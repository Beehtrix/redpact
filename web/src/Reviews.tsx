import { Chip, Header, ListBox, SearchField, Tabs } from "@heroui/react";
import { GitBranch, GitMerge } from "lucide-react";
import { useState } from "react";
import { useChanges, useCheckouts, useReport, useRun } from "./api/queries";
import type { Checkout } from "./api/types";
import { lineDiff } from "./model/diff";
import { reportDocument } from "./model/reportDocument";

function ReportPanel({ id }: { id: string }) {
  const { data, loading, error } = useReport(id);
  if (!data?.summary) {
    return <p>{error ?? (loading ? "Loading report…" : "No report")}</p>;
  }
  const { text, format } = data.summary;
  if (format === "text") {
    return <pre>{text}</pre>;
  }
  return (
    <iframe
      title="Work report"
      sandbox="allow-scripts"
      srcDoc={reportDocument(text, format, "light", { version: data.version, state: data.state, facts: data.facts, changes: null })}
    />
  );
}

function TestsPanel({ runId }: { runId: string | null }) {
  const { data, loading, error } = useRun(runId);
  if (!data?.tests.length) {
    return <p>{error ?? (loading ? "Loading tests…" : "No tests")}</p>;
  }
  return (
    <ul>
      {data.tests.map((t) => (
        <li key={t.name}>
          {t.name} <Chip size="sm">{t.exitCode === undefined ? t.status : t.exitCode === 0 ? "Passed" : "Failed"}</Chip>
        </li>
      ))}
    </ul>
  );
}

function DiffPanel({ id }: { id: string }) {
  const { data, loading, error } = useChanges(id);
  const [path, setPath] = useState("");
  if (!data?.length) {
    return <p>{error ?? (loading ? "Loading changes…" : "No changed files")}</p>;
  }
  const file = data.find((f) => f.path === path) ?? data[0];
  return (
    <>
      <label>
        Changed file{" "}
        <select value={file.path} onChange={(event) => setPath(event.target.value)}>
          {data.map((f) => (
            <option key={f.path}>{f.path}</option>
          ))}
        </select>
      </label>
      <pre>
        {lineDiff(file.old, file.new)
          .flatMap((h) => h.lines.map((l) => (l.kind === "add" ? "+" : l.kind === "del" ? "−" : " ") + l.text))
          .join("\n")}
      </pre>
    </>
  );
}

function Review({ checkout }: { checkout: Checkout }) {
  return (
    <section className="review">
      <h2>{checkout.branch}</h2>
      <p className="branch">
        <GitBranch size={16} aria-hidden="true" />
        {checkout.base && <>{checkout.base} ← </>}
        {checkout.branch}
      </p>
      <Tabs>
        <Tabs.List aria-label="Review views">
          {["Report", "Tests", "Diff"].map((view) => (
            <Tabs.Tab id={view} key={view}>
              {view}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        <Tabs.Panel id="Report">
          <ReportPanel id={checkout.id} />
        </Tabs.Panel>
        <Tabs.Panel id="Tests">
          <TestsPanel runId={checkout.lastRunId} />
        </Tabs.Panel>
        <Tabs.Panel id="Diff">
          <DiffPanel id={checkout.id} />
        </Tabs.Panel>
      </Tabs>
    </section>
  );
}

function WorktreeSidebar({ checkouts, selected, select }: { checkouts: Checkout[]; selected?: string; select: (id: string) => void }) {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const visible = checkouts.filter((c) => [c.branch, c.repo].some((value) => value.toLowerCase().includes(term)));
  const groups = [
    { name: "Open", rows: visible.filter((c) => c.delivery?.state !== "merged"), Icon: GitBranch },
    { name: "Merged", rows: visible.filter((c) => c.delivery?.state === "merged"), Icon: GitMerge },
  ];
  return (
    <aside>
      <nav aria-label="Worktrees" className="worktree-nav">
        <h1>Reviews</h1>
        <SearchField aria-label="Find worktree" value={query} onChange={setQuery}>
          <SearchField.Group>
            <SearchField.SearchIcon />
            <SearchField.Input placeholder="Find worktree…" />
            <SearchField.ClearButton />
          </SearchField.Group>
        </SearchField>
        {visible.length > 0 && (
          <ListBox
            aria-label="Worktrees"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={selected ? [selected] : []}
            onSelectionChange={(keys) => {
              if (keys !== "all") {
                const [key] = keys;
                if (key !== undefined) {
                  select(String(key));
                }
              }
            }}
          >
            {groups
              .filter((g) => g.rows.length > 0)
              .map(({ name, rows, Icon }) => (
                <ListBox.Section key={name}>
                  <Header>
                    {name} <span>{rows.length}</span>
                  </Header>
                  {rows.map((c) => (
                    <ListBox.Item key={c.id} id={c.id} textValue={c.branch}>
                      <Icon size={16} aria-hidden="true" />
                      <div className="worktree-name">
                        <strong title={c.branch}>{c.branch}</strong>
                        <small>{c.repo.split("/").pop()}</small>
                      </div>
                    </ListBox.Item>
                  ))}
                </ListBox.Section>
              ))}
          </ListBox>
        )}
        {term && !visible.length && <p role="status">No matching worktrees</p>}
      </nav>
    </aside>
  );
}

export function Reviews() {
  const { data, loading, error } = useCheckouts();
  const [id, select] = useState("");
  const current = data?.find((c) => c.id === id) ?? data?.[0];
  return (
    <main className="workspace">
      <WorktreeSidebar checkouts={data ?? []} selected={current?.id} select={select} />
      {current ? (
        <Review key={current.id} checkout={current} />
      ) : (
        <p role="status">{error ?? (loading ? "Loading worktrees…" : "No worktrees")}</p>
      )}
    </main>
  );
}
