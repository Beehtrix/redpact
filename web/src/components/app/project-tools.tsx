import { PageToolbar } from "./page-toolbar";
import { useCallback, useState } from "react";
import type { Checkout } from "@/api/generated/evidence";
import type { Stack } from "@/api/generated/checkout";
import type { Listing } from "@/api/generated/config";
import type { DiagramView } from "@/api/generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Spinner } from "@/components/ui/spinner";
import { Field, FieldLabel, FieldDescription } from "@/components/ui/field";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectTrigger, SelectContent, SelectValue, SelectGroup, SelectItem } from "@/components/ui/select";
import type { Tree, Workspace } from "./navigation";
import { useResource, type Read, type Write } from "./resource";
import { Services, Diagram } from "./catalog/infra";
import { SetupEditor } from "./setup-editor";
import { TestCommands } from "./catalog/settings";

type ConnectProps = { write: Write; onConnected: (projectId: string) => void };
export function ConnectRepository({ write, onConnected, embedded = false }: ConnectProps & { embedded?: boolean }) {
  const [path, setPath] = useState("");
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState(false);
  const [connected, setConnected] = useState("");
  async function connect() {
    if (!path.trim() || pending) {
      return;
    }
    setPending(true);
    setFailure(false);
    setConnected("");
    try {
      const checkout = (await write("checkouts", { dir: path.trim() })) as Checkout;
      if (!checkout?.id || !checkout.projectId) {
        throw new Error("Missing checkout");
      }
      setConnected(path.trim());
      setPath("");
      onConnected(checkout.projectId);
    } catch {
      setFailure(true);
    } finally {
      setPending(false);
    }
  }
  return (
    <form
      className={embedded ? "flex flex-col gap-3 py-3 text-sm" : "mx-auto flex max-w-lg flex-col gap-4 px-6 py-12 text-sm"}
      onSubmit={(e) => {
        e.preventDefault();
        void connect();
      }}
    >
      {!embedded && <h2 className="text-xl font-semibold">No projects yet</h2>}
      <Field data-invalid={failure}>
        <FieldLabel htmlFor={embedded ? "settings-path" : "start-path"}>Repository path</FieldLabel>
        <Input
          id={embedded ? "settings-path" : "start-path"}
          autoComplete="off"
          value={path}
          disabled={pending}
          aria-invalid={failure}
          placeholder="~/projects/redpact"
          onChange={(e) => {
            setPath(e.target.value);
            setFailure(false);
            setConnected("");
          }}
        />
        <FieldDescription>Enter a folder inside a local Git repository.</FieldDescription>
      </Field>
      {failure && (
        <p role="alert" className="text-destructive">
          Couldn’t connect this repository. Check the folder path and Git installation.
        </p>
      )}
      {connected && (
        <p role="status" className="break-all">
          Connected {connected}
        </p>
      )}
      <Button type="submit" className="self-end" disabled={!path.trim() || pending}>
        {pending && <Spinner />}
        {pending ? "Connecting…" : "Add repository"}
      </Button>
    </form>
  );
}

type ProjectProps = { project?: Workspace; read: Read };
export function Infrastructure({ project, read, revision = 0 }: ProjectProps & { revision?: number }) {
  const [retry, setRetry] = useState(0);
  const [view, setView] = useState("services");
  const prefix = project ? "projects/" + encodeURIComponent(project.id) : "";
  const stack = useResource<Stack>(read, prefix && prefix + "/stack", revision + retry);
  const diagramRead = useCallback(
    async (path: string, signal: AbortSignal) => {
      try {
        return await read(path, signal);
      } catch (error) {
        if (error instanceof Error && "status" in error && error.status === 404) {
          return null;
        }
        throw error;
      }
    },
    [read],
  );
  const diagram = useResource<DiagramView | null>(diagramRead, prefix && view === "diagram" ? prefix + "/diagram" : "", revision + retry);
  if (!project) {
    return <p>No project selected</p>;
  }
  const refresh = (
    <Button variant="outline" size="sm" onClick={() => setRetry((n) => n + 1)}>
      Check again
    </Button>
  );
  return (
    <Tabs value={view} onValueChange={setView} className="h-full min-h-0 gap-0">
      <PageToolbar>
        <TabsList aria-label="Infrastructure">
          <TabsTrigger value="services">Services</TabsTrigger>
          <TabsTrigger value="diagram">Diagram</TabsTrigger>
        </TabsList>
      </PageToolbar>
      <TabsContent value="services" className="min-h-0 overflow-auto">
        {stack.loading ? (
          <Spinner aria-label="Loading services" />
        ) : !stack.data?.services ? (
          <div role="alert" className="flex items-center gap-3 p-4">
            Couldn’t load services. {refresh}
          </div>
        ) : (
          <Services services={stack.data.services} />
        )}
      </TabsContent>
      <TabsContent value="diagram" className="min-h-0 overflow-auto">
        {diagram.loading ? (
          <Spinner aria-label="Loading diagram" />
        ) : diagram.failed ? (
          <div role="alert" className="flex items-center gap-3 p-4">
            Couldn’t load diagram. {refresh}
          </div>
        ) : (
          <Diagram url={diagram.data?.url} />
        )}
      </TabsContent>
    </Tabs>
  );
}

