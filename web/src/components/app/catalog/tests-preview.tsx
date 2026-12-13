import { useState } from "react";
import { ready, running, blocked } from "@/components/work/examples";
import { WorktreeTests } from "@/components/work/test-results";

function summary(id: string) {
  const startedAt = id === "run-41" ? "2026-12-10T09:12:00Z" : "2026-12-10T10:17:00Z";
  return {
    startedAt,
    scope: "full",
    status: id === "run-43" ? "running" : "finished",
    result: id === "run-43" ? undefined : id === "run-41" ? "failed" : "passed",
  } as const;
}
async function read(path: string) {
  if (path.includes("/logs/")) {
    return path.endsWith("/Web") && path.startsWith("runs/run-41/")
      ? "FAIL selection.test.ts\nExpected the selected run to remain active."
      : "All checks passed.";
  }
  return summary(path.split("/")[1]);
}
type Scenario = "passed" | "failed" | "running" | "empty" | "configured" | "loading" | "error" | "history";
export function TestsPreview({ state = "passed" }: { state?: Scenario }) {
  const [history, setHistory] = useState(state === "history");
  const [started, setStarted] = useState(false);
  const [picked, setPicked] = useState("");
  const previous = state === "failed" ? ["run-41"] : state === "empty" || state === "configured" ? [] : ["run-42", "run-41"];
  const active = started || state === "running";
  const ids = active ? ["run-43", ...previous] : previous;
  const current = picked || ids[0];
  const tests =
    current === "run-43"
      ? running.tests
      : current === "run-41"
        ? blocked.tests.map((test) =>
            test.result === "failed"
              ? {
                  ...test,
                  cases: [
                    {
                      status: "failed" as const,
                      name: "restores the selected run",
                      suite: "selection.test.ts",
                      message: "Expected run 41, received run 42.",
                    },
                  ],
                }
              : test,
          )
        : ready.tests;
  return (
    <WorktreeTests
      read={read}
      branch="feat/run-history"
      base="main"
      run={{
        data: current ? { ...summary(current), tests } : undefined,
        loading: !started && state === "loading",
        failed: !started && state === "error",
      }}
      tests={state === "empty" ? [] : ready.tests}
      history={history}
      onHistory={setHistory}
      ids={ids}
      current={current}
      onPick={setPicked}
      running={active}
      busy={state === "empty" || state === "loading"}
      onRun={() => {
        setStarted(true);
        setPicked("");
        setHistory(false);
      }}
    />
  );
}
