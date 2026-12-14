import type { QrCode } from "./decoder";

type ImageViewProps = {
  url: string;
  width: number;
  height: number;
  codes: readonly QrCode[];
  // 正指着的那个码，和结果卡片联动
  active?: number;
  onActive?: (index: number | undefined) => void;
};

// 原图，识别到的码描上边；多于一个时标上和结果卡片对应的编号。
// 故意做得平：纸色底、细线边、不加投影，把注意力留给结果
export function ImageView({ url, width, height, codes, active, onActive }: ImageViewProps) {
  const several = codes.length > 1;
  // svg 用的是图片坐标，编号大小按图片长边算，缩放后大致固定
  const unit = Math.max(width, height) / 32;

  return (
    <div className="flex h-full flex-col border border-line-soft bg-paper-deep">
      <div className="min-h-0 flex-1 p-3">
        <div className="relative size-full">
          <img src={url} alt="Opened image" className="absolute inset-0 size-full object-contain" />
          {/* 和 img 同一个框、同样按比例居中，坐标因此对得上 */}
          <svg
            viewBox={`0 0 ${width} ${height}`}
            aria-hidden="true"
            className="absolute inset-0 size-full"
          >
            {codes.map(({ outline }, index) => {
              if (!outline) return null;
              const on = index === active;
              return (
                <g
                  key={index}
                  onMouseEnter={several ? () => onActive?.(index) : undefined}
                  onMouseLeave={several ? () => onActive?.(undefined) : undefined}
                >
                  <polygon
                    points={outline.map((point) => `${point.x},${point.y}`).join(" ")}
                    strokeWidth={on ? 3 : 2}
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                    className={`stroke-accent transition-all duration-100 ${
                      on ? "fill-accent/25" : "fill-accent/10"
                    }`}
                  />
                  {several && (
                    <>
                      <circle
                        cx={outline[0].x}
                        cy={outline[0].y}
                        r={unit * 0.75}
                        className="fill-accent"
                      />
                      <text
                        x={outline[0].x}
                        y={outline[0].y}
                        fontSize={unit}
                        textAnchor="middle"
                        dominantBaseline="central"
                        className="fill-surface font-mono"
                      >
                        {index + 1}
                      </text>
                    </>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>
      <p className="px-3 pb-2 font-mono text-xs text-ink-muted">
        {width} × {height}
      </p>
    </div>
  );
}
