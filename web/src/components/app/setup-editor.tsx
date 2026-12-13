import { toast } from "sonner";
import { InlineAlert } from "@/components/ui/alert";
import { useState } from "react";
import type { SetupOutput } from "@/api/generated/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldLabel, FieldDescription } from "@/components/ui/field";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectTrigger, SelectItem, SelectContent, SelectGroup, SelectValue } from "@/components/ui/select";
import type { Tree } from "./navigation";
import type { Write } from "./resource";

export function SetupEditor({ trees, write, onApplied }: { trees: Tree[]; write: Write; onApplied: () => void }) {
  const [id, setId] = useState(trees.length === 1 ? trees[0].checkoutId : "");
  const [settings, setSettings] = useState("");
  const [checked, setChecked] = useState<SetupOutput>();
  const [keep, setKeep] = useState(false);
  const [replace, setReplace] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const selected = trees.find((t) => t.checkoutId === id);
  function reset() {
    setChecked(undefined);
    setKeep(false);
    setReplace(false);
    setMessage("");
  }
  async function run(apply: boolean) {
    if (!selected || busy || (apply && blocked)) {
      return;
    }
    setBusy(true);
    setMessage("");
    const path = "checkouts/" + encodeURIComponent(id);
    try {
      if (!apply) {
        reset();
        const data = (await write(path + ":checkSettings", { settings })) as SetupOutput;
        if (!data?.ok || !data.state) {
          throw new Error("Invalid check");
        }
        setChecked(data);
      } else {
        const data = (await write(path + ":applySettings", { settings, acceptFailed: keep, replace })) as SetupOutput;
        if (!data?.ok) {
          throw new Error("Apply failed");
        }
        reset();
        setSettings("");
        toast.success("Settings applied");
        onApplied();
      }
    } catch {
      setMessage(apply ? "Couldn’t apply these settings. Check for an existing settings file." : "Couldn’t check the proposed settings.");
    } finally {
      setBusy(false);
    }
  }
  const blocked = checked?.state !== "passed" && !(checked?.state === "failing" && keep);
  return (
    <details className="mt-4 border-t py-3">
      <summary className="cursor-pointer font-medium">Set up tests</summary>
      <div className="mt-4 flex flex-col gap-3">
        <Select
          value={id}
          disabled={busy}
          onValueChange={(value) => {
            reset();
            setId(value);
          }}
        >
          <SelectTrigger aria-label="Worktree">
            <SelectValue placeholder="Choose a worktree" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {trees.map((t) => (
                <SelectItem value={t.checkoutId} key={t.checkoutId}>
                  {t.branch || t.path}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        {selected && <p className="text-xs break-all text-muted-foreground">{selected.path}</p>}
        <Field>
          <FieldLabel htmlFor="setup-settings">Proposed .redpact/settings.json</FieldLabel>
          <Textarea
            id="setup-settings"
            className="min-h-28 font-mono"
            disabled={busy}
            value={settings}
            onChange={(e) => {
              reset();
              setSettings(e.target.value);
            }}
          />
          <FieldDescription>
            Checking runs these commands in the selected worktree. Only use trusted commands. Keep secrets out of this file.
          </FieldDescription>
        </Field>
        <Button variant="outline" disabled={!settings.trim() || !selected || busy} onClick={() => void run(false)}>
          Check settings
        </Button>
        {busy && <p role="status">Working…</p>}
        {message && <InlineAlert>{message}</InlineAlert>}
        {checked && (
          <>
            {checked.tests?.map((test) => (
              <div key={test.name}>
                <p>
                  {test.name} · {test.result === "runner_failed" ? "Couldn’t run" : test.result}
                </p>
                {test.logTail && <pre className="max-h-28 overflow-auto bg-muted p-2 text-xs">{test.logTail}</pre>}
              </div>
            ))}
            {checked.state === "broken" ? (
              <InlineAlert>A command couldn’t run. These settings can’t be applied.</InlineAlert>
            ) : (
              <>
                {checked.state === "failing" && (
                  <Field orientation="horizontal">
                    <FieldLabel>
                      <Checkbox checked={keep} onCheckedChange={(v) => setKeep(v === true)} />
                      Keep failed tests
                    </FieldLabel>
                  </Field>
                )}
                <Field orientation="horizontal">
                  <FieldLabel>
                    <Checkbox checked={replace} onCheckedChange={(v) => setReplace(v === true)} />
                    Replace existing settings if present
                  </FieldLabel>
                </Field>
                <Button disabled={blocked || busy || !selected} onClick={() => void run(true)}>
                  Apply settings
                </Button>
              </>
            )}
          </>
        )}
      </div>
    </details>
  );
}
