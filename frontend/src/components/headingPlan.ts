import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import type { TocItem } from "./TableOfContents";

type MarkdownNode = {
  type?: string;
  depth?: number;
  value?: string;
  alt?: string;
  children?: MarkdownNode[];
  data?: {
    hProperties?: Record<string, unknown>;
  };
  position?: {
    start?: { offset?: number };
    end?: { offset?: number };
  };
};

type MarkdownRoot = MarkdownNode & { children: MarkdownNode[] };

export interface HeadingPlan {
  body: string;
  toc: TocItem[];
  idsByOffset: ReadonlyMap<number, string>;
}

function parseMarkdown(markdown: string): MarkdownRoot {
  return unified().use(remarkParse).use(remarkGfm).parse(markdown) as MarkdownRoot;
}

/** Keep the page-owned title as the document's sole H1. */
function dropLeadingH1(markdown: string): string {
  const firstNode = parseMarkdown(markdown).children[0];
  if (firstNode?.type !== "heading" || firstNode.depth !== 1) return markdown;

  const start = firstNode.position?.start?.offset;
  const end = firstNode.position?.end?.offset;
  if (start === undefined || end === undefined) return markdown;

  return markdown.slice(0, start) + markdown.slice(end).replace(/^\r?\n/, "");
}

function textFromHeading(node: MarkdownNode): string {
  if (node.type === "text" || node.type === "inlineCode") return node.value ?? "";
  if (node.type === "break") return "\n";
  if (node.type === "image") return node.alt ?? "";
  return node.children?.map(textFromHeading).join("") ?? "";
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’'\"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function visit(node: MarkdownNode, callback: (node: MarkdownNode) => void): void {
  callback(node);
  node.children?.forEach((child) => visit(child, callback));
}

/**
 * Parse the same GFM syntax as ReactMarkdown before returning JSX, producing a
 * stable sidebar plan and IDs keyed to each heading's source offset.
 */
export function createHeadingPlan(markdown: string): HeadingPlan {
  const body = dropLeadingH1(markdown);
  const toc: TocItem[] = [];
  const idsByOffset = new Map<number, string>();
  const usedIds = new Set<string>();

  visit(parseMarkdown(body), (node) => {
    if (node.type !== "heading" || node.depth !== 2) return;

    const offset = node.position?.start?.offset;
    if (offset === undefined) return;

    const text = textFromHeading(node);
    const base = slugify(text) || "section";
    let id = base;
    let suffix = 2;
    while (usedIds.has(id)) id = `${base}-${suffix++}`;
    usedIds.add(id);
    idsByOffset.set(offset, id);
    toc.push({ id, text });
  });

  return { body, toc, idsByOffset };
}

/** Apply a precomputed plan to the AST ReactMarkdown turns into H2 elements. */
export function applyHeadingPlan(plan: HeadingPlan) {
  return () => (tree: MarkdownNode) => {
    visit(tree, (node) => {
      if (node.type !== "heading" || node.depth !== 2) return;
      const offset = node.position?.start?.offset;
      const id = offset === undefined ? undefined : plan.idsByOffset.get(offset);
      if (!id) return;
      node.data = {
        ...node.data,
        hProperties: { ...node.data?.hProperties, id },
      };
    });
  };
}
