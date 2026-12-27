import assert from "node:assert/strict";
import { test } from "node:test";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { applyHeadingPlan, createHeadingPlan } from "../components/headingPlan.ts";

test("plans mixed inline H2 text, normalized punctuation, and duplicate IDs", () => {
  const plan = createHeadingPlan(`
# Article title

## **Getting** started with [a link](https://example.com) & \`code\`!

## Getting started with a link & code!
`);

  assert.equal(plan.body.includes("# Article title"), false);
  assert.deepEqual(plan.toc, [
    {
      id: "getting-started-with-a-link-code",
      text: "Getting started with a link & code!",
    },
    {
      id: "getting-started-with-a-link-code-2",
      text: "Getting started with a link & code!",
    },
  ]);
});

test("ignores heading-like fenced code while including setext H2 headings", () => {
  const plan = createHeadingPlan(`
# Article title

\`\`\`md
## Not a heading
\`\`\`

Setext heading
--------------

## Real heading
`);

  assert.deepEqual(plan.toc, [
    { id: "setext-heading", text: "Setext heading" },
    { id: "real-heading", text: "Real heading" },
  ]);
});

test("applies every precomputed ID to the same H2 nodes ReactMarkdown renders", () => {
  const plan = createHeadingPlan(`
# Article title

## One

Two *formatted* heading
-----------------------

## One
`);
  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(applyHeadingPlan(plan));
  const tree = processor.runSync(processor.parse(plan.body));
  const ids: string[] = [];

  const visit = (node: unknown): void => {
    if (!node || typeof node !== "object") return;
    const markdownNode = node as {
      type?: string;
      depth?: number;
      data?: { hProperties?: { id?: string } };
      children?: unknown[];
    };
    if (markdownNode.type === "heading" && markdownNode.depth === 2) {
      ids.push(markdownNode.data?.hProperties?.id ?? "");
    }
    markdownNode.children?.forEach(visit);
  };
  visit(tree);

  assert.deepEqual(ids, plan.toc.map((item) => item.id));
});

test("creates ten TOC entries before rendering, without render-time side effects", () => {
  const markdown = ["# Article title", ...Array.from({ length: 10 }, (_, index) => `## Section ${index + 1}`)].join("\n\n");
  const plan = createHeadingPlan(markdown);

  assert.equal(plan.toc.length, 10);
  assert.deepEqual(plan.toc.map((item) => item.id), [
    "section-1",
    "section-2",
    "section-3",
    "section-4",
    "section-5",
    "section-6",
    "section-7",
    "section-8",
    "section-9",
    "section-10",
  ]);
});
