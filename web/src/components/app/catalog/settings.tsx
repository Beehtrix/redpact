import { useState, useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import type { TestListed } from "@/api/generated/config";
type Command = Pick<TestListed, "name" | "command" | "dir" | "uses"> & Partial<Pick<TestListed, "timeout">>;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mx-auto max-w-2xl p-5 text-sm">
      <p className="mb-1 text-xs text-muted-foreground">Settings</p>
      <h2 className="mb-4 text-lg font-semibold tracking-tight">{title}</h2>
      <div className="divide-y">{children}</div>
    </section>
  );
}
function Row({ label, description, children }: { label: string; description?: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
      <div>
        <p className="font-medium break-all">{label}</p>
        {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
      </div>
      {children}
    </div>
  );
}
export function General({ customLayout = true }: { customLayout?: boolean }) {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const original = root.classList.contains("dark");
    const sync = () => setDark(root.classList.contains("dark"));
    const observer = new MutationObserver(sync);
    sync();
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => {
      observer.disconnect();
      root.classList.toggle("dark", original);
    };
  }, []);
  const [custom, setCustom] = useState(customLayout);
  return (
    <div className="bg-background text-foreground">
      <Section title="General">
        <Row label="Dark mode" description="Appearance on this device">
          <Switch
            aria-label="Dark mode"
            checked={dark}
            onCheckedChange={(value) => document.documentElement.classList.toggle("dark", value)}
          />
        </Row>
        <Row label="Pane sizes" description={custom ? "Custom layout" : "Default layout"}>
          <Button variant="outline" size="sm" disabled={!custom} onClick={() => setCustom(false)}>
            Reset
          </Button>
        </Row>
      </Section>
    </div>
  );
}

export function Repository({ name, path, base, remote }: { name: string; path: string; base: string; remote?: string }) {
  const [forgot, setForgot] = useState(false);
  return (
    <Section title={name}>
      <Row label="Repository">
        <code className="text-xs break-all">{path}</code>
      </Row>
      <Row label="Base branch">
        <Badge variant="secondary">{base}</Badge>
      </Row>
      <Row label="Pull requests" description={remote && !forgot ? "May push to " + remote : "Ask before pushing"}>
        {remote && !forgot && (
          <Button size="sm" variant="outline" onClick={() => setForgot(true)}>
            Forget permission
          </Button>
        )}
      </Row>
    </Section>
  );
}

export function Tests({ repositories }: { repositories: Record<string, Command[]> }) {
  const names = Object.keys(repositories);
  const [selected, setSelected] = useState(names[0]);
  const current = names.includes(selected) ? selected : names[0];
  const tests = repositories[current] ?? [];
  return (
    <Section title="Tests">
      <div role="group" aria-label="Repository" className="flex flex-wrap gap-2 pb-4">
        {names.map((name) => (
          <Button
            key={name}
            size="sm"
            variant={name === current ? "secondary" : "ghost"}
            aria-pressed={name === current}
            onClick={() => setSelected(name)}
          >
            {name}
          </Button>
        ))}
      </div>
      <TestCommands tests={tests} />
    </Section>
  );
}
export function Environment({ names, image }: { names: string[]; image?: string }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <Section title="Environment">
      <Row label="Workspace">
        <code className="text-xs break-all">{image ?? "This machine"}</code>
      </Row>
      <Row label="Local values" description={names.length ? "Only names are shown." : "No local values"}>
        {names.length > 0 && (
          <Button size="sm" variant="outline" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
            {expanded ? "Hide names" : "Show names"}
          </Button>
        )}
      </Row>
      {expanded && (
        <ul className="flex flex-wrap gap-2 py-3">
          {names.map((name) => (
            <li key={name}>
              <Badge variant="outline">{name}</Badge>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

export function TestCommands({ tests }: { tests: Command[] }) {
  return (
    <div className="divide-y">
      {tests.length ? (
        tests.map((test) => (
          <Row
            key={test.name}
            label={test.name}
            description={[test.dir ?? "Repository root", test.timeout, test.uses?.length ? "Uses " + test.uses.join(", ") : ""]
              .filter(Boolean)
              .join(" · ")}
          >
            <code className="rounded-md bg-muted px-2 py-1 text-xs break-all">{test.command}</code>
          </Row>
        ))
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>No tests configured</EmptyTitle>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  );
}
