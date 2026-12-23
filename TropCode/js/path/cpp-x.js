/* C++: extra projects. Check with dev/tropcode/tools/verify_extras.mjs */
(function () {
const step = (title, task, hint, files, checks, input) => ({ title, task: [].concat(task), hint, files, checks, input });
const file = (includes, above, body) => includes.map(i => "#include <" + i + ">").join("\n") + "\nusing namespace std;\n\n" + (above ? above + "\n\n" : "") + "int main() {\n" + body.split("\n").map(l => l ? "    " + l : l).join("\n") + "\n}\n";

const g1 = 'int secret = 42;\nint guess = 0;\ncin >> guess;\nif (guess < secret) {\n    cout << "Too low\\n";\n} else if (guess > secret) {\n    cout << "Too high\\n";\n} else {\n    cout << "Correct!\\n";\n}';
const g2 = 'int secret = 42;\nint guess = 0;\nwhile (guess != secret && cin >> guess) {\n    if (guess < secret) {\n        cout << "Too low\\n";\n    } else if (guess > secret) {\n        cout << "Too high\\n";\n    } else {\n        cout << "Correct!\\n";\n    }\n}';
const g3 = g2.replace("int guess = 0;\n", "int guess = 0;\nint tries = 0;\n").replace("cin >> guess) {\n", "cin >> guess) {\n    tries++;\n") + '\ncout << "Tries: " << tries << "\\n";';

const b1 = 'vector<int> scores = {72, 95, 58, 84};\nint total = 0;\nfor (int score : scores) {\n    total += score;\n}\ncout << "Average: " << static_cast<double>(total) / scores.size() << "\\n";';
const b2 = b1 + '\nint best = scores[0];\nfor (int score : scores) {\n    if (score > best) {\n        best = score;\n    }\n}\ncout << "Best: " << best << "\\n";';
const grade = 'string grade(int score) {\n    if (score >= 90) {\n        return "A";\n    }\n    if (score >= 70) {\n        return "B";\n    }\n    return "C";\n}';
const b3 = b2 + '\nfor (int score : scores) {\n    cout << score << " " << grade(score) << "\\n";\n}';
const io = ["iostream"], vec = ["iostream", "vector"], str = ["iostream", "string", "vector"];

TropPath.extra("cpp", [
{ title: "Guess the number", intro: "The computer holds a secret number and tells you whether each guess is too low or too high.",
  start: { "main.cpp": file(io, "", "// your guessing game starts here") },
  steps: [
    step("One guess", ["Make an `int` called `secret` holding 42 and an `int` called `guess`, then read the guess with `cin`.", "Print `Too low`, `Too high` or `Correct!`."], "`cin >> guess;`",
      { "main.cpp": file(io, "", g1) }, [["Reads a number", "cin >> guess"], ["Compares it with the secret", ["guess < secret", "guess > secret"], ["secret > guess", "secret < guess"]]], "17\n"),
    step("Until you get it", ["Keep asking in a `while` loop until the guess equals the secret."], "`while (guess != secret && cin >> guess)` also stops if the input runs out.",
      { "main.cpp": file(io, "", g2) }, [["Loops until right", "while (guess != secret ...)"]], "17\n60\n42\n"),
    step("Count the tries", ["Count the guesses in `tries`, and after the loop print `Tries: ` and the count."], "Add `tries++;` inside the loop.",
      { "main.cpp": file(io, "", g3) }, [["Counts inside the loop", ["int tries = 0;", "tries++"], ["int tries = 0;", "++tries"], ["int tries = 0;", "tries += 1"]], ["Prints the count", '<< "Tries: " << tries']], "17\n60\n42\n"),
  ] },
{ title: "Grade book", intro: "Turn a list of test scores into an average, a best score and letter grades.",
  start: { "main.cpp": file(vec, "", "// your grade book starts here") },
  steps: [
    step("The average", ["Make a `vector<int>` called `scores` with 72, 95, 58 and 84, and add them up into `total` with a loop.", "Print `Average: ` and the average with its decimals."], "`static_cast<double>(total) / scores.size()` keeps the decimals.",
      { "main.cpp": file(vec, "", b1) }, [["A vector of scores", "vector<int> scores = {72, 95, 58, 84};", "vector<int> scores{72, 95, 58, 84};"], ["Adds them in a loop", "for (...) { ... total += _; }"], ["Divides keeping decimals", "static_cast<double>(total) / scores.size()", "(double)total / scores.size()", "total * 1.0 / scores.size()"], ["Prints the average", '<< "Average: " <<']]),
    step("The best score", ["Find the highest score in `best`, starting from the first one, and print `Best: ` with it."], "`if (score > best) best = score;`",
      { "main.cpp": file(vec, "", b2) }, [["Keeps the highest", ["int best = scores[0];", "best = _;"], ["int best = 0;", "best = _;"], "max_element(...)"], ["Prints it", '<< "Best: " << best']]),
    step("Letter grades", ["Write `string grade(int score)`: `A` from 90, `B` from 70, otherwise `C`.", "Print each score with its grade, like `72 B`."], "Put the function above `main`, and `#include <string>`.",
      { "main.cpp": file(str, grade, b3) }, [["A grade function", "string grade(int @s)"], ["A from 90 and B from 70", [">= 90", ">= 70"], ["> 89", "> 69"]], ["Prints score and grade", "grade(@s)"]]),
  ] },
]);
})();
