/* SQL path, unit 2: summarising. */
(function () {
const C = (label, spec = {}) => [label, Object.assign({}, spec)];
const L = (db, t, body, ex, task, start, sol, hint, checks) => ({ db, t, body, ex, task, start, sol, hint, checks });

TropPath.unit("sql", {
n: 2, title: "Summarising", blurb: "Count, add up, group and tidy your results.",
lessons: [
L("shop", "Counting rows",
  ["`COUNT(*)` answers how many rows there are. It squeezes the whole result into one row.",
   "With a `WHERE`, only the rows that pass are counted."],
  "SELECT COUNT(*) AS products\nFROM products;",
  "Count the products that cost less than 9.",
  "-- how many are cheaper than 9?\n", "SELECT COUNT(*)\nFROM products\nWHERE price < 9;", "`SELECT COUNT(*) ... WHERE price < 9`",
  [C("Gives the number of products under 9")]),
L("shop", "SUM, AVG, MIN and MAX",
  ["These also turn many rows into one value: the total, the average, the smallest and the biggest.",
   "`ROUND(AVG(price), 2)` keeps the average to two decimals."],
  "SELECT MIN(price) AS cheapest,\n       MAX(price) AS dearest\nFROM products;",
  "Show the total `stock` of all products, and the average price rounded to 2 decimals.",
  "-- total stock, then average price\n", "SELECT SUM(stock), ROUND(AVG(price), 2)\nFROM products;", "`SUM(stock), ROUND(AVG(price), 2)`",
  [C("One row: total stock and average price")]),
L("school", "NULL, the missing value",
  ["`NULL` means the value is unknown. It is not zero and not empty text.",
   "Nothing equals `NULL`, not even `NULL`, so use `IS NULL` or `IS NOT NULL`. `COUNT(email)` skips the rows where `email` is `NULL`."],
  "SELECT COUNT(*) AS students,\n       COUNT(email) AS with_email\nFROM students;",
  "Show the `name` of every student who has no email.",
  "-- who has no email?\n", "SELECT name\nFROM students\nWHERE email IS NULL;", "`WHERE email IS NULL`",
  [C("Lists the students without an email")]),
L("school", "Filling the gaps",
  ["`COALESCE(a, b)` gives the first value that isn't `NULL`. Use it to show something readable instead of a blank."],
  "SELECT name, COALESCE(email, 'ask at the office') AS contact\nFROM students;",
  "Show each student's `name` and `email`, with the text `none` where the email is missing.",
  "-- use COALESCE\n", "SELECT name, COALESCE(email, 'none')\nFROM students;", "`COALESCE(email, 'none')`",
  [C("Every student, with none where there is no email", { use: /\bcoalesce\b/i, say: "Use COALESCE to fill the gaps." })]),
L("shop", "GROUP BY",
  ["`GROUP BY category` makes one group for each category, and `COUNT` or `SUM` then work on each group separately.",
   "Select the column you group by, plus summaries of the other columns."],
  "SELECT category, COUNT(*) AS items\nFROM products\nGROUP BY category;",
  "For each `category`, show the category and its total `stock`.",
  "-- one row per category\n", "SELECT category, SUM(stock)\nFROM products\nGROUP BY category;", "`SUM(stock) ... GROUP BY category`",
  [C("Total stock for each category")]),
L("shop", "HAVING",
  ["`WHERE` filters rows before grouping. `HAVING` filters the groups afterwards, so it can test a total or a count.",
   "The order is `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`."],
  "SELECT category, COUNT(*) AS items\nFROM products\nGROUP BY category\nHAVING COUNT(*) > 1;",
  "Show the `customer_id` and number of orders of every customer with at least 2 orders.",
  "-- group the orders by customer\n", "SELECT customer_id, COUNT(*)\nFROM orders\nGROUP BY customer_id\nHAVING COUNT(*) >= 2;", "`GROUP BY customer_id HAVING COUNT(*) >= 2`",
  [C("Customers with two or more orders")]),
L("school", "Grouping by two columns",
  ["List two columns after `GROUP BY` and you get one group for each pair that exists."],
  "SELECT city, year, COUNT(*) AS students\nFROM students\nGROUP BY city, year\nORDER BY city, year;",
  "Count the students for each `year` and `city` pair. Show year, city and the count, sorted by year and then city.",
  "-- year first this time\n", "SELECT year, city, COUNT(*)\nFROM students\nGROUP BY year, city\nORDER BY year, city;", "`GROUP BY year, city ORDER BY year, city`",
  [C("A count for each year and city")]),
L("films", "CASE: if this, then that",
  ["`CASE WHEN test THEN value ELSE other END` chooses a value for each row. Add more `WHEN` lines for more choices: the first that passes wins."],
  "SELECT title,\n  CASE WHEN minutes > 120 THEN 'long'\n       WHEN minutes > 100 THEN 'medium'\n       ELSE 'short' END AS length\nFROM films;",
  "Show each `title` with `yes` if its rating is 7.5 or more and `maybe` if not.",
  "-- title, then a CASE\n", "SELECT title,\n  CASE WHEN rating >= 7.5 THEN 'yes' ELSE 'maybe' END\nFROM films;", "`CASE WHEN rating >= 7.5 THEN 'yes' ELSE 'maybe' END`",
  [C("Marks each film yes or maybe")]),
L("shop", "Working with text",
  ["`||` glues text together. `UPPER` and `LOWER` change capitals, `LENGTH` counts characters.",
   "`SUBSTR(name, 1, 3)` takes three characters starting at the first. Counting starts at 1, not 0."],
  "SELECT UPPER(name) AS shout,\n       LENGTH(name) AS letters,\n       SUBSTR(name, 1, 3) AS short\nFROM customers;",
  "Make one column that reads like `Ana from Porto` for every customer.",
  "-- glue name, ' from ' and city\n", "SELECT name || ' from ' || city\nFROM customers;", "`name || ' from ' || city`",
  [C("A sentence for every customer")]),
L("shop", "Putting it together",
  ["A full query can filter, group, filter the groups, sort and cut off, all in that order.",
   "You may use a column's new name in `ORDER BY`."],
  "SELECT category, ROUND(AVG(price), 2) AS typical\nFROM products\nWHERE stock > 0\nGROUP BY category\nORDER BY typical DESC;",
  "From `orders`, show each `product_id` with the total `qty` sold, only where the total is 2 or more, biggest total first.",
  "-- group, filter, sort\n", "SELECT product_id, SUM(qty) AS sold\nFROM orders\nGROUP BY product_id\nHAVING SUM(qty) >= 2\nORDER BY sold DESC;", "`GROUP BY product_id HAVING SUM(qty) >= 2 ORDER BY sold DESC`",
  [C("Products sold twice or more, best seller first")]),
],
});

/* ---------- project 2 ---------- */
const sales = `-- your sales report\n`;
const q1 = "SELECT COUNT(*) AS sales, SUM(cups) AS cups, ROUND(SUM(cups * price), 2) AS takings\nFROM sales;\n";
const q2 = q1 + "\nSELECT drink, SUM(cups) AS cups\nFROM sales\nGROUP BY drink\nORDER BY cups DESC;\n";
const q3 = q2 + "\nSELECT day, ROUND(SUM(cups * price), 2) AS takings\nFROM sales\nGROUP BY day\nHAVING SUM(cups * price) > 20\nORDER BY day;\n";
const q4 = q3 + "\nSELECT CASE WHEN hour < 12 THEN 'morning' ELSE 'afternoon' END AS part,\n       SUM(cups) AS cups\nFROM sales\nGROUP BY part\nORDER BY part;\n";
const step = (title, task, hint, sol, checks) => ({ title, task: [].concat(task), hint, sol, checks: checks.map(c => [c[0], Object.assign({ ref: sol }, c[1])]) });
TropPath.paths.sql.find(u => u.n === 2).project = { lang: "sql", db: "cafe", title: "Café sales report",
  intro: "A week at a small café is in one table. Turn it into the numbers the owner wants to see.",
  start: sales,
  steps: [
    step("The week in one line", "From `sales`, show the number of sales as `sales`, the cups sold as `cups`, and the money taken as `takings` (cups times price, added up, two decimals).", "`COUNT(*)`, `SUM(cups)` and `ROUND(SUM(cups * price), 2)`", q1, [C("Sales, cups and takings for the week", { at: 0, names: true })]),
    step("Best sellers", "Add a query showing each `drink` with its total cups (call it `cups`), most popular first.", "`GROUP BY drink ORDER BY cups DESC`", q2, [C("Cups per drink, best first", { at: 1 })]),
    step("Busy days", "Add a query with each `day` and its `takings`, keeping only days that took more than 20, in date order.", "Test the total in `HAVING`, not in `WHERE`.", q3, [C("The days that took more than 20", { at: 2 })]),
    step("Morning or afternoon", "Add a query with two columns: `part` (`morning` if the hour is before 12, else `afternoon`) and the total `cups` in each, sorted by part.", "Use `CASE` to make `part`, then group by it.", q4, [C("Cups in the morning and the afternoon", { at: 3 })]),
  ] };
})();
