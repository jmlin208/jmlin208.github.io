import {
  Component,
  createContext,
  createElement,
  memo,
  useContext,
  type HTMLAttributes,
  type JSX,
  type ReactNode,
} from "react";
import Markdown, { type Components, type ExtraProps } from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";

type MdNode = { type: string; value?: string; children?: MdNode[] };

// 这些节点的直接子节点是成块的内容，其余位置的 HTML 都是行内的
const blockParents = new Set(["root", "blockquote", "listItem", "footnoteDefinition"]);
const htmlComment = /^<!--[\s\S]*-->$/;

// 内嵌 HTML 不渲染：注释去掉，成块的改成代码块以保留换行，行内的由 react-markdown 转成文字
function remarkRawHtml() {
  return function walk(node: MdNode): void {
    if (!node.children) return;
    node.children = node.children.filter(
      (child) => child.type !== "html" || !htmlComment.test((child.value ?? "").trim()),
    );
    for (const child of node.children) {
      if (child.type === "html" && blockParents.has(node.type)) child.type = "code";
      else walk(child);
    }
  };
}

const remarkPlugins = [remarkGfm, remarkRawHtml];
const rehypePlugins = [rehypeHighlight];

// 代码块里的 code 不套行内代码的样式
const InCodeBlock = createContext(false);

// 代码块着色：只用强调蓝和墨色深浅。类名要写全，Tailwind 才扫得到
const codeColors = [
  "[&_.hljs-keyword]:text-accent [&_.hljs-name]:text-accent",
  "[&_.hljs-attr]:text-accent [&_.hljs-section]:text-accent",
  "[&_.hljs-comment]:text-ink-muted [&_.hljs-punctuation]:text-ink-muted",
  "[&_.hljs-number]:text-ink-muted [&_.hljs-literal]:text-ink-muted",
  "[&_.hljs-meta]:text-ink-muted [&_.hljs-quote]:text-ink-muted",
  // JSON 的 true / false / null 是 literal 里再套一层 keyword
  "[&_.hljs-literal_.hljs-keyword]:text-ink-muted",
].join(" ");

const list = "mt-4 pl-6 marker:text-ink-muted";
const heading = "font-serif text-ink-strong";
const cell = "border border-table-line px-3 py-2";

// 给元素固定挂一组类名。react-markdown 多传的 node 不能落到 DOM 上
function withClass(tag: keyof JSX.IntrinsicElements, className: string) {
  return function Styled({ node: _node, ...props }: HTMLAttributes<HTMLElement> & ExtraProps) {
    return createElement(tag, { ...props, className });
  };
}

const components: Components = {
  h1: withClass("h1", "mt-8 font-serif text-3xl text-ink-title"),
  h2: withClass("h2", `mt-8 border-b border-line-soft pb-2 text-2xl ${heading}`),
  h3: withClass("h3", `mt-6 text-xl ${heading}`),
  h4: withClass("h4", `mt-6 text-lg ${heading}`),
  h5: withClass("h5", `mt-6 text-base ${heading}`),
  h6: withClass("h6", `mt-6 text-base ${heading}`),
  p: withClass("p", "mt-4"),
  strong: withClass("strong", "font-bold"),
  del: withClass("del", "text-ink-muted line-through"),
  blockquote: withClass(
    "blockquote",
    "mt-4 border-l-2 border-code-line pl-4 text-ink-muted [&>:first-child]:mt-0",
  ),
  ol: withClass("ol", `list-decimal ${list}`),
  // 嵌套的列表和段落贴紧所在的列表项
  li: withClass(
    "li",
    "mt-1 [&>ol]:mt-1 [&>ol]:pl-6 [&>p]:mt-2 [&>p:first-child]:mt-0 [&>ul]:mt-1 [&>ul]:pl-6",
  ),
  hr: withClass("hr", "my-8 border-line-soft"),
  // 徽章之类的小图要能排成一行
  img: withClass("img", "inline max-w-full"),
  thead: withClass("thead", "bg-table-head"),
  tr: withClass("tr", "even:bg-table-stripe"),
  th: withClass("th", `text-left font-bold text-ink-strong ${cell}`),
  td: withClass("td", cell),

  // 任务列表不要圆点
  ul: ({ node: _node, className, ...props }) => (
    <ul
      {...props}
      className={className?.includes("contains-task-list") ? "mt-4 list-none" : `list-disc ${list}`}
    />
  ),
  input: ({ node: _node, ...props }) => <input {...props} className="mr-2 accent-accent" />,

  // 外链在新标签页打开，免得把正在看的内容冲掉；脚注这类页内链接留在原地
  a: ({ node: _node, href, ...props }) => {
    const inPage = href?.startsWith("#");
    return (
      <a
        {...props}
        href={href}
        target={inPage ? undefined : "_blank"}
        rel={inPage ? undefined : "noreferrer noopener"}
        className="text-accent underline decoration-link-underline transition-colors duration-100 hover:decoration-link-underline-hover"
      />
    );
  },

  // 宽表格在自己的容器里横向滚动
  table: ({ node: _node, ...props }) => (
    <div className="mt-4 overflow-x-auto">
      <table {...props} className="border-collapse text-sm" />
    </div>
  ),

  pre: ({ node: _node, ...props }) => (
    <InCodeBlock value={true}>
      <pre
        {...props}
        className={`mt-4 overflow-x-auto border border-code-line bg-paper p-3 font-mono text-sm leading-relaxed text-code-ink ${codeColors}`}
      />
    </InCodeBlock>
  ),
  code: function Code({ node: _node, className, ...props }) {
    const inBlock = useContext(InCodeBlock);
    return (
      <code
        {...props}
        className={
          inBlock
            ? className
            : "rounded-squircle-xs bg-accent-soft px-[0.3em] py-[0.1em] font-mono text-[0.875em] text-code-ink"
        }
      />
    );
  },
};

type BoundaryProps = { source: string; children: ReactNode };
type BoundaryState = { failed: boolean; source: string };

// 渲染抛错时只在预览区报错，不让整页白屏、把源码弄丢
class PreviewBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { failed: false, source: this.props.source };

  static getDerivedStateFromError(): Partial<BoundaryState> {
    return { failed: true };
  }

  // 源码一变就重新尝试
  static getDerivedStateFromProps(
    props: BoundaryProps,
    state: BoundaryState,
  ): BoundaryState | null {
    return props.source === state.source ? null : { failed: false, source: props.source };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <p role="alert" className="font-sans text-sm text-danger">
        Couldn't render this Markdown
      </p>
    );
  }
}

export const Preview = memo(function Preview({ source }: { source: string }) {
  return (
    <PreviewBoundary source={source}>
      <div className="text-base leading-relaxed break-words text-ink [&>:first-child]:mt-0">
        <Markdown
          remarkPlugins={remarkPlugins}
          rehypePlugins={rehypePlugins}
          components={components}
        >
          {source}
        </Markdown>
      </div>
    </PreviewBoundary>
  );
});
