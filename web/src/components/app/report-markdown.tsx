import type { ReactNode } from "react";

// Unsupported markup stays as text. Never turn a report into DOM outside its sandbox.
function inline(text: string) {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^[\]]+\]\(https?:\/\/[^\s)]+\))/g).map((part, index) => {
    if (index % 2 === 0) {
      return part;
    }
    if (part.startsWith("`")) {
      return (
        <code key={index} className="rounded bg-muted px-1 py-0.5 text-sm">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    const end = part.indexOf("](");
    return (
      <a key={index} href={part.slice(end + 2, -1)} rel="noreferrer" target="_blank" className="text-primary underline">
        {part.slice(1, end)}
      </a>
    );
  });
}

function cells(line: string) {
  return line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((value) => value.trim());
}

export function ReportMarkdown({ text }: { text: string }) {
  const lines = text.replaceAll("\r\n", "\n").split("\n");
  const blocks: ReactNode[] = [];
  for (let i = 0; i < lines.length;) {
    const key = i;
    const line = lines[i++];
    if (!line.trim()) {
      continue;
    }
    const fence = line.match(/^(`{3}|~~~)/)?.[0];
    const heading = line.match(/^#{1,6}\s+(.+)/);
    if (fence) {
      const start = i;
      while (i < lines.length && !lines[i].startsWith(fence)) {
        i++;
      }
      blocks.push(
        <pre key={key} tabIndex={0} className="overflow-auto rounded-md bg-muted p-3 text-xs">
          <code>{lines.slice(start, i).join("\n")}</code>
        </pre>,
      );
      i++;
    } else if (heading) {
      blocks.push(
        <h3 key={key} className="mt-2 text-base font-semibold">
          {inline(heading[1])}
        </h3>,
      );
    } else if (line.includes("|") && /^\|?\s*:?-{3,}:?\s*\|[| :-]*$/.test(lines[i] ?? "")) {
      i++;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes("|")) {
        rows.push(cells(lines[i++]));
      }
      blocks.push(
        <div key={key} className="overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted">
              <tr>
                {cells(line).map((cell, k) => (
                  <th className="p-2" key={k}>
                    {inline(cell)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, j) => (
                <tr key={j} className="border-b">
                  {row.map((cell, k) => (
                    <td key={k} className="p-2">
                      {inline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
    } else if (/^(?:[-*+]|\d+\.)\s+/.test(line)) {
      const numbered = /^\d/.test(line);
      const marker = numbered ? /^\d+\.\s+/ : /^[-*+]\s+/;
      const List = numbered ? "ol" : "ul";
      while (i < lines.length && marker.test(lines[i])) {
        i++;
      }
      blocks.push(
        <List key={key} className={numbered ? "list-decimal pl-5" : "list-disc pl-5"}>
          {lines.slice(key, i).map((item, k) => (
            <li key={k}>{inline(item.replace(marker, ""))}</li>
          ))}
        </List>,
      );
    } else if (line.startsWith("> ")) {
      blocks.push(
        <blockquote key={key} className="border-l-2 pl-3 text-muted-foreground">
          {inline(line.slice(2))}
        </blockquote>,
      );
    } else {
      blocks.push(<p key={key}>{inline(line)}</p>);
    }
  }
  return <div className="flex min-w-0 flex-col gap-3 wrap-anywhere">{blocks}</div>;
}
