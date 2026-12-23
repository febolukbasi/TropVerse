/* The sample databases used by the SQL path and games. Every run starts from a fresh copy. */
(function () {
"use strict";
const t = (cols, rows) => ({ cols, rows });
const dbs = {
  films: {
    films: t(["id INTEGER PRIMARY KEY", "title TEXT", "genre TEXT", "year INTEGER", "minutes INTEGER", "rating REAL"], [
      [1, "Harbor Lights", "Drama", 2019, 112, 7.4], [2, "Robot Picnic", "Comedy", 2021, 95, 6.8], [3, "The Last Orchard", "Drama", 2015, 130, 8.1],
      [4, "Night Train North", "Thriller", 2022, 104, 7.9], [5, "Paper Dragons", "Family", 2018, 88, 7.0], [6, "Deep Signal", "Sci-Fi", 2023, 141, 8.4],
      [7, "Two Left Shoes", "Comedy", 2012, 99, 5.9], [8, "Glass Mountain", "Sci-Fi", 2017, 118, 7.2]]),
  },
  shop: {
    products: t(["id INTEGER PRIMARY KEY", "name TEXT", "category TEXT", "price REAL", "stock INTEGER"], [
      [1, "Notebook", "Stationery", 3.5, 40], [2, "Pen", "Stationery", 1.2, 200], [3, "Backpack", "Bags", 29, 12], [4, "Water bottle", "Kitchen", 9.5, 0],
      [5, "Desk lamp", "Home", 18, 7], [6, "Mug", "Kitchen", 6, 25], [7, "Tote bag", "Bags", 8, 30]]),
    customers: t(["id INTEGER PRIMARY KEY", "name TEXT", "city TEXT"], [[1, "Ana", "Porto"], [2, "Ben", "Leeds"], [3, "Chloe", "Lyon"], [4, "Dev", "Pune"], [5, "Eli", "Leeds"]]),
    orders: t(["id INTEGER PRIMARY KEY", "customer_id INTEGER", "product_id INTEGER", "qty INTEGER", "day TEXT"], [
      [1, 1, 1, 3, "2026-01-05"], [2, 2, 3, 1, "2026-01-09"], [3, 1, 2, 10, "2026-01-12"], [4, 3, 6, 2, "2026-02-02"],
      [5, 4, 5, 1, "2026-02-14"], [6, 2, 1, 5, "2026-02-20"], [7, 1, 7, 1, "2026-03-03"]]),
  },
  cafe: {
    sales: t(["id INTEGER PRIMARY KEY", "day TEXT", "hour INTEGER", "drink TEXT", "cups INTEGER", "price REAL"], [
      [1, "2026-03-02", 8, "Espresso", 3, 2.2], [2, "2026-03-02", 9, "Latte", 2, 3.6], [3, "2026-03-02", 14, "Tea", 1, 2.0],
      [4, "2026-03-03", 8, "Latte", 4, 3.6], [5, "2026-03-03", 11, "Cocoa", 1, 3.0], [6, "2026-03-03", 15, "Espresso", 2, 2.2],
      [7, "2026-03-04", 10, "Tea", 2, 2.0], [8, "2026-03-04", 13, "Latte", 1, 3.6], [9, "2026-03-05", 8, "Espresso", 5, 2.2],
      [10, "2026-03-05", 12, "Latte", 3, 3.6], [11, "2026-03-05", 16, "Cocoa", 2, 3.0], [12, "2026-03-06", 9, "Tea", 1, 2.0]]),
  },
  library: {
    books: t(["id INTEGER PRIMARY KEY", "title TEXT", "author TEXT"], [
      [1, "The Salt Road", "Amara Vale"], [2, "Winter Maps", "J. Okafor"], [3, "A Field of Bells", "Rosa Lind"], [4, "Small Engines", "P. Duarte"], [5, "The Quiet Tide", "Amara Vale"], [6, "Paper Moons", "K. Sato"]]),
    members: t(["id INTEGER PRIMARY KEY", "name TEXT"], [[1, "Noor"], [2, "Felix"], [3, "Ines"], [4, "Bo"]]),
    loans: t(["id INTEGER PRIMARY KEY", "book_id INTEGER", "member_id INTEGER", "out_day TEXT", "back_day TEXT"], [
      [1, 1, 1, "2026-04-02", "2026-04-16"], [2, 3, 2, "2026-04-05", "2026-04-12"], [3, 2, 1, "2026-04-18", null], [4, 1, 3, "2026-04-20", "2026-05-02"], [5, 4, 2, "2026-05-03", null], [6, 3, 1, "2026-05-06", null]]),
  },
  school: {
    students: t(["id INTEGER PRIMARY KEY", "name TEXT", "year INTEGER", "city TEXT", "email TEXT"], [
      [1, "Mina", 10, "Oslo", "mina@school.test"], [2, "Omar", 11, "Bergen", null], [3, "Lea", 10, "Oslo", "lea@school.test"],
      [4, "Sam", 12, "Oslo", null], [5, "Priya", 11, "Bergen", "priya@school.test"], [6, "Tom", 12, "Trondheim", "tom@school.test"]]),
    courses: t(["id INTEGER PRIMARY KEY", "title TEXT", "teacher TEXT"], [[1, "Maths", "Berg"], [2, "Art", "Lind"], [3, "Music", "Dahl"], [4, "History", "Berg"]]),
    scores: t(["student_id INTEGER", "course_id INTEGER", "score INTEGER"], [
      [1, 1, 88], [1, 2, 74], [2, 1, 65], [3, 1, 92], [3, 3, 81], [4, 2, 58], [5, 1, 79], [5, 3, 95]]),
    staff: t(["id INTEGER PRIMARY KEY", "name TEXT", "manager_id INTEGER"], [[1, "Ida", null], [2, "Jon", 1], [3, "Kim", 1], [4, "Liv", 2]]),
  },
};
const lit = v => v === null ? "NULL" : typeof v === "number" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
const setup = name => Object.entries(dbs[name]).map(([table, d]) =>
  `CREATE TABLE ${table} (${d.cols.join(", ")});\nINSERT INTO ${table} VALUES ${d.rows.map(r => "(" + r.map(lit).join(", ") + ")").join(", ")};`).join("\n");
(typeof window !== "undefined" ? window : globalThis).TropSql = { dbs, setup };
})();
