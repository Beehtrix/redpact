import { useState } from "react";
import { Check, CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import type { SetupCheckedTest } from "@/api/generated/api";

export function Setup({ tests, existing = false, onApplied }: { tests: SetupCheckedTest[]; existing?: boolean; onApplied?: () => void }) {
  const [stage, setStage] = useState<"proposal" | "checked" | "applied">("proposal");
  const [keep, setKeep] = useState(false);
  const [replace, setReplace] = useState(false);
  const broken = tests.some((test) => test.result !== "passed" && test.result !== "failed");
  const count = tests.filter((test) => test.result === "failed").length;
  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-5 p-5 text-sm">
      <h2 className="text-lg font-semibold tracking-tight">Set up tests</h2>
      {stage === "applied" ? (
        <Alert>
          <Check />
          <AlertTitle>Settings applied</AlertTitle>
          <AlertDescription>.redpact/settings.json</AlertDescription>
        </Alert>
      ) : (
        <>
          <p className="text-muted-foreground">Check the proposed commands before applying them to this repository.</p>
          <ul className="divide-y rounded-xl border px-4">
            {tests.map((test) => (
              <li key={test.name} className="py-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{test.name}</span>
                  {stage === "checked" && (
                    <Badge variant={test.result === "passed" ? "secondary" : "destructive"}>
                      {test.result === "passed" ? "Passed" : test.result === "failed" ? "Failed" : "Couldn’t run"}
                    </Badge>
                  )}
                </div>
                <code className="text-xs text-muted-foreground">{test.command}</code>
                {stage === "checked" && test.result !== "passed" && (
                  <pre className="mt-2 overflow-auto rounded-md bg-muted p-3 text-xs">{test.logTail}</pre>
                )}
              </li>
            ))}
          </ul>
          {stage === "proposal" ? (
            <Button className="self-end" disabled={!tests.length} onClick={() => setStage("checked")}>
              Check settings
            </Button>
          ) : (
            <FieldGroup>
              {broken && (
                <p role="alert" className="text-destructive">
                  Fix commands that couldn’t run before applying settings.
                </p>
              )}
              {!broken && count > 0 && (
                <Field orientation="horizontal">
                  <FieldLabel>
                    <Checkbox checked={keep} onCheckedChange={(value) => setKeep(value === true)} />
                    {count === 1 ? "Keep failed test" : "Keep failed tests"}
                  </FieldLabel>
                </Field>
              )}
              {existing && (
                <Field orientation="horizontal">
                  <FieldLabel>
                    <Checkbox checked={replace} onCheckedChange={(value) => setReplace(value === true)} />
                    Replace current settings
                  </FieldLabel>
                </Field>
              )}
              <Button
                className="self-end"
                disabled={broken || (count > 0 && !keep) || (existing && !replace)}
                onClick={() => {
                  setStage("applied");
                  onApplied?.();
                }}
              >
                Apply settings
              </Button>
            </FieldGroup>
          )}
        </>
      )}
    </section>
  );
}

const steps = ["Check this machine", "Sign in", "Add a repository", "Set up tests", "Ready"];
export function GetStarted({ dockerAvailable = true, tests }: { dockerAvailable?: boolean; tests: SetupCheckedTest[] }) {
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(dockerAvailable);
  const [error, setError] = useState("");
  const [path, setPath] = useState("/projects/redpact");
  return (
    <section className="mx-auto flex max-w-xl flex-col gap-5 p-6 text-sm">
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Get started · Preview</span>
        <span>
          {step + 1} of {steps.length}
        </span>
      </div>
      <Progress aria-label="Setup progress" value={(100 * (step + 1)) / steps.length} />
      {step !== 3 && <h2 className="text-lg font-semibold tracking-tight">{steps[step]}</h2>}
      {step === 0 && (
        <ul className="divide-y">
          {["Git", "Claude CLI", "Docker"].map((tool) => (
            <li key={tool} className="flex items-center justify-between py-3">
              {tool}
              {tool === "Docker" && !ready ? (
                <CircleAlert aria-label="Unavailable" className="size-4 text-destructive" />
              ) : (
                <Check aria-label="Available" className="size-4 text-success" />
              )}
            </li>
          ))}
        </ul>
      )}
      {step === 1 && <p>Connect your local Claude CLI session to Redpact.</p>}
      {step === 2 && (
        <FieldGroup>
          <Field>
            <FieldLabel>
              Repository path
              <Input value={path} onChange={(event) => setPath(event.target.value)} />
            </FieldLabel>
          </Field>
        </FieldGroup>
      )}
      {step === 3 && <Setup tests={tests} onApplied={() => setStep(4)} />}
      {step === 4 && <p className="text-muted-foreground">{path} is configured for testing.</p>}
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      {step < 3 && (
        <div className="flex justify-end gap-2">
          {step > 0 && (
            <Button
              variant="ghost"
              onClick={() => {
                setError("");
                setStep(step - 1);
              }}
            >
              Back
            </Button>
          )}
          {!ready ? (
            <Button
              variant="outline"
              onClick={() => {
                setReady(dockerAvailable);
                setError(dockerAvailable ? "" : "Docker is still unavailable.");
              }}
            >
              Check again
            </Button>
          ) : (
            <Button
              disabled={step === 2 && !path.trim()}
              onClick={() => {
                if (step === 2 && !path.startsWith("/") && !path.startsWith("~/")) {
                  setError("Enter an absolute path or a path starting with ~/.");
                  return;
                }
                setError("");
                setStep(step + 1);
              }}
            >
              {["Continue", "Sign in", "Add repository"][step]}
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
