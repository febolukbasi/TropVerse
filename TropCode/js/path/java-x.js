/* Java: extra projects. Each step lists only the files it changes (in full). Check with dev/tropcode/tools/verify_extras.mjs */
(function () {
const { M } = TropPath.java;
const step = (title, task, hint, files, checks, input) => ({ title, task: [].concat(task), hint, files, checks, input });
const U = "import java.util.*;";
const app = (body, members) => M(body, members, "", U);

/* guessing game */
const g1 = 'Scanner in = new Scanner(System.in);\nint secret = 42;\nint guess = Integer.parseInt(in.nextLine());\nif (guess < secret) {\n    System.out.println("Too low");\n} else if (guess > secret) {\n    System.out.println("Too high");\n} else {\n    System.out.println("Correct!");\n}';
const g2 = 'Scanner in = new Scanner(System.in);\nint secret = 42;\nint guess = 0;\nwhile (guess != secret) {\n    guess = Integer.parseInt(in.nextLine());\n    if (guess < secret) {\n        System.out.println("Too low");\n    } else if (guess > secret) {\n        System.out.println("Too high");\n    } else {\n        System.out.println("Correct!");\n    }\n}';
const g3 = g2.replace("int guess = 0;\n", "int guess = 0;\nint tries = 0;\n").replace("    guess = Integer.parseInt(in.nextLine());\n", "    guess = Integer.parseInt(in.nextLine());\n    tries++;\n") + '\nSystem.out.println("Tries: " + tries);';

/* grade book */
const b1 = 'int[] scores = {72, 95, 58, 84};\nint total = 0;\nfor (int score : scores) {\n    total += score;\n}\nSystem.out.println("Average: " + (double) total / scores.length);';
const b2 = b1 + '\nint best = scores[0];\nfor (int score : scores) {\n    if (score > best) {\n        best = score;\n    }\n}\nSystem.out.println("Best: " + best);';
const grade = 'static String grade(int score) {\n    if (score >= 90) {\n        return "A";\n    } else if (score >= 70) {\n        return "B";\n    }\n    return "C";\n}';
const b3 = b2 + '\nfor (int score : scores) {\n    System.out.println(score + " " + grade(score));\n}';

TropPath.extra("java", [
{ title: "Guess the number", intro: "The computer holds a secret number and tells you whether each guess is too low or too high.",
  start: { "Main.java": app("// your guessing game starts here") },
  steps: [
    step("One guess", ["Make a `Scanner` called `in` and an `int` called `secret` holding 42. Read one line into an `int` called `guess`.", "Print `Too low`, `Too high` or `Correct!`."], "`int guess = Integer.parseInt(in.nextLine());`",
      { "Main.java": app(g1) }, [["Reads a number", "int guess = Integer.parseInt(in.nextLine());"], ["Compares it with the secret", ["if (guess < secret)", '"Too low"', '"Too high"', '"Correct!"']]], "17\n"),
    step("Until you get it", ["Keep asking in a `while` loop until the guess equals the secret. Start `guess` at 0."], "`while (guess != secret) { ... }`",
      { "Main.java": app(g2) }, [["Loops until right", "while (guess != secret) { ... in.nextLine()"]], "17\n60\n42\n"),
    step("Count the tries", ["Count the guesses in `tries`, and after the loop print `Tries: ` and the count."], "Add `tries++;` inside the loop.",
      { "Main.java": app(g3) }, [["Counts inside the loop", ["int tries = 0;", "tries++"], ["int tries = 0;", "tries += 1"]], ["Prints the count", '"Tries: " + tries']], "17\n60\n42\n"),
  ] },
{ title: "Grade book", intro: "Turn a list of test scores into an average, a best score and letter grades.",
  start: { "Main.java": app("// your grade book starts here") },
  steps: [
    step("The average", ["Make an `int[]` called `scores` with 72, 95, 58 and 84, and add them up into `total` with a loop.", "Print `Average: ` and the average with its decimals."], "`(double) total / scores.length` keeps the decimals.",
      { "Main.java": app(b1) }, [["An array of scores", "int[] scores = {72, 95, 58, 84};"], ["Adds them in a loop", "for (...) { ... total += _; }"], ["Divides keeping decimals", "(double) total / scores.length", "total / (double) scores.length", "total * 1.0 / scores.length"], ["Prints the average", '"Average: " + _']]),
    step("The best score", ["Find the highest score in `best`, starting from the first one, and print `Best: ` with it."], "`if (score > best) best = score;`",
      { "Main.java": app(b2) }, [["Keeps the highest", ["int best = scores[0];", "best = _;"], ["int best = 0;", "best = _;"]], ["Prints it", '"Best: " + best']]),
    step("Letter grades", ["Write `static String grade(int score)`: `A` from 90, `B` from 70, otherwise `C`.", "Print each score with its grade, like `72 B`."], "Put the method above `main`, then loop over the scores.",
      { "Main.java": app(b3, grade) }, [["A grade method", "static String grade(int @s) {"], ["A from 90 and B from 70", [">= 90", ">= 70"], ["> 89", "> 69"]], ["Prints score and grade", 'grade(@s)']]),
  ] },
]);
})();
