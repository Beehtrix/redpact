import { CircleCheck, CircleX, Clock3, CircleHelp } from "lucide-react";
import type { Test, TestState } from "@/api/generated/evidence";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";

const classifications: Record<TestState, string> = {
  healthy: "Healthy",
  new_failure: "New failure",
  broken_on_base: "Also fails on base",
  flaky: "Flaky",
  not_compared: "Not compared",
};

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
export function TestResults({ tests }: { tests: Test[] }) {
  if (!tests.length) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>No tests recorded</EmptyTitle>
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
              <div className="flex flex-wrap gap-3 text-muted-foreground">
                {test.exitCode !== undefined && <span>Exit {test.exitCode}</span>}
                {test.state && <span>{classifications[test.state]}</span>}
                {test.base && <span>Base · {test.base.result}</span>}
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