export function ProjectSettings({
  project,
  read,
  dark,
  onDark,
  trees = [],
  write,
  onConnected,
}: ProjectProps & Partial<ConnectProps> & { dark: boolean; onDark: (value: boolean) => void; trees?: Tree[] }) {
  const [selected, pick] = useState("");
  const [revision, refresh] = useState(0);
  const [section, setSection] = useState("general");
  const repos = project?.repos.filter((repo) => repo.known) ?? [];
  const repo = repos.find((r) => r.id === selected) ?? repos[0];
  const prefix = repo && section !== "general" ? "repos/" + encodeURIComponent(repo.id) : "";
  const listing = useResource<Listing>(read, prefix && prefix + "/tests", revision);
  const local = useResource<{ names?: string[] }>(read, prefix && section === "environment" ? prefix + "/localValues" : "", revision);
  const config = listing.data;
  const names = local.data?.names;
  const checkoutTrees = trees.filter((t) => t.repoId === repo?.id);
  return (
    <Tabs value={section} onValueChange={setSection} className="min-w-0 text-sm">
      <TabsList aria-label="Settings" className="max-w-full">
        <TabsTrigger value="general">General</TabsTrigger>
        {repo && (
          <>
            <TabsTrigger value="tests">Tests</TabsTrigger>
            <TabsTrigger value="environment">Environment</TabsTrigger>
          </>
        )}
      </TabsList>
      <TabsContent value="general" className="divide-y">
        <Field orientation="horizontal" className="py-4">
          <FieldLabel htmlFor="appearance">Dark mode</FieldLabel>
          <Switch id="appearance" checked={dark} onCheckedChange={onDark} />
        </Field>
        {project && (
          <div className="py-4">
            <h3 className="mb-2 font-medium">{project.name}</h3>
            {project.repos.map((item) => (
              <div key={item.id} className="flex flex-wrap justify-between gap-2 py-1 text-sm">
                <span className="break-all">{item.name}</span>
                <span className="text-muted-foreground">{item.known ? "Connected" : "Not connected"}</span>
              </div>
            ))}
          </div>
        )}
        {write && onConnected && <ConnectRepository embedded write={write} onConnected={onConnected} />}
      </TabsContent>
      {section !== "general" && repo && (
        <div className="flex flex-wrap items-center gap-3 pt-3">
          <Select value={repo.id} onValueChange={pick}>
            <SelectTrigger aria-label="Repository">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {repos.map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    {r.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Button size="sm" variant="ghost" onClick={() => refresh((n) => n + 1)}>
            Refresh
          </Button>
        </div>
      )}
      {listing.loading && <Spinner aria-label="Loading settings" />}
      {listing.failed && <p role="alert">Couldn’t load repository settings.</p>}
      <TabsContent value="tests">
        {config && (
          <>
            {config.found && !config.valid && (
              <p role="alert" className="text-destructive">
                Invalid settings
              </p>
            )}
            <TestCommands tests={config.tests ?? []} />
            {write && checkoutTrees.length > 0 && (
              <SetupEditor key={repo?.id} trees={checkoutTrees} write={write} onApplied={() => refresh((n) => n + 1)} />
            )}
          </>
        )}
      </TabsContent>
      <TabsContent value="environment" className="flex flex-col gap-3 py-3">
        {config && (
          <>
            <h3 className="font-medium">Workspace</h3>
            <code className="text-xs break-all">{config.workspace?.image ?? "This machine"}</code>
          </>
        )}
        <h3 className="font-medium">Local value names</h3>
        {local.loading ? (
          <Spinner aria-label="Loading names" />
        ) : local.failed ? (
          <p role="alert">Couldn’t load names.</p>
        ) : names?.length ? (
          <ul>
            {names.map((name) => (
              <li key={name} className="font-mono text-xs break-all">
                {name}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">No local values</p>
        )}
      </TabsContent>
    </Tabs>
  );
}
