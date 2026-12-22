/* Checks for languages that can't run in a browser (Java now; C++ and C# later).
   Code is read, never run. It is split into tokens, so spacing, line breaks and comments never matter.

   A pattern is ordinary code with wildcards:
     @x   any name (the same @x must be the same name everywhere in one check)
     _    any piece of an expression (balanced brackets, no ; { } )
     ...  anything at all, including whole statements; it may stop inside a nested block */
(function (root) {
"use strict";
const P = root.TropPath = root.TropPath || {};
const TOKEN = /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(["'])|(\.\.\.|>>>=|<<=|>>=|->|::|\+\+|--|&&|\|\||==|!=|<=|>=|\+=|-=|\*=|\/=|%=|&=|\|=|\^=)|(@?[A-Za-z_$][\w$]*)|(\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?[LlFfDd]?)|(\s+)|([\s\S])/g;
function lex(code) {
  const out = [];
  let line = 1, m;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(code))) {
    const text = m[0];
    if (!m[1] && !m[7]) out.push({ v: text, line, kind: m[2] ? "str" : m[3] ? "open-quote" : m[5] ? "id" : m[6] ? "num" : "op" });
    line += text.split("\n").length - 1;
  }
  return out;
}

const table = o => Object.assign(Object.create(null), o); // so a name like toString is never found by accident
const OPEN = table({ "(": ")", "[": "]", "{": "}" }), CLOSE = table({ ")": "(", "]": "[", "}": "{" });
const KEYWORDS = new Set("abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while var record yield true false null".split(" "));

function match(pattern, code) {
  const p = lex(pattern).map(t => t.v), c = code;
  let steps = 0;
  const go = (i, j, vars) => {
    if (++steps > 200000) return null;
    if (i === p.length) return vars;
    const want = p[i];
    if (want === "_" || want === "...") {
      const loose = want === "...";
      let depth = 0;
      for (let k = j; k <= c.length; k++) {
        if (loose || (depth === 0 && k > j)) { const r = go(i + 1, k, vars); if (r) return r; }
        if (k === c.length) break;
        const v = c[k];
        if (OPEN[v]) depth++;
        else if (CLOSE[v]) { if (!depth) break; depth--; }
        if (!loose && (v === ";" || v === "{" || v === "}")) break;
      }
      return null;
    }
    if (j >= c.length) return null;
    if (want.length > 1 && want[0] === "@") {
      const got = c[j];
      if (!/^[A-Za-z_$]/.test(got) || KEYWORDS.has(got)) return null;
      if (vars[want] !== undefined) return vars[want] === got ? go(i + 1, j + 1, vars) : null;
      return go(i + 1, j + 1, Object.assign({}, vars, { [want]: got }));
    }
    return c[j] === want ? go(i + 1, j + 1, vars) : null;
  };
  for (let s = 0; s < c.length; s++) { const r = go(0, s, {}); if (r) return r; }
  return null;
}
/* `final` never changes what a program prints, so it is ignored unless a pattern asks for it. */
const words = (code, keepFinal) => lex(code).map(t => t.v).filter(v => keepFinal || v !== "final");
function has(code, pattern) { return !!match(pattern, words(code, /\bfinal\b/.test(pattern))); }

/* The mistakes that would stop a compiler, found without one. Returns a message or "". */
/* A language other than Java adds P.staticLangs.<id> = { name, wrong, prepare, more } in its own file. */
function problems(code, lang) {
  const own = (P.staticLangs || {})[lang];
  const t = lex(code), stack = [];
  for (let i = 0; i < t.length; i++) {
    const { v, line, kind } = t[i];
    if (kind === "open-quote") return `Line ${line}: a ${v === '"' ? "piece of text" : "character"} is missing its closing quote.`;
    if (kind === "str" && v[0] === "'" && !/^'(\\.|\\u[\da-fA-F]{4}|[^\\])'$/.test(v)) return `Line ${line}: single quotes hold one character. Use "double quotes" for text.`;
    if (kind === "str" && v.startsWith('"""')) continue;
    if (OPEN[v]) stack.push({ v, line, block: v === "{" && !(t[i - 1] && /^(=|\]|\{|,|\()$/.test(t[i - 1].v)) });
    else if (CLOSE[v]) {
      const top = stack.pop();
      if (!top) return `Line ${line}: there is a ${v} with no ${CLOSE[v]} before it.`;
      if (top.v !== CLOSE[v]) return `Line ${line}: expected ${OPEN[top.v]} to close the ${top.v} from line ${top.line}, but found ${v}.`;
    }
  }
  if (stack.length) { const top = stack[stack.length - 1]; return `The ${top.v} on line ${top.line} is never closed.`; }
  const wrong = own ? table(own.wrong) : table({ system: "System", string: "String", Int: "int", Double: "", Boolean: "", Println: "println", printLn: "println", Print: "print", Public: "public", Static: "static", Void: "void", If: "if", For: "for", While: "while", Return: "return", Class: "", boolen: "boolean", Sytem: "System", pritnln: "println", printl: "println" });
  for (const x of t) if (x.kind === "id" && x.v in wrong && wrong[x.v]) return `Line ${x.line}: ${own ? own.name : "Java"} is case-sensitive. Did you mean ${wrong[x.v]} instead of ${x.v}?`;
  return ((own && own.semicolons) || semicolons)(t) || (own && own.more ? own.more(t) : "");
}
/* A line that ends a statement inside a block needs a ; */
function semicolons(t) {
  const stack = [];
  let start = 0; // first token of the current statement
  for (let i = 0; i < t.length; i++) {
    const v = t[i].v, top = stack[stack.length - 1];
    if (OPEN[v]) {
      const block = v === "{" && !(t[i - 1] && /^(=|\]|\{|,|\()$/.test(t[i - 1].v));
      stack.push({ v, block, start });
      if (block) start = i + 1;
      continue;
    }
    if (CLOSE[v]) {
      const o = stack.pop();
      if (o && o.block) start = i + 1; else if (o && v === "}") start = o.start;
    }
    if (v === ";" && (!top || top.block)) start = i + 1;
    const now = stack[stack.length - 1], next = t[i + 1];
    if (!next || next.line === t[i].line || !now || !now.block || start > i) continue;
    const ends = t[i].kind === "id" || t[i].kind === "num" || t[i].kind === "str" || v === ")" || v === "]" || v === "++" || v === "--";
    const goesOn = /^([.;{(\[?:=+\-*\/%&|^<>,)\]]|::|->|&&|\|\||==|!=|<=|>=|\+=|-=|\*=|\/=|%=|extends|implements|throws)$/.test(next.v) && !(next.v === "++" || next.v === "--");
    if (!ends || goesOn) continue;
    const head = t[start].v;
    if (/^(if|for|while|switch|else|catch|synchronized)$/.test(head) && (v === ")" || v === "else")) continue;
    if (head === "else" && t[start + 1] && t[start + 1].v === "if" && v === ")") continue;
    if (v === "else" || v === "do" || v === "try" || v === "finally") continue;
    if (head[0] === "@" || head === "case" || head === "default") continue;
    // an enum's list of names ends at the closing brace
    const open = now.v === "{" && t.slice(Math.max(0, now.start), now.start + 4).some(x => x.v === "enum");
    if (open && next.v === "}") continue;
    return `Line ${t[i].line}: this line looks like it is missing a ; at the end.`;
  }
  return "";
}

/* A check is [label, rule, rule, …]. It passes when ANY rule passes.
   A rule is a pattern, a list of patterns that must all match, or { no: [patterns] } that must not match. */
function ruleOk(rule, code) {
  if (typeof rule === "string") return has(code, rule);
  if (Array.isArray(rule)) {
    const w = words(code, rule.some(r => /\bfinal\b/.test(r)));
    return rule.every(r => match(r, w));
  }
  return !rule.no.some(r => has(code, r));
}
function run(code, checks, lang) {
  const own = (P.staticLangs || {})[lang];
  if (own && own.prepare) code = own.prepare(code);
  const bad = problems(code, lang);
  const out = [{ label: "Brackets, quotes and semicolons look right", ok: !bad, msg: bad }];
  for (const [label, ...rules] of checks) {
    const ok = rules.some(r => ruleOk(r, code));
    out.push({ label, ok, msg: ok ? "" : "I couldn't find this in your code yet." });
  }
  return out;
}
P.staticCheck = { lex, match, has, problems, run };
})(typeof window !== "undefined" ? window : globalThis);
