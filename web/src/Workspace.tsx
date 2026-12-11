import { Button, Chip, Disclosure, Dropdown, Label, SearchField } from "@heroui/react";
import { Bot, ChevronsUpDown, Database, History, ListChecks, Rocket, Settings } from "lucide-react";
import { useState } from "react";
import { useCheckouts, useInbox, useMachine, useProjectAgents, useProjects, useRepoGraph, useReposTests, useStack } from "./api/queries";
import { usesRuntime } from "./api/mode";
import { workGroups, workState } from "./model/inbox";
import { routeHref, type WorkTab } from "./model/route";
import { useRoute, navigate } from "./ui/router";
import { Review } from "./Reviews";

const destinations = [
  { name: "History", icon: History, route: { page: "history", tab: "changes" } },
  { name: "Agents", icon: Bot, route: { page: "agents" } },
  { name: "Infra", icon: Database, route: { page: "infra" } },
  { name: "Set up", icon: ListChecks, route: { page: "setup" } },
] as const;
const tabs: Record<WorkTab, string> = { report: "Report", tests: "Tests", changes: "Diff" };

function HistoryList({ repo }: { repo: string }) {
  const { data, error, loading } = useRepoGraph(repo);
  return (
    <>
      <h3>{data?.repo}</h3>
      <ul>
        {data?.commits.map((c) => (
          <li key={c.sha}>
            <code>{c.sha.slice(0, 7)}</code> {c.message}
          </li>
        ))}
      </ul>
      {error ?? (loading ? "Loading history…" : null)}
    </>
  );
}
function AgentsList({ ids }: { ids: string[] }) {
  const { data, error, loading } = useProjectAgents(ids);
  return (
    <ul>
      {data?.length ? (
        data.map((a) => (
          <li key={a.id}>
            {a.cli} · {a.role} · {a.state}
          </li>
        ))
      ) : (
        <li>{error ?? (loading ? "Loading agents…" : "No agents")}</li>
      )}
    </ul>
  );
}
function MachineSettings({ close }: { close: () => void }) {
  const { data, error } = useMachine();
  return (
    <section className="review">
      <h2>Settings</h2>
      <p>{data ? "Runtime port · " + data.port : (error ?? "Loading settings…")}</p>
      <Button variant="secondary" onPress={close}>
        Close
      </Button>
    </section>
  );
}
export function Reviews() {
  const route = useRoute();
  const projects = useProjects();
  const checkouts = useCheckouts();
  const [chosen, choose] = useState("");
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [searchCollapsed, setSearchCollapsed] = useState<Record<string, boolean>>({});
  function search(value: string) {
    setQuery(value);
    setSearchCollapsed({});
  }
  const [settings, setSettings] = useState(false);
  const current = route.page === "work" ? checkouts.data?.find((c) => c.id === route.checkout) : undefined;
  const known = projects.data?.projects ?? [];
  const project = known.find((p) => p.id === (current?.projectId ?? chosen)) ?? known[0];
  const inbox = useInbox(project?.id);
  const stack = useStack(project?.id);
  const tests = useReposTests(project?.repoIds ?? []);
  const term = query.trim().toLowerCase();
  const rows = (inbox.data?.rows ?? []).filter((r) => [r.branch, r.repo].some((v) => v.toLowerCase().includes(term)));
  const groups = workGroups(rows);
  const offline = Boolean(projects.error);
  const down = stack.data?.services.filter((s) => s.state === "down").length ?? 0;
  const missing = tests.data?.filter((r) => !r.found).length ?? 0;
  const heading = destinations.find((d) => d.route.page === route.page)?.name ?? "Get started";
  return (
    <main className="workspace">
      <aside>
        <nav className="worktree-nav" aria-label="Workspace">
          {project ? (
            <Dropdown>
              <Button className="project-trigger" variant="tertiary" aria-label={"Switch project: " + project.name}>
                <span>
                  <strong>{project.name}</strong>
                  <small>
                    {project.repoIds.length} {project.repoIds.length === 1 ? "repository" : "repositories"}
                  </small>
                </span>
                <ChevronsUpDown size={16} />
              </Button>
              <Dropdown.Popover>
                <Dropdown.Menu
                  aria-label="Project menu"
                  onAction={(key) => {
                    if (key === "settings") {
                      setSettings(true);
                      return;
                    }
                    choose(String(key).slice(2));
                    search("");
                    setSettings(false);
                    navigate({ page: "history", tab: "changes" });
                  }}
                >
                  {known.map((p) => (
                    <Dropdown.Item id={"p:" + p.id} key={p.id} textValue={p.name}>
                      <Label>{p.name}</Label>
                    </Dropdown.Item>
                  ))}
                  <Dropdown.Item id="settings" textValue="Settings">
                    <Settings size={14} />
                    Settings
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
          ) : (
            <h1>Redpact</h1>
          )}
          <div className="workspace-links" onClick={() => setSettings(false)}>
            {(!project || route.page === "start") && (
              <a href="#/start">
                <Rocket />
                Get started
              </a>
            )}
            {destinations.map((d) => (
              <a key={d.name} href={routeHref(d.route)} aria-current={!settings && d.route.page === route.page ? "page" : undefined}>
                <d.icon />
                {d.name}
                <small>
                  {d.route.page === "infra" && down ? down + " down" : d.route.page === "setup" && missing ? missing + " missing" : ""}
                </small>
              </a>
            ))}
          </div>
          <SearchField aria-label="Find worktree" value={query} onChange={search}>
            <SearchField.Group>
              <SearchField.SearchIcon />
              <SearchField.Input placeholder="Find worktree…" />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
          <div className="workspace-groups">
            {groups.map((g) => (
              <Disclosure
                key={g.group}
                isExpanded={!(term ? searchCollapsed : collapsed)[g.group]}
                onExpandedChange={(expanded) => {
                  const update = term ? setSearchCollapsed : setCollapsed;
                  update((previous) => ({ ...previous, [g.group]: !expanded }));
                }}
              >
                <Disclosure.Heading level={3}>
                  <Disclosure.Trigger className="group-trigger">
                    {g.title}
                    <span className="group-count">{g.rows.length}</span>
                    <Disclosure.Indicator />
                  </Disclosure.Trigger>
                </Disclosure.Heading>
                <Disclosure.Content>
                  {g.rows.map((r) => {
                    const state = workState(r);
                    const active = route.page === "work" && route.checkout === r.checkoutId;
                    const prefix = r.branch.lastIndexOf("/") + 1;
                    return (
                      <a
                        key={r.checkoutId}
                        href={routeHref(active ? route : { page: "work", checkout: r.checkoutId, tab: state.tab })}
                        onClick={() => setSettings(false)}
                        aria-current={active && !settings ? "page" : undefined}
                        title={r.branch + " · " + state.label}
                      >
                        <span className={"state-dot tone-" + state.tone} role="img" aria-label={state.label} />
                        <span className="side-branch">
                          <span>{r.branch.slice(0, prefix)}</span>
                          {r.branch.slice(prefix)}
                        </span>
                        {state.note && (
                          <Chip size="sm" variant="soft">
                            {state.note}
                          </Chip>
                        )}
                      </a>
                    );
                  })}
                </Disclosure.Content>
              </Disclosure>
            ))}
            {inbox.error ?? (term && !groups.length ? "No matching worktrees" : null)}
          </div>
          {!project && (
            <Button variant="ghost" onPress={() => setSettings(true)}>
              Settings
            </Button>
          )}
          {offline ? "Runtime unreachable" : !usesRuntime(import.meta.env) && <small>Sample data</small>}
        </nav>
      </aside>
      {settings ? (
        <MachineSettings close={() => setSettings(false)} />
      ) : current && route.page === "work" ? (
        <Review
          key={current.id}
          checkout={current}
          tab={tabs[route.tab]}
          onTab={(name) => {
            const tab = (Object.keys(tabs) as WorkTab[]).find((k) => tabs[k] === name);
            if (tab) {
              navigate({ ...route, tab });
            }
          }}
        />
      ) : (
        <section className="review">
          <h2>{route.page === "work" ? "Worktree" : heading}</h2>
          {route.page === "work" && (checkouts.error ?? (checkouts.loading ? "Loading worktree…" : "Worktree unavailable"))}
          {route.page === "history" && project?.repoIds.map((id) => <HistoryList key={id} repo={id} />)}
          {route.page === "agents" && (
            <AgentsList ids={(checkouts.data ?? []).filter((c) => c.projectId === project?.id).map((c) => c.id)} />
          )}
          {route.page === "infra" &&
            (stack.error ??
              (stack.data?.services.length ? (
                <ul>
                  {stack.data.services.map((s) => (
                    <li key={s.name}>
                      {s.name} · {s.state}
                    </li>
                  ))}
                </ul>
              ) : stack.loading ? (
                "Loading services…"
              ) : (
                "No services"
              )))}
          {route.page === "setup" &&
            (tests.error ??
              project?.repoIds.map((id, i) => (
                <p key={id}>
                  {projects.data?.repos.find((r) => r.id === id)?.name ?? id} ·{" "}
                  {tests.data?.[i] ? (tests.data[i].found ? tests.data[i].tests.length + " tests" : "Settings missing") : "Loading…"}
                </p>
              )))}
          {route.page === "start" && (
            <p>
              Connect a repository with <code>redpact connect</code>.
            </p>
          )}
        </section>
      )}
    </main>
  );
}
