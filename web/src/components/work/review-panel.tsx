import type { ComponentProps } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AgentRuns } from "./agent-runs";
import { CommitHistory } from "./commit-history";
import { ReviewSummary } from "./review-summary";
import { TestResults } from "./test-results";

type Props = ComponentProps<typeof ReviewSummary> &
  Pick<ComponentProps<typeof TestResults>, "tests"> &
  ComponentProps<typeof CommitHistory> &
  ComponentProps<typeof AgentRuns>;

/** Review the evidence for a single checkout. */
export function ReviewPanel({ report, onMerge, tests, commits, agents }: Props) {
  return (
    <Card>
      <CardHeader>
        <ReviewSummary report={report} onMerge={onMerge} />
      </CardHeader>
      <CardContent>
        <Tabs key={report.checkoutId} defaultValue="tests" className="gap-5">
          <TabsList aria-label="Worktree evidence" className="w-full">
            <TabsTrigger value="tests">Tests</TabsTrigger>
            <TabsTrigger value="commits">Commits</TabsTrigger>
            <TabsTrigger value="agents">Agents</TabsTrigger>
          </TabsList>
          <TabsContent value="tests">
            <TestResults tests={tests} base={report.facts.base} />
          </TabsContent>
          <TabsContent value="commits">
            <CommitHistory commits={commits} />
          </TabsContent>
          <TabsContent value="agents">
            <AgentRuns agents={agents} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
