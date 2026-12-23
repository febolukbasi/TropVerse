/* SQL path, unit 5: expert queries. */
(function () {
const C = (label, spec = {}) => [label, Object.assign({}, spec)];
const L = (db, t, body, ex, task, start, sol, hint, checks) => ({ db, t, body, ex, task, start, sol, hint, checks });
const over = { use: /\bover\s*\(/i, say: "Use a window function with OVER (...)." };

TropPath.unit("sql", {
n: 5, title: "Expert", blurb: "Subqueries, WITH, window functions, views and indexes.",
lessons: [
L("shop", "A query inside a query",
  ["A subquery in brackets runs first and hands its answer to the outer query. It can give one value, or a list for `IN`."],
  "SELECT name, price\nFROM products\nWHERE price = (SELECT MAX(price) FROM products);",
  "Show `name` and `price` of every product that costs more than the average price.",
  "-- compare with a subquery\n", "SELECT name, price\nFROM products\nWHERE price > (SELECT AVG(price) FROM products);", "`WHERE price > (SELECT AVG(price) FROM products)`",
  [C("Products dearer than average", { use: /\(\s*select/i, say: "Work out the average with a subquery." })]),
L("shop", "A query as a table",
  ["A subquery after `FROM` acts like a table. Give it a name. This lets you summarise a summary."],
  "SELECT MAX(total) AS biggest\nFROM (\n  SELECT customer_id, SUM(qty) AS total\n  FROM orders\n  GROUP BY customer_id\n) AS per_customer;",
  "Find the average number of orders per customer who has ordered: count per customer first, then average those counts.",
  "-- a summary of a summary\n", "SELECT AVG(n)\nFROM (\n  SELECT COUNT(*) AS n\n  FROM orders\n  GROUP BY customer_id\n) AS per_customer;", "Inner: `COUNT(*) ... GROUP BY customer_id`. Outer: `AVG(n)`.",
  [C("The average orders per ordering customer")]),
L("school", "EXISTS",
  ["`EXISTS (subquery)` is true if the subquery finds any row. The subquery may use columns of the outer row.",
   "`NOT EXISTS` finds rows with nothing related."],
  "SELECT c.title\nFROM courses c\nWHERE EXISTS (\n  SELECT 1 FROM scores s\n  WHERE s.course_id = c.id AND s.score > 90\n);",
  "Show the `name` of every student who has no score at all.",
  "-- NOT EXISTS\n", "SELECT name\nFROM students st\nWHERE NOT EXISTS (\n  SELECT 1 FROM scores s WHERE s.student_id = st.id\n);", "`WHERE NOT EXISTS (SELECT 1 FROM scores s WHERE s.student_id = st.id)`",
  [C("Students without any score")]),
L("shop", "WITH: naming a step",
  ["`WITH name AS (query)` gives a subquery a name before the main query uses it. Long questions become a list of small steps."],
  "WITH spent AS (\n  SELECT o.customer_id, SUM(o.qty * p.price) AS total\n  FROM orders o\n  JOIN products p ON p.id = o.product_id\n  GROUP BY o.customer_id\n)\nSELECT * FROM spent ORDER BY total DESC;",
  "Using `WITH`, work out the units sold per `product_id` as `sold`, then show each product `name` and `sold`, best seller first.",
  "-- WITH sold_per AS (...)\n", "WITH sold_per AS (\n  SELECT product_id, SUM(qty) AS sold\n  FROM orders\n  GROUP BY product_id\n)\nSELECT p.name, s.sold\nFROM sold_per s\nJOIN products p ON p.id = s.product_id\nORDER BY s.sold DESC, p.name;", "Make the summary in `WITH`, then join `products` to it.",
  [C("Units sold per product, best first", { use: /\bwith\b/i, say: "Start with a WITH step." })]),
L(null, "Recursive WITH",
  ["A recursive query starts with one row, then keeps building new rows from the last ones until its `WHERE` says stop.",
   "Without a stop rule it would go on for ever."],
  "WITH RECURSIVE count_up(n) AS (\n  SELECT 1\n  UNION ALL\n  SELECT n + 1 FROM count_up WHERE n < 5\n)\nSELECT n FROM count_up;",
  "Produce the first six powers of two (2, 4, 8, 16, 32, 64) as one column.",
  "-- start at 2, keep doubling\n", "WITH RECURSIVE powers(n) AS (\n  SELECT 2\n  UNION ALL\n  SELECT n * 2 FROM powers WHERE n < 64\n)\nSELECT n FROM powers;", "Start with `SELECT 2`, then `SELECT n * 2 ... WHERE n < 64`.",
  [C("2, 4, 8, 16, 32, 64", { use: /\brecursive\b/i, say: "Use WITH RECURSIVE." })]),
L("school", "Window functions",
  ["A window function adds a value to each row without squashing the rows together.",
   "`RANK() OVER (ORDER BY score DESC)` numbers rows from the best. Equal scores share a number. `ROW_NUMBER()` never repeats."],
  "SELECT student_id, score,\n  ROW_NUMBER() OVER (ORDER BY score DESC) AS place\nFROM scores;",
  "Show each `name` in `students` with its number in alphabetical order, using `ROW_NUMBER`.",
  "-- name, then its number\n", "SELECT name,\n  ROW_NUMBER() OVER (ORDER BY name) AS n\nFROM students\nORDER BY name;", "`ROW_NUMBER() OVER (ORDER BY name)`, and sort the result by name too.",
  [C("Students numbered A to Z", over)]),
L("school", "PARTITION BY",
  ["`PARTITION BY` restarts the window for each group: a ranking inside each course, say."],
  "SELECT course_id, student_id, score,\n  RANK() OVER (PARTITION BY course_id ORDER BY score DESC) AS place\nFROM scores;",
  "For every score, show `course_id`, `score` and the average score of its course.",
  "-- AVG(...) OVER (PARTITION BY ...)\n", "SELECT course_id, score,\n  AVG(score) OVER (PARTITION BY course_id)\nFROM scores;", "`AVG(score) OVER (PARTITION BY course_id)`",
  [C("Each score beside its course average", over)]),
L("cafe", "Running totals and LAG",
  ["With `ORDER BY` inside `OVER`, `SUM` adds up as it goes. `LAG(x)` looks at the row before, to compare one row with the last."],
  "SELECT id, cups,\n  LAG(cups) OVER (ORDER BY id) AS before\nFROM sales;",
  "Show `id`, `cups` and the running total of cups in `id` order.",
  "-- SUM(cups) OVER (...)\n", "SELECT id, cups,\n  SUM(cups) OVER (ORDER BY id) AS running\nFROM sales\nORDER BY id;", "`SUM(cups) OVER (ORDER BY id)`",
  [C("A running total of cups", over)]),
L("cafe", "Working with dates",
  ["SQLite stores dates as text like `2026-03-02`, which sorts correctly. `date(day, '+7 days')` moves a date and `strftime('%m', day)` takes out a part."],
  "SELECT date('2026-03-02', '+7 days') AS next_week,\n       strftime('%Y', '2026-03-02') AS year;",
  "For each distinct `day` in `sales`, show the day and the date 14 days later.",
  "-- date(day, ...)\n", "SELECT DISTINCT day, date(day, '+14 days')\nFROM sales;", "`date(day, '+14 days')` with `DISTINCT`.",
  [C("Every day with its date two weeks on")]),
L("shop", "Views and indexes",
  ["`CREATE VIEW name AS query` saves a query, and you can then select from it like a table.",
   "`CREATE INDEX` builds a lookup on a column so searching big tables is fast. `EXPLAIN QUERY PLAN` shows whether it is used."],
  "CREATE INDEX idx_city ON customers(city);\nEXPLAIN QUERY PLAN\nSELECT * FROM customers WHERE city = 'Leeds';",
  "Make a view called `in_stock` holding `name` and `price` of products with stock above 0. Then select everything from it, cheapest first.",
  "-- CREATE VIEW, then SELECT\n", "CREATE VIEW in_stock AS\n  SELECT name, price FROM products WHERE stock > 0;\nSELECT * FROM in_stock ORDER BY price;", "`CREATE VIEW in_stock AS SELECT ...;`",
  [C("The in-stock products, cheapest first"), C("in_stock is saved as a view", { probe: "SELECT type FROM sqlite_master WHERE name = 'in_stock'" })]),
],
});

/* ---------- project 5 ---------- */
const s1 = "CREATE TABLE expenses (\n  id INTEGER PRIMARY KEY,\n  day TEXT NOT NULL,\n  category TEXT NOT NULL,\n  amount REAL NOT NULL CHECK (amount > 0)\n);\nINSERT INTO expenses (day, category, amount) VALUES\n  ('2026-01-05', 'Food', 24.5),\n  ('2026-01-12', 'Travel', 40),\n  ('2026-01-20', 'Food', 18),\n  ('2026-02-03', 'Fun', 15),\n  ('2026-02-09', 'Food', 32),\n  ('2026-02-25', 'Travel', 12.5),\n  ('2026-03-02', 'Food', 27),\n  ('2026-03-15', 'Fun', 45);\n";
const s2 = s1 + "\nSELECT category, SUM(amount) AS total\nFROM expenses\nGROUP BY category\nORDER BY total DESC;\n";
const s3 = s2 + "\nCREATE VIEW monthly AS\n  SELECT strftime('%Y-%m', day) AS month, SUM(amount) AS total\n  FROM expenses\n  GROUP BY month;\nSELECT month, total,\n  total - LAG(total) OVER (ORDER BY month) AS change\nFROM monthly\nORDER BY month;\n";
const s4 = s3 + "\nWITH ranked AS (\n  SELECT category, day, amount,\n    RANK() OVER (PARTITION BY category ORDER BY amount DESC) AS place\n  FROM expenses\n)\nSELECT category, day, amount\nFROM ranked\nWHERE place = 1\nORDER BY category;\n";
const step = (title, task, hint, sol, checks) => ({ title, task: [].concat(task), hint, sol, checks: checks.map(c => [c[0], Object.assign({ ref: sol }, c[1])]) });
TropPath.paths.sql.find(u => u.n === 5).project = { lang: "sql", title: "Expense tracker",
  intro: "Record what you spend and let the database find where the money goes, month by month.",
  start: "-- your expense tracker\n",
  steps: [
    step("The ledger", ["Make `expenses` with `id INTEGER PRIMARY KEY`, `day TEXT`, `category TEXT` and `amount REAL`. All three after the id are required, and `amount` must be above 0.",
      "Add these, in order: 05 Jan 2026 Food 24.5; 12 Jan Travel 40; 20 Jan Food 18; 03 Feb Fun 15; 09 Feb Food 32; 25 Feb Travel 12.5; 02 Mar Food 27; 15 Mar Fun 45. Write days like `2026-01-05`."], "`amount REAL NOT NULL CHECK (amount > 0)`", s1,
      [["All eight expenses are saved", { probe: "SELECT day, category, amount FROM expenses ORDER BY day" }], ["Required columns", { probe: "SELECT name, \"notnull\" FROM pragma_table_info('expenses') WHERE name <> 'id'" }]]),
    step("Where it goes", "Add a query: each `category` and its `total`, biggest first.", "`GROUP BY category ORDER BY total DESC`", s2, [["Totals by category, biggest first", { at: 0 }]]),
    step("Month by month", ["Create a view `monthly` with `month` (like `2026-01`) and `total`.", "Then show `month`, `total` and `change`, the difference from the month before."], "`strftime('%Y-%m', day)` and `total - LAG(total) OVER (ORDER BY month)`", s3, [["Each month with its change", { at: 1 }], ["monthly is a view", { probe: "SELECT type FROM sqlite_master WHERE name = 'monthly'" }]]),
    step("The big ones", "Finish by showing the biggest single expense in each category: `category`, `day` and `amount`, sorted by category.", "Rank within each category with `PARTITION BY`, in a `WITH` step, then keep `place = 1`.", s4, [["The biggest expense per category", { at: 2 }]]),
  ] };
})();
