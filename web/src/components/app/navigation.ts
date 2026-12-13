import { Inbox, GitGraph, Network } from "lucide-react";
import type { Project, Row } from "@/api/generated/checkout";

export const pages = { Inbox, "Git Graph": GitGraph, Infrastructure: Network };
export type Page = keyof typeof pages;
export const pageNames = Object.keys(pages) as Page[];
export type Workspace = Pick<Project, "id" | "name"> & { repos: Pick<Project["repos"][number], "id" | "known" | "name">[] };
export type Tree = Pick<Row, "checkoutId" | "branch" | "repoId" | "repo" | "group" | "verdict" | "path" | "base" | "report" | "run"> &
  Partial<Pick<Row, "reasons" | "files" | "title" | "updatedAt">>;

export interface Navigation {
  page: Page | "Work";
  tree?: Tree;
  trees: Tree[];
  navigate: (page: Page | "Work", tree?: Tree) => void;
}
export function label(tree: Tree) {
  return tree.branch || "Detached HEAD";
}
