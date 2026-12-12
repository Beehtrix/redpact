import type { Changes } from "@/api/generated/git";
import { FileDiff } from "./file-diff";
export function ReviewDiff({
  changes,
  filePath,
}: {
  changes: { data?: Changes | null; loading: boolean; failed?: boolean };
  filePath: string;
}) {
  const files = changes.data?.files ?? [];
  const selected = files.find((f) => f.path === filePath);
  const ordered = selected ? [selected, ...files.filter((f) => f !== selected)] : files;
  return (
    <div className="space-y-3 px-4 py-3">
      {changes.failed ? (
        "Couldn’t load changes."
      ) : changes.loading ? (
        "Loading changes…"
      ) : !changes.data?.files?.length ? (
        "No changes"
      ) : (
        <div className="space-y-3">
          {ordered.map((file, i) => (
            <FileDiff key={file.path} file={file} initial={i === 0} />
          ))}
        </div>
      )}
      {changes.data?.truncated && <p>Showing part of the changes.</p>}
    </div>
  );
}
