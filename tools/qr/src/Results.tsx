import { Button, LinkButton } from "@pocket/ui";
import { useEffect, useState } from "react";
import type { QrCode } from "./decoder";
import { linkify, soleLink } from "./link";

const link =
  "text-accent underline decoration-link-underline transition-colors duration-100 hover:decoration-link-underline-hover";
// 页面上只有这些卡片带投影，结果因此是主角
const card = "border bg-surface p-4";
// 内容原样显示，长串在任意位置折行
const content = "font-mono text-sm leading-relaxed break-all text-code-ink";

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <Button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
        } catch {
          // 没有剪贴板权限时按钮不变
        }
      }}
    >
      {copied ? "Copied" : "Copy"}
    </Button>
  );
}

type CardProps = {
  code: QrCode;
  // 一页最多一个主按钮：只有一条结果时才用
  primary: boolean;
};

function Card({ code, primary }: CardProps) {
  // 整段内容就是一个链接时，把域名单独拎出来
  const sole = soleLink(code.text);

  return (
    <li className={`${card} border-code-line shadow-card`}>
      <p className="font-mono text-xs tracking-wide text-ink-muted uppercase">
        {sole ? "Link" : "Text"}
      </p>
      {sole ? (
        <>
          <p className="mt-2 font-serif text-2xl break-all text-ink-strong">{sole.host}</p>
          <p className={`mt-1 ${content}`}>
            <a href={sole.href} target="_blank" rel="noopener noreferrer" className={link}>
              {code.text.trim()}
            </a>
          </p>
        </>
      ) : (
        <p className={`mt-2 whitespace-pre-wrap ${content}`}>
          {linkify(code.text).map((part, i) =>
            part.href ? (
              <a
                key={i}
                href={part.href}
                target="_blank"
                rel="noopener noreferrer"
                className={link}
              >
                {part.text}
              </a>
            ) : (
              part.text
            ),
          )}
        </p>
      )}
      <div className="mt-4 flex gap-2">
        {sole && (
          <LinkButton
            variant={primary ? "primary" : "secondary"}
            href={sole.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open link
          </LinkButton>
        )}
        <CopyButton text={code.text} />
      </div>
    </li>
  );
}

// codes 为 undefined 表示还在识别
export function Results({ codes }: { codes: readonly QrCode[] | undefined }) {
  if (!codes) {
    return (
      <p role="status" className={`${card} border-code-line text-sm text-ink-muted shadow-card`}>
        Reading…
      </p>
    );
  }
  if (codes.length === 0) {
    return (
      <div role="status" className={`${card} border-danger-line shadow-card-danger`}>
        <p className="text-danger">No QR code found</p>
        <p className="mt-1 text-sm text-ink-muted">
          Try a sharper image, or crop closer to the code.
        </p>
      </div>
    );
  }

  return (
    <ol className="flex flex-col gap-4">
      {codes.map((code, index) => (
        <Card key={index} code={code} primary={codes.length === 1} />
      ))}
    </ol>
  );
}
