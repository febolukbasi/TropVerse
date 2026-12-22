/* C++ path: the project after each unit. Each step lists only the files it changes (in full). */
(function () {
const { M } = TropPath.cpp;
const project = (n, p) => { TropPath.paths.cpp.find(u => u.n === n).project = p; };
const step = (title, task, hint, files, checks, input) => ({ title, task: [].concat(task), hint, files, checks, input });
/* a source file with its own includes; header files start with #pragma once */
const file = (includes, parts) => includes.map(i => i[0] === '"' ? `#include ${i}` : `#include <${i}>`).join("\n") + "\n\n" + parts.filter(Boolean).join("\n\n") + "\n";
const main = (includes, above, body) => file(includes, ["using namespace std;", above, "int main() {\n" + body.split("\n").map(l => l ? "    " + l : l).join("\n") + "\n}"]);
const header = (includes, parts) => "#pragma once\n" + file(includes, parts);

/* 1 · Bill splitter */
const share = "double share(double bill, int tipPercent, int people) {\n    return bill * (1 + tipPercent / 100.0) / people;\n}";
const b1 = 'double bill = 84.0;\nint tipPercent = 10;\nint people = 4;\ncout << fixed << setprecision(2);\ncout << "Bill: " << bill << "\\n";\ncout << "Tip percent: " << tipPercent << "\\n";\ncout << "People: " << people << "\\n";';
const b2 = b1 + '\ndouble tip = bill * tipPercent / 100;\ndouble total = bill + tip;\ncout << "Tip: " << tip << "\\n";\ncout << "Total: " << total << "\\n";';
const b3 = b2 + '\ncout << "Each pays: " << share(bill, tipPercent, people) << "\\n";';
const b4 = b3 + '\nfor (int n = 2; n <= 6; n++) {\n    cout << n << " people: " << share(bill, tipPercent, n) << "\\n";\n}';
const bill = (body, above) => main(["iomanip", "iostream"], above, body);
project(1, { title: "Bill splitter", intro: "A program that works out the tip and each person's share after a meal. Change the numbers and use it for real.",
  start: { "main.cpp": M("// your bill splitter starts here") },
  steps: [
    step("The numbers", ["Make a `double` called `bill` (84.0), an `int` called `tipPercent` (10) and an `int` called `people` (4).", "Send `fixed << setprecision(2)` to `cout` so money shows 2 decimals, then print `Bill: `, `Tip percent: ` and `People: `, each with its value. You need `#include <iomanip>`."], "`cout << \"Bill: \" << bill << \"\\n\";`",
      { "main.cpp": bill(b1) }, [["bill is a double", "double bill = _;"], ["tipPercent and people are ints", ["int tipPercent = _;", "int people = _;"]], ["Shows 2 decimals", "setprecision(2)"], ["Prints all three", ['"Bill: " << bill', '"Tip percent: " << tipPercent', '"People: " << people']]]),
    step("Tip and total", ["Work out `tip` (the bill times the percent, divided by 100) and `total` (bill plus tip).", "Print `Tip: ` and `Total: ` with their values."], "`double tip = bill * tipPercent / 100;` keeps decimals because `bill` is a double.",
      { "main.cpp": bill(b2) }, [["Works out the tip", "double tip = bill * tipPercent / 100;", "double tip = bill * tipPercent / 100.0;", "double tip = tipPercent * bill / 100;", "double tip = tipPercent / 100.0 * bill;", "double tip = bill * (tipPercent / 100.0);"], ["Adds it to the bill", "double total = bill + tip;", "double total = tip + bill;"], ["Prints both", ['"Tip: " << tip', '"Total: " << total']]]),
    step("A function for the share", ["Write `double share(double bill, int tipPercent, int people)` above `main`. It returns what each person pays.", "Print `Each pays: ` with the result of calling it."], "Multiply the bill by `1 + tipPercent / 100.0`, then divide by `people`.",
      { "main.cpp": bill(b3, share) }, [["A share function with three inputs", "double share(double @b, int @t, int @p) {"], ["It divides by the number of people", "double share(double @b, int @t, int @p) { ... / @p"], ["main prints what it returns", '"Each pays: " << share(bill, tipPercent, people)']]),
    step("Compare group sizes", ["Add a `for` loop with `n` from 2 to 6 that prints what each person would pay, like `3 people: 30.80`."], "Call `share(bill, tipPercent, n)` inside the loop.",
      { "main.cpp": bill(b4, share) }, [["Loops from 2 to 6", "for (int @n = 2; @n <= 6; @n++)", "for (int @n = 2; @n < 7; @n++)"], ["Uses share for each size", "share(bill, tipPercent, @n)"], ["Says how many people", '<< @n << " people: "']]),
  ] });

/* 2 · To-do list */
const show = 'void show(const vector<string>& tasks) {\n    for (size_t i = 0; i < tasks.size(); i++) {\n        cout << i + 1 << ". " << tasks[i] << "\\n";\n    }\n}';
const add = ' else if (command.substr(0, 4) == "add ") {\n        tasks.push_back(command.substr(4));\n        cout << "Added" << "\\n";\n    }';
const list = ' else if (command == "list") {\n        show(tasks);\n    }';
const done = ' else if (command.substr(0, 5) == "done ") {\n        int number = 0;\n        istringstream(command.substr(5)) >> number;\n        int count = static_cast<int>(tasks.size());\n        if (number >= 1 && number <= count) {\n            cout << "Done: " << tasks[number - 1] << "\\n";\n            tasks.erase(tasks.begin() + number - 1);\n        } else {\n            cout << "No task " << number << "\\n";\n        }\n    }';
const todo = (cmds, above, extra) => main(["iostream", ...(extra || []), "string", "vector"], above, 'vector<string> tasks;\ncout << "Commands: add, list, done, quit" << "\\n";\nstring command;\nwhile (getline(cin, command)) {\n    if (command == "quit") {\n        break;\n    }' + cmds + '\n}\ncout << "Bye!" << "\\n";');
project(2, { title: "To-do list", intro: "A to-do list you type commands into: add, list, done and quit.",
  start: { "main.cpp": M("// your to-do list starts here") },
  steps: [
    step("Listen until quit", ["Make an empty `vector<string>` called `tasks` and a `string` called `command`.", "Read lines with `while (getline(cin, command))`, and `break` when the command equals `quit`. After the loop print `Bye!`."], "Include `<string>` and `<vector>`. Compare with `command == \"quit\"`.",
      { "main.cpp": todo("") }, [["A list of tasks", "vector<string> tasks;"], ["Reads lines in a loop", "getline(cin, command)"], ["Stops on quit", 'command == "quit"', '"quit" == command'], ["Says goodbye", 'cout << "Bye!"']], "hello\nquit\n"),
    step("Add tasks", ["When the command starts with `add `, put the rest of the line into `tasks` and print `Added`."], "`command.substr(0, 4) == \"add \"` tests the start, and `command.substr(4)` is everything after it.",
      { "main.cpp": todo(add) }, [["Spots the add command", 'command.substr(0, 4) == "add "', 'command.rfind("add ", 0) == 0', 'command.find("add ") == 0'], ["Stores the text after it", "tasks.push_back(command.substr(4));", "tasks.emplace_back(command.substr(4));", ["string @t = command.substr(4);", "tasks.push_back(@t);"]]], "add buy milk\nquit\n"),
    step("Show the list", ["Write a function `show` above `main` that prints each task with its number, like `1. buy milk`.", "Call it when the command is `list`."], "Take `const vector<string>& tasks`. Loop with `size_t i` and print `i + 1`.",
      { "main.cpp": todo(add + list, show) }, [["A show function for the list", "void show(const vector<string>& @t) {", "void show(vector<string> @t) {"], ["Numbers each task from 1", '@i + 1 << ". " << @t[@i]', ["int @n = 1;", '@n << ". "']], ["list calls it", ['command == "list"', "show(tasks);"]]], "add buy milk\nadd call Sam\nlist\nquit\n"),
    step("Tick tasks off", ["When the command starts with `done `, read the number after it.", "If it is a real task number, print `Done: ` and its text, then erase it. Otherwise print `No task ` and the number."], "`istringstream(command.substr(5)) >> number;` from `<sstream>` leaves 0 if it isn't a number. Remove with `tasks.erase(tasks.begin() + number - 1);`",
      { "main.cpp": todo(add + list + done, show, ["sstream"]) }, [["Reads the number", "istringstream(command.substr(5)) >> @n", "stoi(command.substr(5))"], ["Checks it is in range", "@n >= 1 && ...", "@n > 0 && ...", "@n < 1 || ...", "@n <= 0 || ..."], ["Removes that task", "tasks.erase(tasks.begin() + @n - 1)", "tasks.erase(tasks.begin() + (@n - 1))"], ["Explains a wrong number", '"No task "']], "add buy milk\nadd call Sam\ndone 1\ndone 9\nlist\nquit\n"),
  ] });

/* 3 · Library */
const book = loan => header(["string"], [
  "class Book {\n    std::string title;\n    std::string author;\n" + (loan ? "    bool onLoan = false;\n" : "") + "\npublic:\n    Book(const std::string& t, const std::string& a) : title(t), author(a) {}\n\n    const std::string& getTitle() const {\n        return title;\n    }\n" +
  (loan ? "\n    bool isOnLoan() const {\n        return onLoan;\n    }\n\n    void setOnLoan(bool value) {\n        onLoan = value;\n    }\n" : "") +
  "\n    std::string label() const {\n        return title + \" by \" + author" + (loan ? ' + (onLoan ? " (on loan)" : "")' : "") + ";\n    }\n};"]);
const find = "\n    Book* find(const std::string& title) {\n        for (Book& b : books) {\n            if (b.getTitle() == title) {\n                return &b;\n            }\n        }\n        return nullptr;\n    }\n";
const lend = "\n    bool lend(const std::string& title) {\n        Book* b = find(title);\n        if (b == nullptr || b->isOnLoan()) {\n            return false;\n        }\n        b->setOnLoan(true);\n        return true;\n    }\n";
const giveBack = "\n    bool giveBack(const std::string& title) {\n        Book* b = find(title);\n        if (b == nullptr || !b->isOnLoan()) {\n            return false;\n        }\n        b->setOnLoan(false);\n        return true;\n    }\n\n    int available() const {\n        int count = 0;\n        for (const Book& b : books) {\n            if (!b.isOnLoan()) {\n                count++;\n            }\n        }\n        return count;\n    }\n";
const library = (priv, pub) => header(["iostream", "string", "vector", '"book.h"'], [
  "class Library {\n    std::vector<Book> books;\n" + (priv || "") + "\npublic:\n    void add(const Book& book) {\n        books.push_back(book);\n    }\n\n    void printAll() const {\n        for (const Book& b : books) {\n            std::cout << b.label() << \"\\n\";\n        }\n    }\n" + (pub || "") + "};"]);
const lib1 = 'Library library;\nlibrary.add(Book("Emma", "Austen"));\nlibrary.add(Book("Dune", "Herbert"));\nlibrary.printAll();';
const lib3 = lib1.replace("\nlibrary.printAll();", '\ncout << boolalpha;\nlibrary.printAll();\ncout << library.lend("Dune") << "\\n";\ncout << library.lend("Dune") << "\\n";\nlibrary.printAll();');
const lib4 = lib3 + '\ncout << library.giveBack("Dune") << "\\n";\ncout << "Available: " << library.available() << "\\n";';
const libMain = (body, inc) => main(["iostream", `"${inc}"`], "", body);
project(3, { title: "Library", intro: "A small library that knows which books are out on loan, split into header files like a real program.",
  start: { "main.cpp": M("// your library starts here"), "book.h": "#pragma once\n\n// your Book class\n" },
  steps: [
    step("A Book", ["In `book.h`, write a class `Book` with private `title` and `author`, a constructor, `getTitle` and a `label` that returns text like `Emma by Austen`.", "In `main.cpp`, add `#include \"book.h\"`, make Emma by Austen and print its label."], "Keep `#pragma once` at the top, and write `std::string` in header files.",
      { "book.h": book(false), "main.cpp": libMain('Book emma("Emma", "Austen");\ncout << emma.label() << "\\n";', "book.h") }, [["A Book class", "class Book {"], ["A constructor with title and author", "Book(const string& @t, const string& @a)", "Book(string @t, string @a)"], ["label joins them", '" by " +', '+ " by "'], ["main brings in the header", '#include "book.h"'], ["And prints a label", "cout << @b.label()"]]),
    step("A Library", ["In `library.h`, write a class `Library` that keeps a `vector<Book>`, with `add` and `printAll`.", "In `main`, include `library.h`, add Emma and Dune (by Herbert), then print them all."], "`library.h` includes `book.h` itself.",
      { "library.h": library(), "main.cpp": libMain(lib1, "library.h") }, [["A Library with a vector of books", ["class Library {", "vector<Book> @b;"]], ["add puts a book in", "void add(const Book& @b)", "void add(Book @b)"], ["printAll prints each label", "printAll() ... @b.label()"], ["main adds two books and prints", ["@l.add(...); ... @l.add(...); ... @l.printAll();"]]]),
    step("Lending", ["Give `Book` an `onLoan` flag with `isOnLoan` and `setOnLoan`, and show ` (on loan)` in its label.", "In `Library`, write `bool lend(const std::string& title)`. It returns false if the book is missing or already out.", "In `main`, lend Dune twice, printing each answer, then print all the books."], "A private helper that returns a `Book*` (or `nullptr`) keeps `lend` short. Send `boolalpha` to `cout` to see `true` and `false`.",
      { "book.h": book(true), "library.h": library(find, lend), "main.cpp": libMain(lib3, "library.h") }, [["Book remembers if it is on loan", "bool isOnLoan() const"], ["The label says so", '"(on loan)"', '" (on loan)"'], ["lend returns true or false", "bool lend(const string& @t) {", "bool lend(string @t) {"], ["It marks the book", "setOnLoan(true)"], ["main tries to lend Dune twice", ['@l.lend("Dune") ... @l.lend("Dune")']]]),
    step("Returning and counting", ["Write `giveBack` (the opposite of `lend`) and `available`, which counts the books not on loan.", "In `main`, give Dune back and print `Available: ` with the count."], "Loop over the books and count those where `!b.isOnLoan()`.",
      { "library.h": library(find, lend + giveBack), "main.cpp": libMain(lib4, "library.h") }, [["giveBack undoes a loan", "bool giveBack(...) { ... setOnLoan(false)"], ["available counts books on the shelf", "int available() const { ... isOnLoan()"], ["main prints the count", '"Available: " << @l.available()']]),
  ] });

/* 4 · Bank */
const account = (withdraw, current) => header(["stdexcept", "string"], [
  "class Account {\n    std::string owner;\n    double balance = 0;\n\n" + (withdraw ? "protected:\n    virtual double overdraft() const {\n        return 0;\n    }\n\n" : "") + "public:\n    explicit Account(const std::string& name) : owner(name) {}\n    virtual ~Account() = default;\n\n    void deposit(double amount) {\n        if (amount <= 0) {\n            throw std::invalid_argument(\"Deposit must be above zero\");\n        }\n        balance += amount;\n    }\n" +
  (withdraw ? "\n    void withdraw(double amount) {\n        if (amount > balance + overdraft()) {\n            throw std::runtime_error(\"Not enough money\");\n        }\n        balance -= amount;\n    }\n" : "") +
  "\n    double getBalance() const {\n        return balance;\n    }\n\n    const std::string& getOwner() const {\n        return owner;\n    }\n};",
  current ? "class CurrentAccount : public Account {\nprotected:\n    double overdraft() const override {\n        return 100;\n    }\n\npublic:\n    using Account::Account;\n};" : ""]);
const printer = "void print(const Account& a) {\n    cout << a.getOwner() << \": \" << a.getBalance() << \"\\n\";\n}";
const bankMain = (body, extra) => main(["iostream", ...(extra || []), '"account.h"'], printer, "cout << fixed << setprecision(2);\n" + body);
const k1 = 'Account ana("Ana");\nana.deposit(50);\nprint(ana);';
const k2 = k1 + '\ntry {\n    ana.withdraw(80);\n} catch (const runtime_error& e) {\n    cout << e.what() << "\\n";\n}';
const k3 = k2 + '\nCurrentAccount ben("Ben");\nben.withdraw(80);\nprint(ben);';
const k4 = 'vector<unique_ptr<Account>> bank;\nbank.push_back(make_unique<Account>("Ana"));\nbank.push_back(make_unique<CurrentAccount>("Ben"));\nfor (auto& account : bank) {\n    account->deposit(50);\n}\nfor (auto& account : bank) {\n    try {\n        account->withdraw(80);\n    } catch (const runtime_error& e) {\n        cout << e.what() << "\\n";\n    }\n    print(*account);\n}';
project(4, { title: "Bank", intro: "Accounts that refuse bad payments: one ordinary account and one that may go overdrawn.",
  start: { "main.cpp": M("// try your bank here"), "account.h": "#pragma once\n\n// your account classes\n" },
  steps: [
    step("An account", ["In `account.h`: a class `Account` with private `owner` and `balance`, a constructor taking the owner, `deposit` (throw `std::invalid_argument` for 0 or less), `getBalance`, `getOwner` and `virtual ~Account() = default;`.", "In `main.cpp`, write `print` to show text like `Ana: 50.00`. Make Ana's account, deposit 50 and print it."], "Include `<stdexcept>` and `<string>` in the header, and `<iomanip>` in `main.cpp` for 2 decimals.",
      { "account.h": account(false, false), "main.cpp": bankMain(k1, ["iomanip"]) }, [["An Account class", "class Account {"], ["deposit refuses 0 or less", "void deposit(double @a) { ... throw invalid_argument("], ["It reports the balance", "double getBalance() const"], ["main brings in the header", '#include "account.h"'], ["And deposits 50", "@a.deposit(50"]]),
    step("Withdrawing", ["Add `withdraw`. It throws `std::runtime_error(\"Not enough money\")` when the amount is more than the balance plus `overdraft()`.", "`overdraft` is a `protected` `virtual` function that returns 0. In `main`, try to take 80 and print the message you catch."], "`catch (const runtime_error& e) { cout << e.what() << \"\\n\"; }`",
      { "account.h": account(true, false), "main.cpp": bankMain(k2, ["iomanip"]) }, [["An overdraft function that can be replaced", "virtual double overdraft() const", "virtual double overdraft()"], ["withdraw throws when there is too little", "void withdraw(double @a) { ... throw runtime_error("], ["main catches it", "catch (const runtime_error& @e)", "catch (const exception& @e)"], ["And shows the message", "@e.what()"]]),
    step("An account with an overdraft", ["Write `class CurrentAccount : public Account` with an `overdraft` that returns 100.", "In `main`, open one for Ben, take 80 and print it."], "`using Account::Account;` reuses the base constructor. Put it under `public:`.",
      { "account.h": account(true, true), "main.cpp": bankMain(k3, ["iomanip"]) }, [["CurrentAccount is an Account", "class CurrentAccount : public Account {", "struct CurrentAccount : Account {", "struct CurrentAccount : public Account {"], ["It allows 100 more", "overdraft() const override { return 100;", "overdraft() override { return 100;"], ["main tries it", 'CurrentAccount @b("Ben");', 'CurrentAccount @b{"Ben"};']]),
    step("A whole bank", ["Keep both accounts in a `vector<unique_ptr<Account>>`.", "Deposit 50 in each, then try to take 80 from each: print the error if there is one, then print the account."], "Include `<memory>` and `<vector>`. `print(*account);` passes the object the pointer holds.",
      { "main.cpp": bankMain(k4, ["iomanip", "memory", "vector"]) }, [["A vector of accounts", "vector<unique_ptr<Account>> @b"], ["One of each kind", ["make_unique<Account>(", "make_unique<CurrentAccount>("]], ["Loops over them", "for (auto& @a : @b)", "for (const auto& @a : @b)", "for (... @b.size() ...)"], ["Each one can fail safely", "try { ... withdraw(80) ... } catch"]]),
  ] });

/* 5 · Expense tracker */
const expense = header(["string"], ["struct Expense {\n    std::string name;\n    double cost;\n};"]);
const trackerH = decl => header(["string", "vector", '"expense.h"'], [decl.join("\n")]);
const D = ["double total(const std::vector<Expense>& list);", "void report(const std::vector<Expense>& list);", "void save(const std::vector<Expense>& list, const std::string& path);", "std::vector<Expense> load(const std::string& path);"];
const fTotal = "double total(const vector<Expense>& list) {\n    double sum = 0;\n    for (const Expense& e : list) {\n        sum += e.cost;\n    }\n    return sum;\n}";
const fReport = 'void report(const vector<Expense>& list) {\n    cout << fixed << setprecision(2);\n    for (const Expense& e : list) {\n        cout << e.name << ": " << e.cost << "\\n";\n    }\n    cout << "Total: " << total(list) << "\\n";\n}';
const fSave = 'void save(const vector<Expense>& list, const string& path) {\n    ofstream out(path);\n    for (const Expense& e : list) {\n        out << e.name << "," << e.cost << "\\n";\n    }\n}';
const fLoad = 'vector<Expense> load(const string& path) {\n    vector<Expense> list;\n    ifstream in(path);\n    string line;\n    while (getline(in, line)) {\n        size_t comma = line.find(\',\');\n        if (comma == string::npos) {\n            continue;\n        }\n        try {\n            list.push_back({line.substr(0, comma), stod(line.substr(comma + 1))});\n        } catch (const exception&) {\n            cout << "Skipped: " << line << "\\n";\n        }\n    }\n    return list;\n}';
const trackerC = (includes, fns) => file([...includes, '"tracker.h"'], ["using namespace std;", ...fns]);
const em = (body, includes) => main(includes || ["iostream", "vector", '"tracker.h"'], "", body);
const two = 'vector<Expense> list = {{"Train", 12.0}, {"Coffee", 3.5}};';
const typed = 'vector<Expense> list = load("expenses.txt");\ncout << "Type: name,cost (or quit)" << "\\n";\nstring line;\nwhile (getline(cin, line) && line != "quit") {\n    size_t comma = line.find(\',\');\n    try {\n        if (comma == string::npos) {\n            throw invalid_argument("no comma");\n        }\n        list.push_back({line.substr(0, comma), stod(line.substr(comma + 1))});\n    } catch (const invalid_argument&) {\n        cout << "Write it like: Lunch,8.50" << "\\n";\n    }\n}\nsave(list, "expenses.txt");\nreport(list);';
project(5, { title: "Expense tracker", intro: "A spending tracker that remembers everything in a file, so it is still there next time you run it.",
  start: { "main.cpp": M("// your expense tracker starts here"), "expense.h": "#pragma once\n\n// your Expense struct\n", "tracker.h": "#pragma once\n\n// your function declarations\n", "tracker.cpp": '#include "tracker.h"\n\n// your function bodies\n' },
  steps: [
    step("Expenses and a total", ["In `expense.h`, make a `struct Expense` with a `name` and a `cost`.", "Declare `total` in `tracker.h` and write it in `tracker.cpp`: it takes a vector of expenses and returns the sum.", "In `main`, make a list with Train 12.0 and Coffee 3.5 and print the total."], "The header gets the line ending in `;`. The `.cpp` file gets the body.",
      { "expense.h": expense, "tracker.h": trackerH(D.slice(0, 1)), "tracker.cpp": trackerC([], [fTotal]), "main.cpp": em(two + '\ncout << total(list) << "\\n";') }, [["An Expense struct", "struct Expense {"], ["total is declared in the header", "double total(const vector<Expense>& @l);"], ["And written in the .cpp file", "double total(const vector<Expense>& @l) {"], ["main prints it", "cout << total(@l)"]]),
    step("A report", ["Add `report`, which prints each expense like `Train: 12.00` and then `Total: ` and the sum. Declare it too.", "Call it from `main`."], "`fixed << setprecision(2)` from `<iomanip>` shows 2 decimals.",
      { "tracker.h": trackerH(D.slice(0, 2)), "tracker.cpp": trackerC(["iomanip", "iostream"], [fTotal, fReport]), "main.cpp": em(two + "\nreport(list);") }, [["report is declared and written", ["void report(const vector<Expense>& @l);", "void report(const vector<Expense>& @m) {"]], ["It shows 2 decimals", "setprecision(2)"], ["It ends with the total", '"Total: " << total(@l)'], ["main calls it", "report(list);"]]),
    step("Save and load", ["Add `save`, which writes one `name,cost` line per expense, and `load`, which reads them back into a vector.", "In `main`, save the list to `expenses.txt`, load it again and report what you loaded."], "In `load`, find the comma, take `substr` on each side and use `stod` for the cost. A `try` skips bad lines.",
      { "tracker.h": trackerH(D), "tracker.cpp": trackerC(["fstream", "iomanip", "iostream"], [fTotal, fReport, fSave, fLoad]), "main.cpp": em(two + '\nsave(list, "expenses.txt");\nreport(load("expenses.txt"));') }, [["save writes to a file", "void save(const vector<Expense>& @l, const string& @p) { ... ofstream"], ["load reads it back", "vector<Expense> load(const string& @p) { ... ifstream"], ["The cost becomes a number again", "stod("], ["main saves, then loads", ['save(@l, "expenses.txt");', 'load("expenses.txt")']]]),
    step("Type your own", ["Start by loading `expenses.txt`. Then read lines like `Lunch,8.50` until `quit`, adding each to the list.", "For a line that isn't right, print `Write it like: Lunch,8.50`. At the end, save and report."], "`while (getline(cin, line) && line != \"quit\")`. Both a missing comma and a bad number should lead to the same message.",
      { "main.cpp": em(typed, ["iostream", "stdexcept", "string", "vector", '"tracker.h"']) }, [["Starts from the saved file", '@l = load("expenses.txt");'], ["Reads until quit", 'getline(cin, @s) && @s != "quit"', 'getline(cin, @s) ... @s == "quit"'], ["Adds what you type", "@l.push_back(", "@l.emplace_back("], ["Handles a bad line", '"Write it like: Lunch,8.50"'], ["Saves at the end", 'save(@l, "expenses.txt"); ... report(@l);']], "Lunch,8.50\noops\nquit\n"),
  ] });
})();
