/* SQL path, unit 3: combining tables. */
(function () {
const C = (label, spec = {}) => [label, Object.assign({}, spec)];
const L = (db, t, body, ex, task, start, sol, hint, checks) => ({ db, t, body, ex, task, start, sol, hint, checks });
const join = { use: /\bjoin\b/i, say: "Use a JOIN for this one." };

TropPath.unit("sql", {
n: 3, title: "Combining tables", blurb: "Keys, joins and unions.",
lessons: [
L("shop", "Keys that link tables",
  ["An `orders` row doesn't repeat the customer's name. It stores `customer_id`, the number of a row in `customers`.",
   "`customers.id` is a primary key: it names one row. `orders.customer_id` is a foreign key: it points to one."],
  "SELECT * FROM customers WHERE id = 2;\nSELECT * FROM orders WHERE customer_id = 2;",
  "Ana's id is 1. Show the `id` and `day` of every order Ana made.",
  "-- look in orders\n", "SELECT id, day\nFROM orders\nWHERE customer_id = 1;", "Filter `orders` on `customer_id = 1`.",
  [C("Ana's orders: id and day")]),
L("shop", "JOIN",
  ["`JOIN` puts rows from two tables side by side. `ON` says which rows belong together.",
   "Write `table.column` when you need to say which table you mean."],
  "SELECT orders.id, customers.name\nFROM orders\nJOIN customers ON customers.id = orders.customer_id;",
  "Show each order's `id` next to the `name` of the product ordered.",
  "-- join orders to products\n", "SELECT orders.id, products.name\nFROM orders\nJOIN products ON products.id = orders.product_id;", "`ON products.id = orders.product_id`",
  [C("Every order with its product name", join)]),
L("shop", "Short names for tables",
  ["Give a table a short name right after it: `FROM orders o`. Then write `o.day` instead of `orders.day`.",
   "Both tables here have an `id`, so you must say which one you want."],
  "SELECT o.day, c.name, c.city\nFROM orders o\nJOIN customers c ON c.id = o.customer_id;",
  "Show the order `day`, the product `name` and the `qty` of every order, oldest first.",
  "-- join with short names\n", "SELECT o.day, p.name, o.qty\nFROM orders o\nJOIN products p ON p.id = o.product_id\nORDER BY o.day;", "`FROM orders o JOIN products p ON p.id = o.product_id ORDER BY o.day`",
  [C("Day, product and quantity, oldest first", join)]),
L("shop", "Join, then filter",
  ["After the join you have one wide row per match. `WHERE`, `ORDER BY` and `LIMIT` work on it as usual."],
  "SELECT p.name, o.qty\nFROM orders o\nJOIN products p ON p.id = o.product_id\nWHERE o.qty >= 3;",
  "Show the `name` of every customer from Leeds who has ordered, with each order's `day`.",
  "-- join, then test the city\n", "SELECT c.name, o.day\nFROM orders o\nJOIN customers c ON c.id = o.customer_id\nWHERE c.city = 'Leeds';", "`WHERE c.city = 'Leeds'` after the join.",
  [C("Orders made from Leeds", join)]),
L("shop", "Three tables",
  ["Add another `JOIN ... ON` line for each extra table. Each one links to something already there."],
  "SELECT c.name, p.name AS item, o.qty\nFROM orders o\nJOIN customers c ON c.id = o.customer_id\nJOIN products p ON p.id = o.product_id;",
  "Show the customer `name`, the product `name` and what the order cost (`price * qty`) for every order.",
  "-- two joins\n", "SELECT c.name, p.name, p.price * o.qty\nFROM orders o\nJOIN customers c ON c.id = o.customer_id\nJOIN products p ON p.id = o.product_id;", "Join `customers` and `products` to `orders`, then multiply.",
  [C("Who bought what, and what it cost", join)]),
L("shop", "LEFT JOIN",
  ["A plain `JOIN` drops rows that have no match. `LEFT JOIN` keeps every row of the first table and fills the gaps with `NULL`."],
  "SELECT c.name, o.day\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nORDER BY c.name;",
  "Show every product `name` with the `qty` of each of its orders. Products never ordered must appear too.",
  "-- products first, then LEFT JOIN\n", "SELECT p.name, o.qty\nFROM products p\nLEFT JOIN orders o ON o.product_id = p.id;", "`FROM products p LEFT JOIN orders o ON o.product_id = p.id`",
  [C("Every product, ordered or not", { use: /\bleft\s+(outer\s+)?join\b/i, say: "Use LEFT JOIN so no product is lost." })]),
L("shop", "Finding what is missing",
  ["After a `LEFT JOIN`, rows with no match have `NULL` on the right. Keep only those with `WHERE ... IS NULL`."],
  "SELECT c.name\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nWHERE o.id IS NULL;",
  "Show the `name` of every product that has never been ordered.",
  "-- products with no order\n", "SELECT p.name\nFROM products p\nLEFT JOIN orders o ON o.product_id = p.id\nWHERE o.id IS NULL;", "LEFT JOIN orders, then `WHERE o.id IS NULL`.",
  [C("The products nobody ordered")]),
L("school", "Joins with GROUP BY",
  ["Join first, then group. `COUNT(s.score)` counts matches only, so after a `LEFT JOIN` an empty course shows 0."],
  "SELECT c.title, AVG(s.score) AS average\nFROM courses c\nJOIN scores s ON s.course_id = c.id\nGROUP BY c.id;",
  "Show every course `title` with the number of students who have a score in it, including courses with none.",
  "-- count per course, keep empty ones\n", "SELECT c.title, COUNT(s.student_id)\nFROM courses c\nLEFT JOIN scores s ON s.course_id = c.id\nGROUP BY c.id;", "`LEFT JOIN`, `GROUP BY c.id` and `COUNT(s.student_id)`.",
  [C("A student count for every course, History included")]),
L("school", "A table joined to itself",
  ["A `staff` row points to its manager, who is also in `staff`. Use the table twice with two short names."],
  "SELECT w.name AS worker, m.name AS boss\nFROM staff w\nJOIN staff m ON m.id = w.manager_id;",
  "Show every person's `name` and their manager's `name`. Include the person with no manager.",
  "-- staff twice, keep everyone\n", "SELECT w.name, m.name\nFROM staff w\nLEFT JOIN staff m ON m.id = w.manager_id;", "Use `LEFT JOIN staff m`.",
  [C("Everyone with their manager", join)]),
L("school", "UNION",
  ["`UNION` stacks the results of two queries that have the same number of columns, and drops repeats. `UNION ALL` keeps them.",
   "One `ORDER BY` at the very end sorts the whole stack."],
  "SELECT name FROM students WHERE year = 12\nUNION\nSELECT name FROM staff\nORDER BY name;",
  "Make one list of all student names and all teacher names, A to Z, each only once.",
  "-- students and teachers\n", "SELECT name FROM students\nUNION\nSELECT teacher FROM courses\nORDER BY name;", "`SELECT name FROM students UNION SELECT teacher FROM courses ORDER BY name`",
  [C("One sorted list without repeats", { use: /\bunion\b/i, say: "Use UNION to stack the two lists." })]),
],
});

/* ---------- project 3 ---------- */
const q1 = "SELECT m.name, b.title, l.out_day\nFROM loans l\nJOIN members m ON m.id = l.member_id\nJOIN books b ON b.id = l.book_id\nORDER BY l.out_day;\n";
const q2 = q1 + "\nSELECT m.name, b.title\nFROM loans l\nJOIN members m ON m.id = l.member_id\nJOIN books b ON b.id = l.book_id\nWHERE l.back_day IS NULL\nORDER BY m.name;\n";
const q3 = q2 + "\nSELECT b.title\nFROM books b\nLEFT JOIN loans l ON l.book_id = b.id\nWHERE l.id IS NULL\nORDER BY b.title;\n";
const q4 = q3 + "\nSELECT m.name, COUNT(l.id) AS loans\nFROM members m\nLEFT JOIN loans l ON l.member_id = m.id\nGROUP BY m.id\nORDER BY loans DESC, m.name;\n";
const step = (title, task, hint, sol, checks) => ({ title, task: [].concat(task), hint, sol, checks: checks.map(c => [c[0], Object.assign({ ref: sol }, c[1])]) });
TropPath.paths.sql.find(u => u.n === 3).project = { lang: "sql", db: "library", title: "Library loans desk",
  intro: "A small library keeps books, members and loans in three tables. Answer the questions asked at the desk.",
  start: "-- the loans desk\n",
  steps: [
    step("Who borrowed what", "Show the member's `name`, the book's `title` and `out_day` for every loan, oldest first.", "Join `loans` to both `members` and `books`.", q1, [C("Every loan with names, oldest first", { at: 0 })]),
    step("Still out", "Add a query for the books not yet returned (`back_day` is missing): member `name` and book `title`, sorted by name.", "`WHERE l.back_day IS NULL`", q2, [C("Books still out, by member", { at: 1 })]),
    step("Never borrowed", "Add a query with the `title` of every book that has never been lent, sorted by title.", "`LEFT JOIN loans` and keep the rows where the loan is missing.", q3, [C("Books nobody has borrowed", { at: 2 })]),
    step("Busiest readers", "Add a query with every member's `name` and number of loans (call it `loans`), most first, then by name. Members with none show 0.", "`LEFT JOIN`, `COUNT(l.id)`, `GROUP BY m.id`", q4, [C("Loan count for every member", { at: 3 })]),
  ] };
})();
