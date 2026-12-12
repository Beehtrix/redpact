import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import type { Run } from "@/api/generated/evidence";
import { CircleCheck, CircleX, Clock3, CircleHelp } from "lucide-react";
import type { Test } from "@/api/generated/evidence";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";

function Comparison({ test, base }: { test: Test; base: string }) {
  switch (test.state) {
    case "new_failure":
      return <span>Passed on {base}</span>;
    case "broken_on_base":
      return <span>Also failed on {base}</span>;
    case "flaky":
      return <span>Passed and failed on the same code</span>;
    case "not_compared":
      return <span>No comparison with {base}</span>;
    default:
      return null;
  }
}

function Outcome({ test }: { test: Test }) {
  if (test.status === "running") {
    return (
      <Badge variant="secondary">
        <Spinner aria-hidden="true" />
        Running
      </Badge>
    );
  }
  if (test.status !== "finished") {
    return (
      <Badge variant="secondary">
        <Clock3 aria-hidden="true" />
        {test.status === "queued" ? "Queued" : "Canceled"}
      </Badge>
    );
  }
  if (test.result === "passed") {
    return (
      <Badge variant="secondary">
        <CircleCheck aria-hidden="true" />
        Passed
      </Badge>
    );
  }
  if (test.result === "failed") {
    return (
      <Badge variant="destructive">
        <CircleX aria-hidden="true" />
        Failed
      </Badge>
    );
  }
  return (
    <Badge variant="secondary">
      <CircleHelp aria-hidden="true" />
      {test.result || "No result"}
    </Badge>
  );
}

/** Show recorded outcomes and base comparisons independently of the merge verdict. */
export function TestResults({ tests, base }: { tests: Test[]; base?: string }) {
  if (!tests.length) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>No test results yet</EmptyTitle>
        </EmptyHeader>
      </Empty>
    );
  }
  return (
    <Accordion type="multiple">
      {tests.map((test) => (
        <AccordionItem value={test.name} key={test.name}>
          <AccordionTrigger>
            <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
              <span className="mr-auto wrap-anywhere">{test.name}</span>
              {test.durationMs !== undefined && (
                <span className="text-xs text-muted-foreground tabular-nums">{(test.durationMs / 1000).toFixed(2)} s</span>
              )}
              <Outcome test={test} />
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <div className="flex flex-col gap-2">
              <code className="wrap-anywhere">{test.command}</code>
              <div className="flex flex-wrap gap-3 wrap-anywhere text-muted-foreground">
                {test.exitCode !== undefined && <span>Exit code {test.exitCode}</span>}
                <Comparison test={test} base={base || "the base branch"} />
                {test.base && test.state !== "new_failure" && test.state !== "broken_on_base" && (
                  <span>
                    {base || "Base branch"} · {test.base.result}
                  </span>
                )}
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function WorktreeTests({
  branch,
  base,
  run,
  tests,
  commandsLoading,
  commandsFailed,
  history,
  onHistory,
  ids,
  current,
  onPick,
  running,
  busy,
  onRun,
}: {
  branch: string;
  base?: string;
  run: { data?: Pick<Run, "status" | "tests">; loading: boolean; failed?: boolean };
  tests: Pick<Test, "name" | "command">[];
  commandsLoading?: boolean;
  commandsFailed?: boolean;
  history: boolean;
  onHistory: (open: boolean) => void;
  ids: string[];
  current?: string;
  onPick: (id: string) => void;
  running: boolean;
  busy?: boolean;
  onRun: () => void;
}) {
  return (
    <div className="mx-auto max-w-5xl px-5 py-7 lg:px-10">
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <div className="mr-auto">
          <h1 className="text-xl font-semibold tracking-tight">Tests</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            {run.data ? run.data.status : tests.length + " configured"} · {branch}
          </p>
        </div>
        <Button variant="ghost" size="sm" aria-expanded={history} onClick={() => onHistory(!history)}>
          Run history
        </Button>
        <Button variant="outline" size="sm" disabled={busy || running} onClick={onRun}>
          {running ? "Running…" : "Run all tests"}
        </Button>
      </div>
      {history && (
        <section className="mb-5 flex flex-wrap items-center gap-2 border-y py-2">
          <h2 className="font-semibold">Recent runs</h2>
          {ids.length
            ? ids.map((id) => (
                <Button key={id} variant={id === current ? "secondary" : "ghost"} onClick={() => onPick(id)}>
                  {id}
                </Button>
              ))
            : "No runs yet"}
        </section>
      )}
      <div className="border-y py-2">
        {run.loading || (!run.data && commandsLoading) ? (
          "Loading tests…"
        ) : run.failed ? (
          "Couldn’t load results."
        ) : run.data ? (
          <TestResults tests={run.data.tests ?? []} base={base} />
        ) : commandsFailed ? (
          "Couldn’t load tests."
        ) : tests.length ? (
          <Table aria-label="Configured tests">
            <TableHeader>
              <TableRow>
                <TableHead>Test</TableHead>
                <TableHead>Command</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tests.map((test) => (
                <TableRow key={test.name}>
                  <TableCell className="font-medium">{test.name}</TableCell>
                  <TableCell className="whitespace-normal">
                    <code className="wrap-anywhere text-xs">{test.command}</code>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className="p-5 text-muted-foreground">No tests configured</p>
        )}
      </div>
    </div>
  );
}
