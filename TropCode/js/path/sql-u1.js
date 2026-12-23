/* SQL path, unit 1: reading data. Checks compare results with the model solution (sql-engine.js).
   Check with: node dev/tropcode/tools/verify_sql.mjs */
(function () {
const C = (label, spec = {}) => [label, Object.assign({}, spec)];
const L = (db, t, body, ex, task, start, sol, hint, checks) => ({ db, t, body, ex, task, start, sol, hint, checks });

TropPath.unit("sql", {
n: 1, title: "Reading data", blurb: "Pick columns, filter rows and sort them.",
lessons: [
L("films", "Your first query",
  ["A database keeps data in tables. Each table has named columns, and each row is one thing, here one film.",
   "`SELECT` says what you want to see and `FROM` says which table. `*` means every column. A statement ends with `;`."],
  "SELECT * FROM films\nWHERE id = 1;",
  "Show every column of every film.",
  "-- write your query below\n", "SELECT * FROM films;", "`SELECT * FROM films;`",
  [C("Shows the whole films table")]),
L("films", "Choosing columns",
  ["Name the columns you want, with commas between them. They appear in the order you write them.",
   "Capital letters in words like `SELECT` are a habit, not a rule. They make a query easier to read."],
  "SELECT title, year\nFROM films;",
  "Show each film's `title` and `rating`, in that order.",
  "-- title first, then rating\n", "SELECT title, rating\nFROM films;", "`SELECT title, rating FROM films;`",
  [C("Shows title and rating for all films")]),
L("shop", "Sums and new names",
  ["A column can be worked out: `price * stock` multiplies two columns in every row. `+ - * /` all work.",
   "`AS` gives a column a name of your choice. `ROUND(x, 2)` keeps two decimals."],
  "SELECT name, price * 2 AS double_price\nFROM products;",
  "Show each product's `name` and the value of its stock (price times stock) as a column called `value`.",
  "-- name, then price * stock AS value\n", "SELECT name, price * stock AS value\nFROM products;", "`price * stock AS value`",
  [C("Shows each name with price times stock"), C("The new column is called value", { names: true })]),
L("films", "Filtering with WHERE",
  ["`WHERE` keeps only the rows that pass a test. The tests are `=`, `<>` (not equal), `<`, `>`, `<=` and `>=`.",
   "Text goes in single quotes: `genre = 'Drama'`. Numbers don't."],
  "SELECT title, minutes\nFROM films\nWHERE minutes < 100;",
  "Show the `title` of every film released after 2018.",
  "-- add a WHERE\n", "SELECT title\nFROM films\nWHERE year > 2018;", "`WHERE year > 2018`",
  [C("Lists the films released after 2018")]),
L("films", "AND, OR, NOT",
  ["`AND` needs both tests to pass, `OR` needs at least one, and `NOT` turns a test around.",
   "`AND` is worked out before `OR`, so put brackets around the `OR` part when you mix them."],
  "SELECT title, genre, rating\nFROM films\nWHERE (genre = 'Drama' OR genre = 'Comedy')\n  AND rating > 7;",
  "Show the `title` of every Sci-Fi or Thriller film that is shorter than 120 minutes.",
  "-- two genres, and a length\n", "SELECT title\nFROM films\nWHERE (genre = 'Sci-Fi' OR genre = 'Thriller')\n  AND minutes < 120;", "Brackets around the two genres, then `AND minutes < 120`.",
  [C("Finds the short Sci-Fi and Thriller films")]),
L("films", "IN and BETWEEN",
  ["`genre IN ('Drama', 'Family')` is a short way to write two `OR` tests.",
   "`year BETWEEN 2015 AND 2019` includes both 2015 and 2019."],
  "SELECT title, year\nFROM films\nWHERE genre IN ('Drama', 'Family');",
  "Show `title` and `year` for films made from 2017 to 2021, using `BETWEEN`.",
  "-- use BETWEEN\n", "SELECT title, year\nFROM films\nWHERE year BETWEEN 2017 AND 2021;", "`WHERE year BETWEEN 2017 AND 2021`",
  [C("Lists the films from 2017 to 2021", { use: /\bbetween\b/i, say: "Use BETWEEN for the years." })]),
L("films", "Matching text with LIKE",
  ["`LIKE` matches a pattern. `%` stands for any run of characters and `_` for exactly one.",
   "`title LIKE 'The%'` finds titles that start with The. In SQLite, `LIKE` ignores capitals for the letters A to Z."],
  "SELECT title\nFROM films\nWHERE title LIKE '%Night%';",
  "Show the `title` of every film with the letters `er` anywhere in it.",
  "-- use LIKE and %\n", "SELECT title\nFROM films\nWHERE title LIKE '%er%';", "Put `%` on both sides: `'%er%'`.",
  [C("Finds every title containing er", { use: /\blike\b/i, say: "Use LIKE with % on both sides." })]),
L("films", "Sorting with ORDER BY",
  ["`ORDER BY` sorts the result. It goes after `WHERE`. Without it the database may return rows in any order.",
   "`ASC` (smallest first) is the default. `DESC` puts the biggest first. You can sort by two columns, one after the other."],
  "SELECT title, genre, year\nFROM films\nORDER BY genre, year DESC;",
  "Show `title` and `rating`, best rated first.",
  "-- sort by rating\n", "SELECT title, rating\nFROM films\nORDER BY rating DESC;", "`ORDER BY rating DESC`",
  [C("Lists every film from best to worst rating")]),
L("films", "LIMIT and OFFSET",
  ["`LIMIT 3` stops after three rows. With `ORDER BY` that gives you a top three.",
   "`OFFSET 3` skips three rows first, so `LIMIT 3 OFFSET 3` is places four to six."],
  "SELECT title, minutes\nFROM films\nORDER BY minutes DESC\nLIMIT 3;",
  "Show the `title` of the two shortest films, shortest first.",
  "-- sort, then limit\n", "SELECT title\nFROM films\nORDER BY minutes\nLIMIT 2;", "`ORDER BY minutes LIMIT 2`",
  [C("Gives the two shortest films in order")]),
L("shop", "DISTINCT values",
  ["`SELECT DISTINCT` removes repeated rows from the result, so you can see which different values a column holds."],
  "SELECT DISTINCT city\nFROM customers\nORDER BY city;",
  "Show each product `category` once, in alphabetical order.",
  "-- each category once\n", "SELECT DISTINCT category\nFROM products\nORDER BY category;", "`SELECT DISTINCT category ... ORDER BY category`",
  [C("Lists each category once, A to Z")]),
],
});

/* ---------- project 1 ---------- */
const q1 = "SELECT title, genre, minutes, rating\nFROM films\nORDER BY title;\n";
const q2 = q1 + "\nSELECT title, minutes\nFROM films\nWHERE minutes <= 110\nORDER BY minutes;\n";
const q3 = q2 + "\nSELECT title, rating\nFROM films\nWHERE rating >= 7 AND minutes <= 110\nORDER BY rating DESC;\n";
const q4 = q3 + "\nSELECT title || ' (' || minutes || ' min)' AS tonight\nFROM films\nWHERE rating >= 7 AND minutes <= 110\nORDER BY rating DESC\nLIMIT 1;\n";
const step = (title, task, hint, sol, checks) => ({ title, task: [].concat(task), hint, sol, checks: checks.map(c => [c[0], Object.assign({ ref: sol }, c[1])]) });
TropPath.paths.sql.find(u => u.n === 1).project = { lang: "sql", db: "films", title: "Film night picker",
  intro: "Four queries that answer the question every film night starts with: what shall we watch?",
  start: "-- your film night picker\n",
  steps: [
    step("The whole list", "Show `title`, `genre`, `minutes` and `rating` for every film, sorted by title.", "`ORDER BY title`", q1, [C("The full list, A to Z", { at: 0 })]),
    step("Short enough", "Below your first query, add a second one: `title` and `minutes` of films no longer than 110 minutes, shortest first. End each query with `;`.", "`WHERE minutes <= 110 ORDER BY minutes`", q2, [C("Films up to 110 minutes, shortest first", { at: 1 })]),
    step("Good and short", "Add a third query: `title` and `rating` of films rated at least 7 that are also no longer than 110 minutes, best first.", "Join the two tests with `AND`.", q3, [C("Good short films, best first", { at: 2 })]),
    step("Tonight's film", ["Add a fourth query that shows only the winner of your third one, as one column called `tonight` that looks like `Title (104 min)`.", "`||` glues text together: `'a' || 'b'` is `'ab'`."], "`title || ' (' || minutes || ' min)' AS tonight`, then `LIMIT 1`.", q4, [C("Names one film with its length", { at: 3, names: true })]),
  ] };
})();
