/* What static-check.js needs to read C++: std:: is optional, endl, '\n' and "text\n" all read the same, ++i equals i++,
   and a class or struct needs a ; after its closing brace. */
(function (root) {
"use strict";
const P = root.TropPath;
(P.staticLangs = P.staticLangs || {}).cpp = {
  name: "C++",
  wrong: { Cout: "cout", Cin: "cin", Int: "int", Double: "double", String: "string", Vector: "vector", Return: "return", If: "if", For: "for", While: "while", Void: "void", Class: "class", Include: "include", boolean: "bool", itn: "int", retrun: "return", cot: "cout", Endl: "endl" },
  prepare: code => code
    .replace(/\bstd\s*::\s*/g, "")
    .replace(/<<(\s*)endl\b/g, '<<$1"\\n"')
    .replace(/'\\n'/g, '"\\n"')
    .replace(/"((?:\\.|[^"\\\n])+?)\\n"/g, '"$1" << "\\n"')
    .replace(/\+\+\s*([A-Za-z_]\w*)(?=\s*\))/g, "$1++"),
  more(t) {
    for (let i = 0; i < t.length; i++) {
      if (!/^(class|struct|enum)$/.test(t[i].v)) continue;
      let j = i + 1;
      while (j < t.length && !/^[{;()=>,]$/.test(t[j].v)) j++;
      if (!t[j] || t[j].v !== "{") continue;
      let depth = 0;
      for (; j < t.length; j++) { if (t[j].v === "{") depth++; else if (t[j].v === "}" && !--depth) break; }
      const next = t[j + 1];
      if (t[j] && (!next || (next.v !== ";" && next.line !== t[j].line))) return `Line ${t[j].line}: a ${t[i].v} needs a ; after its closing }.`;
    }
    return "";
  },
};
})(typeof window !== "undefined" ? window : globalThis);
