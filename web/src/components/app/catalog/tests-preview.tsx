import { useState } from "react";
import { ready, running, blocked } from "@/components/work/examples";
import { WorktreeTests } from "@/components/work/test-results";

type Scenario = "passed" | "failed" | "running" | "empty" | "configured" | "loading" | "error" | "history";
export function TestsPreview({ state = "passed" }: { state?: Scenario }) {
  const [history, setHistory] = useState(state === "history");
  const [started, setStarted] = useState(false);
  const [picked, setPicked] = useState("");
  const previous = state === "failed" ? ["run-41"] : state === "empty" || state === "configured" ? [] : ["run-42", "run-41"];
  const active = started || state === "running";
  const ids = active ? ["run-43", ...previous] : previous;
  const current = picked || ids[0];
  const tests = current === "run-43" ? running.tests : current === "run-41" ? blocked.tests : ready.tests;
  return (
    <WorktreeTests
      branch="feat/run-history"
      base="main"
      run={{
        data: current ? { status: current === "run-43" ? "running" : "finished", tests } : undefined,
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
