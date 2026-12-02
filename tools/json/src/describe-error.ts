import { parse, printParseErrorCode, type ParseError } from "jsonc-parser";

const MESSAGES: Record<ReturnType<typeof printParseErrorCode>, string> = {
  InvalidSymbol: "Unexpected character",
  InvalidNumberFormat: "Invalid number",
  PropertyNameExpected: "Property name expected",
  ValueExpected: "Value expected",
  ColonExpected: "Colon expected",
  CommaExpected: "Comma expected",
  CloseBraceExpected: "Closing brace expected",
  CloseBracketExpected: "Closing bracket expected",
  EndOfFileExpected: "Unexpected content after JSON",
  InvalidCommentToken: "Comments are not allowed",
  UnexpectedEndOfComment: "Comments are not allowed",
  UnexpectedEndOfString: "Unterminated string",
  UnexpectedEndOfNumber: "Incomplete number",
  InvalidUnicode: "Invalid Unicode escape",
  InvalidEscapeCharacter: "Invalid escape character",
  InvalidCharacter: "Invalid character in string",
  "<unknown ParseErrorCode>": "Syntax error",
};

// 找出第一个语法错误，给出文案和行列号（1 起）；合法时返回 undefined
export function describeParseError(text: string): string | undefined {
  const errors: ParseError[] = [];
  parse(text, errors, { disallowComments: true, allowTrailingComma: false });
  const first = errors[0];
  if (!first) return undefined;

  const { offset } = first;
  const lineStart = text.lastIndexOf("\n", offset - 1) + 1;
  const line = text.slice(0, offset).split("\n").length;
  const column = offset - lineStart + 1;
  return `${MESSAGES[printParseErrorCode(first.error)]} at line ${line}, column ${column}`;
}
