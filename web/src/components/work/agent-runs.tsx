import { Bot } from "lucide-react";
import type { AgentRecord, AgentState, Role } from "@/api/generated/evidence";
import { Badge } from "@/components/ui/badge";
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";

const roles: Record<Role, string> = { merge: "Merge", ask: "Review", setup: "Setup" };
const states: Record<AgentState, string> = {
  running: "Running",
  exited: "Exited",
  failed: "Failed",
  cli_missing: "CLI not found",
  not_signed_in: "Not signed in",
};

/** Render only the run metadata needed for a checkout's activity list. */
export function AgentRuns({ agents }: { agents: Pick<AgentRecord, "id" | "role" | "cli" | "state" | "exitCode">[] }) {
  if (!agents.length) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>No agent runs yet</EmptyTitle>
        </EmptyHeader>
      </Empty>
    );
  }
  return (
    <ul className="divide-y">
      {agents.map((agent) => (
        <li key={agent.id} className="flex flex-wrap items-center gap-3 py-3">
          <Bot aria-hidden="true" className="size-5 text-muted-foreground" />
          <span className="mr-auto font-medium">
            {agent.cli === "codex" ? "Codex" : "Claude"} · {roles[agent.role]}
          </span>
          {agent.exitCode !== null && <span className="text-sm text-muted-foreground">Exit code {agent.exitCode}</span>}
          <Badge variant={agent.state === "running" || agent.state === "exited" ? "secondary" : "destructive"}>
            {agent.state === "running" && <Spinner aria-hidden="true" />}
            {states[agent.state]}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
