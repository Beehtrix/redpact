import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectGroup, SelectItem } from "@/components/ui/select";
import { MenuToggle } from "./app-sidebar";
import type { Workspace } from "./navigation";
export function PageHeader({
  title,
  context,
  repos = [],
  repoId,
  onRepository,
  onRefresh,
}: {
  title: string;
  context?: string;
  repos?: Workspace["repos"];
  repoId?: string;
  onRepository?: (id: string) => void;
  onRefresh?: () => void;
}) {
  return (
    <header aria-label={title} className="flex h-11 shrink-0 items-center gap-2 border-b px-3 text-[13px]">
      <MenuToggle />
      <h1 className="truncate font-medium">{title}</h1>
      {context && <span className="truncate text-muted-foreground">{context}</span>}
      {repoId && repos.length > 1 && onRepository && (
        <Select value={repoId} onValueChange={onRepository}>
          <SelectTrigger aria-label="Repository">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {repos.map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}
      {onRefresh && (
        <Button className="ml-auto" variant="ghost" size="icon-sm" aria-label="Refresh" onClick={onRefresh}>
          <RefreshCw />
        </Button>
      )}
    </header>
  );
}
