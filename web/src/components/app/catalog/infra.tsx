import { useState } from "react";
import type { StackService } from "@/api/generated/checkout";
import { Database, Network, Server } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from "@/components/ui/empty";

type Service = Pick<StackService, "name" | "state" | "uses" | "image" | "repo" | "detail">;

export function Services({ services, offline = false, onRetry }: { services: Service[]; offline?: boolean; onRetry?: () => void }) {
  return (
    <section className="mx-auto max-w-2xl p-5 text-sm">
      <h2 className="mb-5 text-lg font-semibold tracking-tight">Services</h2>
      {offline ? (
        <Alert>
          <AlertTitle>Docker is unavailable</AlertTitle>
          <AlertDescription>Service status is unavailable until Docker reconnects.</AlertDescription>
          <Button className="mt-2" variant="outline" size="sm" onClick={onRetry}>
            Check again
          </Button>
        </Alert>
      ) : !services.length ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>No services</EmptyTitle>
            <EmptyDescription>This project has no service definitions.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Accordion type="multiple">
          {services.map((service) => (
            <AccordionItem key={service.name} value={service.name}>
              <AccordionTrigger className="items-center gap-3">
                {service.image ? (
                  <Database className="size-4 text-muted-foreground" />
                ) : (
                  <Server className="size-4 text-muted-foreground" />
                )}
                <span className="min-w-0 flex-1 text-left break-all">{service.name}</span>
                <Badge variant="outline">
                  {service.state === "starting" && <Spinner aria-hidden="true" />}
                  <span className={service.state === "ready" ? "text-success" : "text-muted-foreground"}>
                    {{ ready: "Ready", starting: "Starting", down: "Down" }[service.state]}
                  </span>
                </Badge>
              </AccordionTrigger>
              <AccordionContent>
                <dl className="grid grid-cols-[auto_minmax(0,1fr)] break-words gap-x-6 gap-y-2 px-7 py-2 text-xs">
                  <dt className="text-muted-foreground">{service.image ? "Image" : "Repository"}</dt>
                  <dd className="font-mono break-all">{service.image ?? service.repo}</dd>
                  <dt className="text-muted-foreground">Dependencies</dt>
                  <dd>{service.uses?.join(", ") || "None"}</dd>
                  {service.detail && (
                    <>
                      <dt className="text-muted-foreground">Status</dt>
                      <dd>{service.detail}</dd>
                    </>
                  )}
                </dl>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </section>
  );
}

export function Diagram({ root, dependencies }: { root?: string; dependencies: string[] }) {
  const [expanded, setExpanded] = useState(true);
  return (
    <section className="mx-auto max-w-2xl p-5 text-sm">
      <h2 className="mb-5 text-lg font-semibold tracking-tight">Architecture</h2>
      {!root ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>No diagram yet</EmptyTitle>
            <EmptyDescription>This project has no saved architecture diagram.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="flex min-h-72 flex-col items-center justify-center overflow-auto rounded-xl border bg-muted/30 p-5">
          <Network className="mb-3 size-5 text-muted-foreground" />
          <Button aria-expanded={expanded} variant="outline" onClick={() => setExpanded(!expanded)}>
            {root}
          </Button>
          {expanded && dependencies.length > 0 && (
            <>
              <div className="h-7 border-l" />
              <ul className="flex">
                {dependencies.map((item) => (
                  <li
                    className="relative flex flex-col items-center px-3 before:absolute before:inset-x-0 before:top-0 before:border-t first:before:left-1/2 last:before:right-1/2"
                    key={item}
                  >
                    <div className="h-7 border-l" />
                    <span className="rounded-md border bg-card px-3 py-2 font-mono text-xs">{item}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </section>
  );
}
