import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { QrCode, Quad } from "./decoder";
import { ImageView } from "./ImageView";

const square = (left: number, top: number): Quad => [
  { x: left, y: top },
  { x: left + 10, y: top },
  { x: left + 10, y: top + 10 },
  { x: left, y: top + 10 },
];

const render = (codes: QrCode[], active?: number) =>
  renderToStaticMarkup(
    <ImageView url="blob:x" width={200} height={100} codes={codes} active={active} />,
  );

describe("image view", () => {
  it("draws the outline in image coordinates", () => {
    const html = render([{ text: "a", outline: square(20, 30) }]);
    expect(html).toContain('viewBox="0 0 200 100"');
    expect(html).toContain('points="20,30 30,30 30,40 20,40"');
  });

  it("numbers the outlines only when there are several", () => {
    expect(render([{ text: "a", outline: square(0, 0) }])).not.toContain("<text");
    const html = render([
      { text: "a", outline: square(0, 0) },
      { text: "b", outline: square(50, 0) },
    ]);
    expect(html.match(/<text[^>]*>(\d)<\/text>/g)?.join()).toMatch(/>1<.*>2</);
  });

  it("shows the image size", () => {
    expect(render([])).toMatch(/<p[^>]*>200 × 100<\/p>/);
  });

  it("emphasises the active outline", () => {
    const polygons =
      render(
        [
          { text: "a", outline: square(0, 0) },
          { text: "b", outline: square(50, 0) },
        ],
        1,
      ).match(/<polygon[^>]*>/g) ?? [];
    expect(polygons[0]).toContain("fill-accent/10");
    expect(polygons[1]).toContain("fill-accent/25");
  });

  it("skips a code without a position but keeps its number for the next one", () => {
    const html = render([{ text: "a" }, { text: "b", outline: square(50, 0) }]);
    expect(html.match(/<polygon/g)).toHaveLength(1);
    expect(html).toMatch(/<text[^>]*>2<\/text>/);
  });
});
