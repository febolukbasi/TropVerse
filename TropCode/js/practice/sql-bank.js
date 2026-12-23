/* SQL quick lessons, glossary and lightning statements. The other exercises are in sql-1.js to sql-5.js. */
(function () {
const L = (title, body, code, points) => ({ title, body, code, points });
const Q = (q, t, why) => ({ q, t: !!t, why });
window.TROP_BANK.sql = {
  oracle: [], bugs: [], blanks: [], order: [], labs: [],
  lessons: [
    L("What SQL is", ["SQL is the language for asking questions of a database and changing what is in it.", "Data sits in tables. A table has named columns, and each row is one thing: one product, one order."], "SELECT name, price\nFROM products\nWHERE price < 5;", ['A table holds rows and columns', 'SELECT asks, FROM names the table']),
    L("The shape of a query", ["The clauses always come in this order: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.", "You can leave out the ones you don't need."], "SELECT category, COUNT(*) AS items\nFROM products\nWHERE stock > 0\nGROUP BY category\nHAVING COUNT(*) > 1\nORDER BY items DESC\nLIMIT 3;", ['The clause order is fixed', 'Only SELECT is always needed']),
    L("NULL means unknown", ["NULL is a missing value. It is not zero and not empty text.", "Nothing equals NULL, not even NULL, so test for it with IS NULL or IS NOT NULL."], "SELECT name FROM students\nWHERE email IS NULL;", ['Use IS NULL, never = NULL', 'Summaries skip NULLs']),
    L("Joining tables", ["A JOIN puts rows from two tables side by side where a condition matches.", "A LEFT JOIN also keeps the rows on the left that have no match, filled with NULL."], "SELECT customers.name, orders.day\nFROM customers\nLEFT JOIN orders ON orders.customer_id = customers.id;", ['ON says which rows belong together', 'LEFT JOIN keeps unmatched rows']),
    L("Changing data safely", ["UPDATE and DELETE change every row that matches. With no WHERE, that is every row.", "Run a SELECT with the same WHERE first, to see what you are about to change."], "SELECT * FROM products WHERE stock = 0;\nDELETE FROM products WHERE stock = 0;", ['Always check the WHERE', 'SELECT first, then change']),
    L("Which database is this?", ["TropCode runs SQLite, the database inside phones and browsers. The queries you learn work much the same in PostgreSQL and MySQL.", "Small differences exist, mostly in dates, text functions and column types."], "SELECT sqlite_version();", ['You are using SQLite', 'The basics carry over to other databases']),
  ],
  terms: [
    ["Table", "Data laid out in rows and columns"], ["Row", "One record, such as a single order"], ["Column", "One named piece of information every row has"],
    ["Query", "A question you ask the database"], ["Primary key", "The column that identifies each row"], ["Foreign key", "A column that points to a row in another table"],
    ["NULL", "A missing or unknown value"], ["WHERE", "Keeps only the rows that pass a test"], ["GROUP BY", "Gathers rows that share a value"],
    ["HAVING", "Filters the groups after summarising"], ["JOIN", "Combines rows from two tables"], ["Index", "A lookup structure that makes searches faster"],
    ["View", "A saved query you can use like a table"], ["Transaction", "Changes that all happen or none do"],
  ],
  lightning: [
    Q("SELECT * returns every column", 1, "The star stands for all columns."),
    Q("WHERE comes before FROM", 0, "FROM comes first: SELECT, FROM, WHERE."),
    Q("Text values go in single quotes", 1, "'Leeds' is text. Double quotes are for names of columns and tables."),
    Q("x = NULL finds the missing values", 0, "Use x IS NULL. A comparison with NULL is never true."),
    Q("COUNT(*) counts rows", 1, "It counts every row, whatever is in it."),
    Q("COUNT(email) counts rows where email is NULL too", 0, "COUNT(column) skips NULLs."),
    Q("ORDER BY sorts ascending unless you say DESC", 1, "ASC is the default."),
    Q("LIMIT 3 returns at most three rows", 1, "Fewer if there aren't three."),
    Q("Without ORDER BY the row order is guaranteed", 0, "A database may return rows in any order unless you sort."),
    Q("DISTINCT removes repeated rows from the result", 1, "Each combination appears once."),
    Q("WHERE can use COUNT(*) directly", 0, "Aggregates are filtered with HAVING."),
    Q("HAVING filters groups", 1, "It runs after GROUP BY."),
    Q("BETWEEN 1 AND 5 includes 1 and 5", 1, "Both ends are included."),
    Q("In LIKE, % matches any run of characters", 1, "Including none at all."),
    Q("In LIKE, _ matches any number of characters", 0, "_ matches exactly one character."),
    Q("AND is worked out before OR", 1, "Use brackets when you mix them."),
    Q("An inner JOIN keeps rows with no match", 0, "Only a LEFT (or outer) JOIN does that."),
    Q("A LEFT JOIN keeps every row of the left table", 1, "Missing values from the right are NULL."),
    Q("A primary key may repeat", 0, "It identifies one row, so it must be unique."),
    Q("UPDATE without WHERE changes every row", 1, "Always check the WHERE."),
    Q("DELETE FROM t removes the table itself", 0, "It removes rows. DROP TABLE removes the table."),
    Q("INSERT can add several rows in one statement", 1, "VALUES (..), (..), (..)."),
    Q("SUM ignores NULL values", 1, "Aggregates skip NULLs."),
    Q("NULL + 1 is 1", 0, "Any sum with NULL is NULL."),
    Q("UNION removes duplicate rows", 1, "UNION ALL keeps them."),
    Q("A view stores its own copy of the data", 0, "A view is a saved query that runs when you use it."),
    Q("An index can make searching faster", 1, "It costs some space and slows writes a little."),
    Q("ROLLBACK undoes the changes of the open transaction", 1, "COMMIT keeps them."),
    Q("A window function collapses rows into one per group", 0, "It keeps every row and adds a value beside it."),
    Q("A subquery can appear inside WHERE", 1, "For example price > (SELECT AVG(price) FROM products)."),
    Q("In SQLite, 7 / 2 is 3", 1, "Two whole numbers divide to a whole number. 7 / 2.0 is 3.5."),
    Q("SQL keywords must be in capitals", 0, "Capitals are a habit that makes queries easier to read."),
  ],
};
window.TROP_BANK.sql.lessons.forEach((l, i) => l.id = "sql-l" + (i + 1));
window.TROP_BANK.sql.lightning.forEach((l, i) => l.id = "sql-t" + (i + 1));
})();
