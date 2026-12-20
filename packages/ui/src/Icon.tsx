import type { LucideIcon } from "lucide-react";

type IconProps = {
  icon: LucideIcon;
  className?: string;
};

// 全站图标统一 16px、线宽 1.5px。absoluteStrokeWidth 按实际尺寸算线宽，不随缩放变粗变细
export function Icon({ icon: Glyph, className = "" }: IconProps) {
  return (
    <Glyph size={16} strokeWidth={1.5} absoluteStrokeWidth className={`shrink-0 ${className}`} />
  );
}
