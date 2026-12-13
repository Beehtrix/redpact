import { useMemo, useState, useEffect, type MouseEvent } from "react";
import { Prism, normalizeTokens, type Token } from "prism-react-renderer";

const aliases = new Map(
  Object.entries({
    rs: "rust",
    mdx: "jsx",
    mts: "ts",
    cts: "ts",
    mjs: "js",
    cjs: "js",
    h: "c",
    hpp: "cpp",
    cc: "cpp",
    java: "clike",
    jsonc: "json",
  }),
);

export function useSyntax(path: string, lines?: string[] | null) {
  return useMemo(() => {
    if (!lines?.length || lines.length > 5000) {
      return;
    }
    const ext = path.split(".").pop()!.toLowerCase();
    const grammar = Prism.languages[aliases.get(ext) ?? ext];
    if (!grammar || typeof grammar !== "object" || lines.some((line) => line.length > 8000)) {
      return;
    }
    const source = lines.join("\n");
    if (source.length > 250000) {
      return;
    }
    try {
      return normalizeTokens(Prism.tokenize(source, grammar));
    } catch {
      // Keep unusual files readable if the grammar exceeds the parser's recursion limit.
      return;
    }
  }, [path, lines]);
}

const identifier = /^[$_\p{ID_Start}][$\p{ID_Continue}]*$/u;

export function useIdentifier() {
  const [word, setWord] = useState("");
  useEffect(() => {
    if (!word) {
      return;
    }
    function clear(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setWord("");
      }
    }
    window.addEventListener("keydown", clear);
    return () => window.removeEventListener("keydown", clear);
  }, [word]);
  function track(event: MouseEvent<HTMLElement>) {
    if (!(event.target instanceof Element) || !event.target.closest("code")) {
      return;
    }
    const selection = window.getSelection()?.toString().trim() || event.target.textContent?.trim() || "";
    setWord(identifier.test(selection) && word !== selection ? selection : "");
  }
  return { word, track };
}

function occurrences(text: string, word?: string) {
  if (!word || !text.includes(word)) {
    return text;
  }
  return text.split(/([$_\p{ID_Start}][$\p{ID_Continue}]*)/u).map((part, index) =>
    part === word ? (
      <mark key={index} className="rounded-sm bg-primary/25 text-inherit ring-1 ring-primary/40">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export function SourceLine({ text, tokens, word }: { text: string; tokens?: Token[]; word?: string }) {
  if (!tokens || tokens.every((t) => t.types[0] === "plain")) {
    return occurrences(text, word);
  }
  return tokens.map((token, index) => (
    <span key={index} className={"token " + token.types.join(" ")}>
      {token.empty ? "" : occurrences(token.content, word)}
    </span>
  ));
}

export function SourceCode({ path, lines }: { path: string; lines: string[] }) {
  const { word, track } = useIdentifier();
  const syntax = useSyntax(path, lines);
  const [picked, setPicked] = useState(0);
  return (
    <pre onDoubleClick={track} className="source-code py-2 whitespace-pre-wrap wrap-anywhere">
      {lines.map((text, i) => (
        <span key={i} className={`flex min-h-5 leading-5 ${picked === i + 1 ? "bg-primary/10" : "hover:bg-muted/50"}`}>
          <button
            type="button"
            aria-pressed={picked === i + 1}
            aria-label={"Line " + (i + 1)}
            onClick={() => setPicked(picked === i + 1 ? 0 : i + 1)}
            className="w-14 shrink-0 cursor-pointer border-r pr-3 text-right text-muted-foreground select-none aria-pressed:text-primary"
          >
            {i + 1}
          </button>
          <code className="min-w-0 px-3">
            <SourceLine word={word} text={text} tokens={syntax?.[i]} />
          </code>
        </span>
      ))}
    </pre>
  );
}
