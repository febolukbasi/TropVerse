/* SQL path, unit 4: changing data and designing tables. Checks look at the database afterwards (probe). */
(function () {
const C = (label, spec = {}) => [label, Object.assign({}, spec)];
const L = (db, t, body, ex, task, start, sol, hint, checks) => ({ db, t, body, ex, task, start, sol, hint, checks });
const P = (label, probe, more) => [label, Object.assign({ probe }, more)];

TropPath.unit("sql", {
n: 4, title: "Changing data", blurb: "Create tables, add, change and remove rows safely.",
lessons: [
L(null, "CREATE TABLE",
  ["`CREATE TABLE` makes a new, empty table. Each column gets a name and a type: `INTEGER` for whole numbers, `REAL` for decimals, `TEXT` for words and dates."],
  "CREATE TABLE pets (\n  id INTEGER PRIMARY KEY,\n  name TEXT,\n  kind TEXT\n);\nSELECT name FROM pragma_table_info('pets');",
  "Make a table called `games` with the columns `id INTEGER PRIMARY KEY`, `title TEXT` and `players INTEGER`.",
  "-- CREATE TABLE ...\n", "CREATE TABLE games (\n  id INTEGER PRIMARY KEY,\n  title TEXT,\n  players INTEGER\n);", "Columns go inside brackets, separated by commas.",
  [P("A games table with those three columns", "SELECT name, type, pk FROM pragma_table_info('games')")]),
L("shop", "INSERT",
  ["`INSERT INTO table (columns) VALUES (values)` adds a row. The values go in the same order as the columns.",
   "Leave out an `INTEGER PRIMARY KEY` and it gets the next number by itself."],
  "INSERT INTO customers (name, city)\nVALUES ('Finn', 'Cork');\nSELECT * FROM customers;",
  "Add a product: `Ruler`, category `Stationery`, price `0.8`, stock `60`.",
  "-- INSERT INTO products ...\n", "INSERT INTO products (name, category, price, stock)\nVALUES ('Ruler', 'Stationery', 0.8, 60);", "List the four columns, then the four values.",
  [P("The ruler is in products", "SELECT * FROM products ORDER BY id")]),
L("shop", "Several rows and defaults",
  ["One `INSERT` can add many rows: separate the bracketed lists with commas.",
   "A column you leave out gets `NULL`, or its `DEFAULT` if the table gives it one."],
  "INSERT INTO customers (name) VALUES ('Gia'), ('Hal');\nSELECT * FROM customers;",
  "Add two customers in one statement: `Iris` from `Lyon` and `Jo` from `Porto`.",
  "-- one INSERT, two rows\n", "INSERT INTO customers (name, city)\nVALUES ('Iris', 'Lyon'), ('Jo', 'Porto');", "`VALUES ('Iris', 'Lyon'), ('Jo', 'Porto')`",
  [P("Both new customers are there", "SELECT * FROM customers ORDER BY id")]),
L("shop", "UPDATE",
  ["`UPDATE table SET column = value WHERE ...` changes rows that are already there.",
   "Without `WHERE`, every row changes. Always check it."],
  "UPDATE products\nSET price = price + 1\nWHERE category = 'Bags';\nSELECT name, price FROM products;",
  "The water bottle is back: set the `stock` of the product with id 4 to 15.",
  "-- UPDATE ... SET ... WHERE ...\n", "UPDATE products\nSET stock = 15\nWHERE id = 4;", "`SET stock = 15 WHERE id = 4`",
  [P("Only the bottle's stock changed", "SELECT * FROM products ORDER BY id")]),
L("shop", "DELETE",
  ["`DELETE FROM table WHERE ...` removes whole rows. With no `WHERE` it empties the table.",
   "`DROP TABLE` is different: it removes the table itself."],
  "DELETE FROM orders\nWHERE day < '2026-02-01';\nSELECT * FROM orders;",
  "Delete the customer called `Eli`.",
  "-- remove one row\n", "DELETE FROM customers\nWHERE name = 'Eli';", "`DELETE FROM customers WHERE name = 'Eli'`",
  [P("Eli is gone and everyone else stays", "SELECT * FROM customers ORDER BY id")]),
L(null, "Rules on columns",
  ["A table can refuse bad data. `NOT NULL` needs a value, `UNIQUE` forbids repeats, `CHECK (...)` tests each row and `DEFAULT` fills a gap."],
  "CREATE TABLE users (\n  name TEXT NOT NULL UNIQUE,\n  age INTEGER CHECK (age >= 0),\n  role TEXT DEFAULT 'guest'\n);\nINSERT INTO users (name, age) VALUES ('Ada', 30);\nSELECT * FROM users;",
  "Make `tasks` with `title TEXT NOT NULL` and `done INTEGER` with a default of 0. Then add a task titled `Pack`, giving only its title.",
  "-- create, then insert\n", "CREATE TABLE tasks (\n  title TEXT NOT NULL,\n  done INTEGER DEFAULT 0\n);\nINSERT INTO tasks (title) VALUES ('Pack');", "`done INTEGER DEFAULT 0`",
  [P("The task is saved with done = 0", "SELECT title, done FROM tasks"), P("title may not be empty", "SELECT \"notnull\" FROM pragma_table_info('tasks') WHERE name = 'title'")]),
L(null, "Foreign keys",
  ["`REFERENCES` says a column must point to a real row in another table. Then you can't add a song for an album that doesn't exist.",
   "SQLite only checks this when `PRAGMA foreign_keys = ON;` is set. TropCode sets it for you."],
  "CREATE TABLE albums (id INTEGER PRIMARY KEY, title TEXT);\nCREATE TABLE songs (\n  title TEXT,\n  album_id INTEGER REFERENCES albums(id)\n);\nINSERT INTO albums VALUES (1, 'Tides');\nINSERT INTO songs VALUES ('Low', 1);\nSELECT * FROM songs;",
  "Make `teams (id INTEGER PRIMARY KEY, name TEXT)` and `players (name TEXT, team_id INTEGER)` where `team_id` references `teams(id)`.",
  "-- two tables, one link\n", "CREATE TABLE teams (\n  id INTEGER PRIMARY KEY,\n  name TEXT\n);\nCREATE TABLE players (\n  name TEXT,\n  team_id INTEGER REFERENCES teams(id)\n);", "`team_id INTEGER REFERENCES teams(id)`",
  [P("players.team_id points at teams.id", "SELECT \"table\", \"from\", \"to\" FROM pragma_foreign_key_list('players')"), P("Both tables have their columns", "SELECT name FROM pragma_table_info('teams') UNION ALL SELECT name FROM pragma_table_info('players')")]),
L(null, "Insert or update",
  ["Adding a row whose unique key already exists fails. `ON CONFLICT(column) DO UPDATE SET ...` changes the old row instead.",
   "`excluded.column` is the value you were trying to add."],
  "CREATE TABLE visits (name TEXT PRIMARY KEY, times INTEGER);\nINSERT INTO visits VALUES ('Ana', 1);\nINSERT INTO visits VALUES ('Ana', 1)\nON CONFLICT(name) DO UPDATE SET times = times + 1;\nSELECT * FROM visits;",
  "The starter makes a `stock` table. Add 5 apples and 2 pears with one insert that adds to `qty` when the item already exists.",
  "CREATE TABLE stock (item TEXT PRIMARY KEY, qty INTEGER);\nINSERT INTO stock VALUES ('apple', 10);\n-- add 5 apples and 2 pears\n",
  "CREATE TABLE stock (item TEXT PRIMARY KEY, qty INTEGER);\nINSERT INTO stock VALUES ('apple', 10);\nINSERT INTO stock VALUES ('apple', 5), ('pear', 2)\nON CONFLICT(item) DO UPDATE SET qty = qty + excluded.qty;", "`ON CONFLICT(item) DO UPDATE SET qty = qty + excluded.qty`",
  [P("15 apples and 2 pears", "SELECT item, qty FROM stock ORDER BY item")]),
L("shop", "ALTER TABLE",
  ["`ALTER TABLE t ADD COLUMN ...` adds a column to a table that already has rows. Old rows get the default.",
   "`ALTER TABLE t RENAME COLUMN a TO b` renames one."],
  "ALTER TABLE customers ADD COLUMN points INTEGER DEFAULT 0;\nSELECT * FROM customers;",
  "Add a column `active INTEGER` with a default of 1 to `products`, then set it to 0 for products with no stock.",
  "-- add the column, then update\n", "ALTER TABLE products ADD COLUMN active INTEGER DEFAULT 1;\nUPDATE products SET active = 0 WHERE stock = 0;", "`ALTER TABLE ... ADD COLUMN active INTEGER DEFAULT 1`, then an UPDATE.",
  [P("The new column is right for every product", "SELECT name, active FROM products ORDER BY id")]),
L("shop", "Transactions",
  ["`BEGIN` starts a group of changes. `COMMIT` keeps them all, `ROLLBACK` throws them all away.",
   "That way money never leaves one account without arriving in the other."],
  "BEGIN;\nDELETE FROM orders;\nROLLBACK;\nSELECT COUNT(*) FROM orders;",
  "In one committed transaction, add an order (`customer_id` 5, `product_id` 6, `qty` 2, day `2026-03-10`) and take 2 from that product's stock.",
  "-- BEGIN, two changes, COMMIT\n", "BEGIN;\nINSERT INTO orders (customer_id, product_id, qty, day)\nVALUES (5, 6, 2, '2026-03-10');\nUPDATE products SET stock = stock - 2 WHERE id = 6;\nCOMMIT;", "`BEGIN; INSERT ...; UPDATE ...; COMMIT;`",
  [P("The order is saved", "SELECT customer_id, product_id, qty, day FROM orders ORDER BY id", { use: /\bbegin\b[\s\S]*\bcommit\b/i, say: "Put the changes between BEGIN and COMMIT." }), P("The stock went down by 2", "SELECT id, stock FROM products ORDER BY id")]),
],
});

/* ---------- project 4 ---------- */
const s1 = "CREATE TABLE lists (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL UNIQUE\n);\nCREATE TABLE tasks (\n  id INTEGER PRIMARY KEY,\n  list_id INTEGER NOT NULL REFERENCES lists(id),\n  title TEXT NOT NULL,\n  done INTEGER NOT NULL DEFAULT 0\n);\n";
const s2 = s1 + "\nINSERT INTO lists (name) VALUES ('Home'), ('School');\nINSERT INTO tasks (list_id, title) VALUES\n  (1, 'Water plants'),\n  (1, 'Fix lamp'),\n  (2, 'Read chapter 4'),\n  (2, 'Email teacher');\n";
const s3 = s2 + "\nUPDATE tasks SET done = 1 WHERE title = 'Fix lamp';\nDELETE FROM tasks WHERE title = 'Email teacher';\n";
const s4 = s3 + "\nSELECT l.name, COUNT(t.id) AS open_tasks\nFROM lists l\nLEFT JOIN tasks t ON t.list_id = l.id AND t.done = 0\nGROUP BY l.id\nORDER BY l.name;\n";
const step = (title, task, hint, sol, checks) => ({ title, task: [].concat(task), hint, sol, checks: checks.map(c => [c[0], Object.assign({ ref: sol }, c[1])]) });
const cols = t => `SELECT name, type, "notnull", pk FROM pragma_table_info('${t}')`;
TropPath.paths.sql.find(u => u.n === 4).project = { lang: "sql", title: "To-do database",
  intro: "Design the database behind a to-do app, fill it, change it and ask it what is left to do.",
  start: "-- your to-do database\n",
  steps: [
    step("The tables", ["Make `lists` with `id INTEGER PRIMARY KEY` and `name TEXT`, which must be given and must be unique.",
      "Make `tasks` with `id INTEGER PRIMARY KEY`, `list_id INTEGER` (required, references `lists(id)`), `title TEXT` (required) and `done INTEGER` (required, default 0)."], "Required means `NOT NULL`.", s1,
      [P("The lists table", cols("lists")), P("The tasks table", cols("tasks")), P("Tasks point to a list", "SELECT \"table\", \"from\", \"to\" FROM pragma_foreign_key_list('tasks')")]),
    step("Fill it", ["Add the lists `Home` and `School`, in that order.", "Add four tasks: `Water plants` and `Fix lamp` for Home, `Read chapter 4` and `Email teacher` for School. Don't give `done`."], "Home gets id 1 and School id 2.", s2,
      [P("Two lists and their four tasks", "SELECT l.name, t.title FROM tasks t JOIN lists l ON l.id = t.list_id ORDER BY t.title")]),
    step("Life happens", "Below, mark `Fix lamp` as done, and delete `Email teacher`.", "One `UPDATE` and one `DELETE`, each with a `WHERE`.", s3,
      [P("One task done, one removed", "SELECT title, done FROM tasks ORDER BY title")]),
    step("What's left", "Finish with a query showing each list's `name` and how many tasks are not done, as `open_tasks`, sorted by name.", "`LEFT JOIN tasks t ON t.list_id = l.id AND t.done = 0`", s4, [C("Open tasks per list", { at: -1, names: true })]),
  ] };
/* step 2 adds tasks that step 3 changes, so its check only looks at what stays true afterwards */
const two = TropPath.paths.sql.find(u => u.n === 4).project.steps[1];
two.checks = [["Two lists, and the Home tasks are there", { ref: s2, probe: "SELECT l.name, t.title FROM lists l LEFT JOIN tasks t ON t.list_id = l.id AND t.title IN ('Water plants', 'Fix lamp', 'Read chapter 4') ORDER BY l.name, t.title" }]];
})();
