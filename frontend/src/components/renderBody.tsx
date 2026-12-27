/**
 * GFM markdown renderer for article bodies.
 *
 * Renders `bodyMarkdown` with full GitHub-flavored markdown (headings, bullet
 * and ordered lists, tables, blockquotes, bold/italic, links) via
 * react-markdown + remark-gfm. Returns a React node (rendered directly by the
 * page — no `react-dom/server`/`dangerouslySetInnerHTML`, which Next 16 blocks
 * in Server Components) plus a `toc` of H2 headings for the sidebar.
 *
 * Behavior notes:
 *  - The leading `# Title` H1 is dropped — the page renders its own H1 from
 *    `article.title`, and the house voice mandates a single H1.
 *  - H2 headings get slugified ids and feed the returned `toc`.
 *  - Links open in a new tab with `rel="noopener noreferrer"`.
 */
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import type { TocItem } from "./TableOfContents";
import { applyHeadingPlan, createHeadingPlan } from "./headingPlan";

export interface RenderedBody {
  content: React.ReactNode;
  toc: TocItem[];
}

export function renderBody(bodyMarkdown: string): RenderedBody {
  const plan = createHeadingPlan(bodyMarkdown);

  const components: Components = {
    h2: ({ children, ...props }) => <h2 {...props}>{children}</h2>,
    a: ({ href, children, ...props }) => (
      <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
        {children}
      </a>
    ),
  };

  const content = (
    <ReactMarkdown remarkPlugins={[remarkGfm, applyHeadingPlan(plan)]} components={components}>
      {plan.body}
    </ReactMarkdown>
  );

  return { content, toc: plan.toc };
}
