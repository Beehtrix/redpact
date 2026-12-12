import { useEffect, useRef, useMemo } from "react";
import { diffArrays } from "diff";
import type { Changes, FileChange } from "@/api/generated/git";
import type { View } from "@/api/generated/report";
import { useResource, type Read } from "./resource";
import type { Tree } from "./navigation";

const csp =
  "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; base-uri 'none'; form-action 'none'; frame-src 'none'";

// Keep the report's bridge local to its opaque origin. Never pass a transport or a checkout path.
const bridge = `
window.redpact.openFile = path => parent.postMessage({redpact:"open-file",path},"*");
document.addEventListener("click", event => {
 const link=event.target.closest("a,[data-file]");
 if(!link) return;
 event.preventDefault();
 const href=link.getAttribute("href") || "";
 if(link.dataset.file) window.redpact.openFile(link.dataset.file);
 else if(href.startsWith("redpact:changes/")) window.redpact.openFile(decodeURIComponent(href.slice("redpact:changes/".length)));
});
`;

function change(file: FileChange) {
  const before = file.old ?? [],
    after = file.new ?? [];
  if ((!file.old && file.status !== "added") || (!file.new && file.status !== "deleted") || before.length + after.length > 30000) {
    return null;
  }
  const chunks = diffArrays(before, after, { maxEditLength: 1500 });
  if (!chunks) {
    return null;
  }
  let oldNo = 1,
    newNo = 1;
  const lines = chunks.flatMap((chunk) =>
    chunk.value.map((text) => {
      if (chunk.added) {
        return { kind: "add", newNo: newNo++, text };
      }
      if (chunk.removed) {
        return { kind: "del", oldNo: oldNo++, text };
      }
      return { kind: "ctx", newNo: newNo++, oldNo: oldNo++, text };
    }),
  );
  return {
    path: file.path,
    status: file.status,
    additions: lines.length - before.length,
    deletions: lines.length - after.length,
    hunks: [{ oldStart: 1, newStart: 1, lines }],
  };
}

async function noChanges() {
  return null;
}
export function ReportDocument({
  text,
  version,
  state,
  facts,
  tree,
  read,
  open,
}: {
  text: string;
  version: number;
  state?: View["state"];
  facts: Pick<View["facts"], "files" | "commits">;
  tree: Tree;
  read?: Read;
  open: (name: "Diff", path: string) => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const result = useResource<Changes>(
    read ?? noChanges,
    read ? "checkouts/" + encodeURIComponent(tree.checkoutId) + "/changes" : "",
    version,
  );
  const files = result.data?.files;
  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (
        !frame.current ||
        event.source !== frame.current.contentWindow ||
        event.origin !== "null" ||
        event.data?.redpact !== "open-file"
      ) {
        return;
      }
      const path = event.data.path;
      if (typeof path === "string" && (files ?? tree.files)?.some((item) => item.path === path)) {
        open("Diff", path);
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [files, open, tree.files]);
  const changes = useMemo(() => files?.map(change), [files]);
  if (result.loading) {
    return <p>Loading report…</p>;
  }
  const data = JSON.stringify({ version, state, facts, changes: changes && !changes.includes(null) ? changes : null }).replaceAll(
    "<",
    "\\u003c",
  );
  const palette = window.getComputedStyle(document.documentElement);
  const vars = Object.entries({
    bg: "background",
    fg: "foreground",
    line: "border",
    muted: "muted-foreground",
    accent: "primary",
    soft: "muted",
    add: "success",
    del: "destructive",
    "del-bg": "danger-surface",
    warn: "destructive",
    "warn-bg": "danger-surface",
  })
    .map(([key, token]) => "--rp-" + key + ":" + palette.getPropertyValue("--" + token) + ";")
    .join("");
  const srcDoc = `<meta http-equiv="Content-Security-Policy" content="${csp}"><style>:root{${vars}--rp-sans:system-ui,sans-serif;--rp-mono:monospace;--rp-add-bg:color-mix(in srgb,var(--rp-add) 10%,transparent)}body{margin:0;color:var(--rp-fg);font:15px/1.6 var(--rp-sans);overflow-wrap:anywhere}</style><script>window.redpact=${data};${bridge}</script>${text}`;
  return (
    <iframe
      ref={frame}
      title="Work report"
      sandbox="allow-scripts"
      referrerPolicy="no-referrer"
      className="h-[65dvh] w-full"
      srcDoc={srcDoc}
    />
  );
}
