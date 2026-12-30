import { Panel } from "@pocket/ui";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { buildOutline, currentIndex, type Heading } from "./outline";
import { OutlineRail } from "./OutlineRail";
import { Preview } from "./Preview";

type PreviewPanelProps = {
  source: string;
  // 面板标签右侧的操作
  actions: ReactNode;
};

// 预览面板：正文在里面滚动，左外侧挂标题导航
export function PreviewPanel({ source, actions }: PreviewPanelProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [headings, setHeadings] = useState<readonly Heading[]>([]);
  const [current, setCurrent] = useState(-1);

  const measure = useCallback(() => {
    const root = scroller.current;
    const body = content.current;
    if (!root || !body) return;

    // top 直接当 scrollTop 用：正文上方有 24px 内边距，跳过去时标题上方正好留 24px
    const start = body.getBoundingClientRect().top;
    const measured = Array.from(body.querySelectorAll("h1, h2, h3"), (element) => {
      return {
        level: Number(element.tagName[1]),
        text: element.textContent.trim(),
        top: element.getBoundingClientRect().top - start,
      };
    });
    const next = buildOutline(measured, root.scrollHeight - root.clientHeight, root.clientHeight);
    setHeadings(next);
    setCurrent(currentIndex(next, root.scrollTop));
  }, []);

  // 只改标题文字时尺寸可能不变，下面的 ResizeObserver 不触发，所以源码变了也要量
  useEffect(measure, [measure, source]);

  // 图片加载完、面板宽度变化后，标题会移位
  useEffect(() => {
    const observer = new ResizeObserver(measure);
    if (scroller.current) observer.observe(scroller.current);
    if (content.current) observer.observe(content.current);
    return () => observer.disconnect();
  }, [measure]);

  // 跳过去后焦点交给预览区，接着能用键盘滚动。Safari 点按钮不给焦点，所以要自己给
  const jump = ({ target }: Heading) => {
    scroller.current?.scrollTo({ top: target });
    scroller.current?.focus({ preventScroll: true });
  };

  const rail = (
    <OutlineRail headings={headings} current={current} scroller={scroller} onJump={jump} />
  );

  return (
    <Panel title="Preview" actions={actions} aside={rail}>
      {/* tabIndex 让键盘也能滚动；焦点由面板边框表现 */}
      <div
        ref={scroller}
        tabIndex={0}
        onScroll={(event) => setCurrent(currentIndex(headings, event.currentTarget.scrollTop))}
        className="h-full overflow-auto p-6 outline-hidden"
      >
        <div ref={content}>
          <Preview source={source} />
        </div>
      </div>
    </Panel>
  );
}
