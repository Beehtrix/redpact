import { useState, useEffect, useRef } from "react";
import { ArrowUp, X, MessagesSquare } from "lucide-react";
import type { AgentRecord, AgentItem } from "@/api/generated/evidence";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useResource, type Read, type Write } from "./resource";

export function ChatPanel({
  read,
  write,
  path,
  onClose,
  onSent,
}: {
  read: Read;
  write: Write;
  path: string;
  onClose: () => void;
  onSent: () => void;
}) {
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<AgentRecord[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const last = messages.at(-1);
  async function send() {
    const message = draft.trim();
    if (!message || busy) {
      return;
    }
    setBusy(true);
    setError(false);
    try {
      const record = (await write(path + "/questions", { message, session: last?.session ?? "" })) as AgentRecord;
      setMessages((prev) => [...prev, { ...record, message }]);
      setDraft("");
      onSent();
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    const node = log.current;
    if (node && messages.length) {
      node.scrollTop = node.scrollHeight;
    }
  }, [messages]);
  return (
    <aside
      aria-label="Ask Agent"
      className="absolute inset-0 z-10 flex min-h-0 flex-col border-l bg-card md:static md:w-[32%] md:min-w-64 lg:min-w-80 lg:max-w-md"
    >
      <div className="flex h-11 shrink-0 items-center justify-between border-b px-4">
        <h2 className="flex items-center gap-2 font-medium">
          <MessagesSquare className="size-4 text-muted-foreground" />
          Ask Agent
        </h2>
        <Button variant="ghost" size="icon-sm" aria-label="Close chat" onClick={onClose}>
          <X />
        </Button>
      </div>
      <div
        ref={log}
        role="log"
        className="flex flex-1 flex-col gap-5 overflow-auto p-5 text-sm leading-6 wrap-anywhere whitespace-pre-wrap"
      >
        {!messages.length && (
          <div className="mt-auto space-y-2">
            <h3 className="mb-3 text-sm font-medium">Ask about this worktree</h3>
            {[
              ["Summarize changes", "Summarize the changes and explain why they were made."],
              ["Check risks", "Which changes should I review most closely before merging?"],
              ["Review tests", "What did the tests cover and what might still be untested?"],
            ].map(([name, prompt]) => (
              <Button
                key={name}
                disabled={!!draft || busy}
                variant="outline"
                className="w-full justify-start text-muted-foreground"
                onClick={() => {
                  setDraft(prompt);
                  input.current?.focus();
                }}
              >
                {name}
              </Button>
            ))}
          </div>
        )}
        {messages.map((record) => (
          <div key={record.id} className="flex flex-col gap-4">
            <p className="max-w-[90%] self-end rounded-lg rounded-br-sm bg-accent px-4 py-2 text-accent-foreground">{record.message}</p>
            <Answer read={read} record={record} />
          </div>
        ))}
        {error && <p role="alert">Couldn’t send your question. Check the report and agent connection.</p>}
      </div>
      <form
        className="relative m-3 rounded-xl border bg-background p-2 focus-within:border-foreground/30"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <Textarea
          ref={input}
          aria-label="Question"
          placeholder="Ask a question…"
          disabled={busy}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              void send();
            }
          }}
          className="max-h-40 min-h-16 resize-none border-0 bg-transparent pr-10 shadow-none focus-visible:ring-0"
        />
        <Button
          size="icon-sm"
          className="absolute right-3 bottom-3"
          type="submit"
          aria-label="Send question"
          disabled={busy || !draft.trim()}
        >
          <ArrowUp />
        </Button>
      </form>
    </aside>
  );
}
function Answer({ read, record }: { read: Read; record: AgentRecord }) {
  const [revision, setRevision] = useState(0);
  const output = useResource<AgentItem[]>(read, "agents/" + encodeURIComponent(record.id) + "/output", revision);
  const status = useResource<AgentRecord[]>(
    read,
    record.state === "running" ? "agents?checkout=" + encodeURIComponent(record.checkoutId) : "",
    revision,
  );
  const running = (status.data?.find((a) => a.id === record.id) ?? record).state === "running";
  useEffect(() => {
    if (!running || status.failed || output.failed) {
      return;
    }
    const timer = setInterval(() => setRevision((n) => n + 1), 1500);
    return () => clearInterval(timer);
  }, [running, status.failed, output.failed]);
  const final = useResource<AgentItem[]>(
    read,
    !running && record.state === "running" ? "agents/" + encodeURIComponent(record.id) + "/output" : "",
    0,
  );
  const text = (final.data ?? output.data ?? [])
    .filter((item) => item.kind === "text" || item.kind === "error")
    .map((item) => item.text)
    .join("\n");
  return (
    <p>
      {text}
      {output.failed || status.failed || final.failed
        ? "Couldn’t load the reply."
        : running
          ? " …"
          : !text && !output.loading && !final.loading
            ? "No reply received."
            : null}
    </p>
  );
}
