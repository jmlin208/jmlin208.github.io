import { describe, expect, it } from "vitest";
import { linkify, soleLink } from "./link";

describe("linkify", () => {
  it("links content that is a URL", () => {
    expect(linkify("https://example.com/a?b=1#c")).toEqual([
      { text: "https://example.com/a?b=1#c", href: "https://example.com/a?b=1#c" },
    ]);
  });

  it("accepts http and ignores scheme case", () => {
    expect(linkify("HTTP://Example.com")[0]?.href).toBe("http://example.com/");
  });

  it("keeps a URL that is the whole content intact, punctuation included", () => {
    expect(linkify("https://example.com/search?")).toEqual([
      { text: "https://example.com/search?", href: "https://example.com/search?" },
    ]);
  });

  it("leaves plain text alone", () => {
    expect(linkify("WIFI:S:home;T:WPA;P:secret;;")).toEqual([
      { text: "WIFI:S:home;T:WPA;P:secret;;" },
    ]);
  });

  it("never links other schemes", () => {
    for (const text of ["javascript:alert(1)", "data:text/html,<b>x</b>", "file:///etc/passwd"]) {
      expect(linkify(text)).toEqual([{ text }]);
    }
  });

  it("does not link a bare domain", () => {
    expect(linkify("www.example.com")).toEqual([{ text: "www.example.com" }]);
  });

  it("finds links inside other text", () => {
    expect(linkify("BEGIN:VCARD\nURL:https://example.com/me\nEND:VCARD")).toEqual([
      { text: "BEGIN:VCARD\nURL:" },
      { text: "https://example.com/me", href: "https://example.com/me" },
      { text: "\nEND:VCARD" },
    ]);
  });

  it("finds several links", () => {
    const hrefs = linkify("https://a.example https://b.example").map((part) => part.href);
    expect(hrefs).toEqual(["https://a.example/", undefined, "https://b.example/"]);
  });

  it("leaves sentence punctuation out of an embedded link", () => {
    expect(linkify("See https://example.com/a.")).toEqual([
      { text: "See " },
      { text: "https://example.com/a", href: "https://example.com/a" },
      { text: "." },
    ]);
    expect(linkify("（见 https://example.com/a）。")[1]?.text).toBe("https://example.com/a");
  });

  it("drops a closing bracket only when nothing opened it", () => {
    expect(linkify("(see https://example.com/a)")[1]?.text).toBe("https://example.com/a");
    expect(linkify("see https://example.com/a_(b) now")[1]?.text).toBe("https://example.com/a_(b)");
  });

  it("does not link a scheme with nothing after it", () => {
    expect(linkify("see http:// here")).toEqual([{ text: "see http:// here" }]);
  });

  it("returns nothing for empty text", () => {
    expect(linkify("")).toEqual([]);
  });
});

describe("soleLink", () => {
  it("returns the link when the content is nothing else", () => {
    expect(soleLink("https://example.com/a?b=1")).toEqual({
      href: "https://example.com/a?b=1",
      host: "example.com",
    });
  });

  it("ignores whitespace around it", () => {
    expect(soleLink(" https://example.com/a\n")?.host).toBe("example.com");
  });

  it("is undefined for text, or text with a link inside", () => {
    expect(soleLink("WIFI:S:home;;")).toBeUndefined();
    expect(soleLink("URL:https://example.com/me")).toBeUndefined();
    expect(soleLink("https://a.example https://b.example")).toBeUndefined();
    expect(soleLink("javascript:alert(1)")).toBeUndefined();
  });

  it("keeps the port", () => {
    expect(soleLink("http://localhost:8080/x")?.host).toBe("localhost:8080");
  });

  // 要让人看清真正去的是哪个站
  it("names the real host, not the user-info that precedes it", () => {
    expect(soleLink("https://example.com@evil.example/login")?.host).toBe("evil.example");
  });

  it("shows an internationalized domain as punycode", () => {
    expect(soleLink("https://exаmple.com/")?.host).toMatch(/^xn--/);
  });
});
