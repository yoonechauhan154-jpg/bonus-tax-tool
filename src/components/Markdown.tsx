import { Link } from "react-router";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

/** Internal hrefs (/, /overtime-tax-calculator, /blog/slug) route client-side. */
function isInternal(href: string): boolean {
  return href.startsWith("/") && !href.startsWith("//");
}

/** URL-safe anchor id; a counter keeps repeated headings unique. */
function headingId(text: string, seen: Map<string, number>): string {
  const base =
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-") || "section";
  const count = seen.get(base) ?? 0;
  seen.set(base, count + 1);
  return count === 0 ? base : `${base}-${count + 1}`;
}

/** Flattens a react-markdown node tree into plain text. */
function toText(node: unknown): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(toText).join("");
  if (typeof node === "object" && node !== null && "props" in node) {
    return toText((node as { props: { children?: unknown } }).props.children);
  }
  return "";
}

const LINK_CLASS =
  "font-medium text-primary underline underline-offset-4 hover:opacity-80";

/**
 * Builds the component map. `seen` is created per render so heading ids are
 * stable for a given post and never collide across posts.
 */
function buildComponents(seen: Map<string, number>): Components {
  return {
    h2: ({ children }) => (
      <h2
        id={headingId(toText(children), seen)}
        className="mt-10 scroll-mt-20 text-2xl font-semibold tracking-tight text-balance"
      >
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3
        id={headingId(toText(children), seen)}
        className="mt-7 scroll-mt-20 text-lg font-semibold tracking-tight text-balance"
      >
        {children}
      </h3>
    ),
    h4: ({ children }) => <h4 className="mt-5 font-semibold">{children}</h4>,
    p: ({ children }) => <p className="mt-4 leading-7 text-foreground/90">{children}</p>,
    a: ({ href, children, ...props }) =>
      isInternal(href ?? "") ? (
        <Link to={href ?? "/"} className={LINK_CLASS}>
          {children}
        </Link>
      ) : (
        <a href={href} className={LINK_CLASS} rel="noopener noreferrer" {...props}>
          {children}
        </a>
      ),
    strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
    em: ({ children }) => <em className="italic">{children}</em>,
    ul: ({ children }) => (
      <ul className="mt-4 ml-5 list-disc space-y-2 leading-7 [&>li]:mt-1 marker:text-muted-foreground">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="mt-4 ml-5 list-decimal space-y-2 leading-7 [&>li]:mt-1 marker:text-muted-foreground">
        {children}
      </ol>
    ),
    li: ({ children }) => <li className="leading-7">{children}</li>,
    blockquote: ({ children }) => (
      <blockquote className="mt-5 rounded-r-lg border-l-4 border-primary/50 bg-muted/40 py-3 pl-4 pr-3 text-foreground/90">
        {children}
      </blockquote>
    ),
    // Fenced blocks carry a language-* class and are styled by <pre>;
    // everything else here is inline code.
    code: ({ className, children }) =>
      className ? (
        <code className={`font-mono text-[0.85em] ${className}`}>{children}</code>
      ) : (
        <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">
          {children}
        </code>
      ),
    pre: ({ children }) => (
      <pre className="mt-5 overflow-x-auto rounded-lg border border-border bg-muted/50 p-4 text-sm leading-6">
        {children}
      </pre>
    ),
    table: ({ children }) => (
      <div className="mt-6 overflow-x-auto rounded-lg border border-border">
        <table className="w-full border-collapse text-left text-sm">{children}</table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="border-b border-border bg-muted/50">{children}</thead>
    ),
    th: ({ children }) => <th className="whitespace-nowrap px-3 py-2.5 font-semibold">{children}</th>,
    td: ({ children }) => (
      <td className="border-t border-border/60 px-3 py-2.5 align-top">{children}</td>
    ),
    hr: () => <hr className="my-10 border-border" />,
  };
}

export function Markdown({ content }: { content: string }) {
  return (
    <div>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={buildComponents(new Map())}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
