/* C# rules for the code reader in static-check.js: the slips a compiler would stop at. */
(function (root) {
"use strict";
const P = root.TropPath;
const table = o => Object.assign(Object.create(null), o);
const OPEN = table({ "(": ")", "[": "]", "{": "}" }), CLOSE = table({ ")": "(", "]": "[", "}": "{" });
/* Is this { part of a value (new Book { ... }, x switch { ... }, [..] = { ... }) rather than a block of statements? */
function isValue(t, i) {
  let j = i - 1;
  if (j < 0) return false;
  const v = t[j].v;
  if (v === "=" || v === "]" || v === "," || v === "(" || v === "switch" || v === "with" || v === "is") return true;
  if (v === "{") return true;
  if (v === ")") {
    let depth = 0;
    for (; j >= 0; j--) { if (t[j].v === ")") depth++; else if (t[j].v === "(" && !--depth) break; }
    j--;
  }
  for (; j >= 0; j--) {
    const w = t[j].v;
    if (w === "new") return true;
    if (/^(if|while|for|foreach|switch|catch|using|lock|class|record|struct|interface|enum)$/.test(w)) return false;
    if (!(t[j].kind === "id" || w === "." || w === "<" || w === ">" || w === "?")) return false;
  }
  return false;
}
/* C# runs statements outside any block too, so it has its own missing-; check (brackets are checked before it) */
function semicolons(t) {
  const stack = [];
  let start = 0; // first token of the current statement
  for (let i = 0; i < t.length; i++) {
    const { v, line, kind } = t[i];
    let closed = null;
    if (OPEN[v]) {
      const block = v === "{" && (!isValue(t, i) || (t[i - 1].v === "{" && (!stack.length || stack[stack.length - 1].block)));
      stack.push({ v, line, block, start });
      if (block) start = i + 1;
      continue;
    }
    if (CLOSE[v]) {
      closed = stack.pop();
      if (closed.block) start = i + 1; else if (v === "}") start = closed.start;
    }
    const now = stack[stack.length - 1], next = t[i + 1];
    if (v === ";" && (!now || now.block)) start = i + 1;
    if (!next || next.line === line || (now && !now.block) || start > i) continue;
    const value = v === "}" && closed && !closed.block;
    const ends = kind === "id" || kind === "num" || kind === "str" || v === ")" || v === "]" || v === "++" || v === "--" || value;
    const goesOn = /^([.;{(\[?:=+\-*\/%&|^<>,)\]]|->|&&|\|\||==|!=|<=|>=|\+=|-=|\*=|\/=|switch|with|where)$/.test(next.v);
    if (!ends || goesOn) continue;
    const head = t[start].v;
    if (/^(if|for|foreach|while|switch|else|catch|using|lock)$/.test(head) && (v === ")" || v === "else")) continue;
    if (head === "else" && t[start + 1] && t[start + 1].v === "if" && v === ")") continue;
    if (v === "else" || v === "do" || v === "try" || v === "finally" || head === "case" || head === "default" || head === "[") continue;
    // an enum's list of names ends at the closing brace
    if (now && next.v === "}" && t.slice(Math.max(0, now.start), now.start + 4).some(x => x.v === "enum")) continue;
    return `Line ${line}: this line looks like it is missing a ; at the end.`;
  }
  return "";
}
(P.staticLangs = P.staticLangs || {}).cs = {
  name: "C#",
  wrong: { console: "Console", CONSOLE: "Console", Writeline: "WriteLine", writeLine: "WriteLine", writeline: "WriteLine", Readline: "ReadLine", readLine: "ReadLine", Int: "int", Bool: "bool", boolean: "bool", Public: "public", Static: "static", Void: "void", If: "if", For: "for", Foreach: "foreach", forEach: "foreach", While: "while", Return: "return", Class: "class", Var: "var", True: "true", False: "false", Null: "null" },
  prepare: code => code.replace(/\bString\b/g, "string"), // String and string are the same type in C#
  semicolons,
};
})(typeof window !== "undefined" ? window : globalThis);
