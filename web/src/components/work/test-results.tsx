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
