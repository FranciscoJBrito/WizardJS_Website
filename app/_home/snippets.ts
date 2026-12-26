export type Output = { text: string; kind: "string" | "number" | "object" };
export type Snippet = { file: string; lines: { code: string; output?: Output }[] };

/** Outputs match what the app's ExecutionEngine prints for these files. */
export const SNIPPETS: Snippet[] = [
  {
    file: "familiar.ts",
    lines: [
      { code: "type Familiar = { name: string; age: number }" },
      { code: "" },
      { code: 'const owl: Familiar = { name: "Nyx", age: 7 }' },
      { code: "" },
      { code: "owl.name", output: { text: "'Nyx'", kind: "string" } },
      { code: "owl.age * 6", output: { text: "42", kind: "number" } },
      { code: "" },
      { code: "console.log(`${owl.name} awakens`)", output: { text: "'Nyx awakens'", kind: "string" } },
    ],
  },
  {
    file: "runes.js",
    lines: [
      { code: 'const runes = ["ignis", "aqua", "ventus"]' },
      { code: "" },
      { code: "runes.length", output: { text: "3", kind: "number" } },
      { code: "runes[0].toUpperCase()", output: { text: "'IGNIS'", kind: "string" } },
      { code: "" },
      { code: "console.log(runes.map(r => r.length))", output: { text: "[5,4,6]", kind: "object" } },
      { code: 'console.log(runes.join(" "))', output: { text: "'ignis aqua ventus'", kind: "string" } },
    ],
  },
];

export const LOOP = ["let power = 0", "", "while (true) {", "  power++", "}"];

type Token = { text: string; type?: "string" | "number" | "keyword" | "type" | "fn" };

const TOKEN_RE =
  /("[^"]*"|`[^`]*`)|(\b\d+\b)|(\b(?:const|let|type|interface|while|true|string|number)\b)|(\b[A-Z]\w*\b)|(\b[a-z]\w*(?=\())/g;
const TYPES = [undefined, "string", "number", "keyword", "type", "fn"] as const;

/** Splits a line into colored tokens, keeping only its first `visible` characters. */
export function tokenize(code: string, visible = code.length): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  for (const m of code.matchAll(TOKEN_RE)) {
    tokens.push({ text: code.slice(last, m.index) });
    tokens.push({ text: m[0], type: TYPES[m.findIndex((group, i) => i > 0 && group !== undefined)] });
    last = m.index + m[0].length;
  }
  tokens.push({ text: code.slice(last) });

  let left = visible;
  return tokens
    .map((token) => {
      const text = token.text.slice(0, Math.max(0, left));
      left -= token.text.length;
      return { ...token, text };
    })
    .filter((token) => token.text);
}

/** «Marked» parts are types: they don't exist in the JavaScript that runs. */
export const TYPED = [
  "«interface Potion { name: string; ml: number }»",
  "",
  "const mix = (a«: Potion», b«: Potion»)«: Potion» => ({",
  '  name: a.name + " & " + b.name,',
  "  ml: a.ml + b.ml,",
  "})",
];

/** What the app's transpileTS returns for the code above. */
export const ERASED = [
  "const mix = (a, b) => ({",
  '    name: a.name + " & " + b.name,',
  "    ml: a.ml + b.ml,",
  "});",
];
